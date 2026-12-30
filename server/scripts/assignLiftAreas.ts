// Gives every lift that has no area yet its area and compound flag.
//   node dist/scripts/assignLiftAreas.js            dry run: prints the plan, changes nothing
//   node dist/scripts/assignLiftAreas.js --apply    makes the changes in one transaction
// Refuses to apply while any lift's name is not in AREA_BY_NAME. Safe to run
// again: lifts that already have an area are left alone. Lifts are read with
// raw SQL so the dry run works before the area column exists.
// See scripts/README.md, "Lift areas", for where it sits in the migration.
import { prisma } from "../database.js";
import { AreaPlan, planLiftAreas, PlanLift } from "./liftAreaPlan.js";

type Database = Pick<typeof prisma, "$queryRaw">;

const hasAreaColumn = async (database: Database) => {
  const rows = await database.$queryRaw<{ count: bigint }[]>`
    SELECT count(*) FROM information_schema.columns
    WHERE table_name = 'Lifts' AND column_name = 'area'`;
  return Number(rows[0].count) > 0;
};

// Lifts still waiting for an area. Before the column exists, that is all of them.
const readLiftsWithoutArea = async (database: Database): Promise<PlanLift[]> => {
  const rows = (await hasAreaColumn(database))
    ? await database.$queryRaw<{ id: string; name: string; user_id: string }[]>`
        SELECT id, name, user_id FROM "Lifts" WHERE area IS NULL ORDER BY user_id, name`
    : await database.$queryRaw<{ id: string; name: string; user_id: string }[]>`
        SELECT id, name, user_id FROM "Lifts" ORDER BY user_id, name`;
  return rows.map((row) => ({ id: row.id, name: row.name, userId: row.user_id }));
};

const printPlan = (plan: AreaPlan) => {
  plan.assignments.forEach((lift) =>
    console.log(
      `  ${lift.userId.padEnd(8)} ${lift.name.padEnd(20)} ${lift.area}${lift.isCompound ? ", compound" : ""}`
    )
  );
  plan.unknownNames.forEach((lift) =>
    console.log(`  ${lift.userId.padEnd(8)} ${lift.name.padEnd(20)} NO AREA: add it to AREA_BY_NAME`)
  );
};

const run = async () => {
  const flags = process.argv.slice(2);
  const unknownFlags = flags.filter((flag) => flag !== "--apply" && flag !== "--dry-run");
  if (unknownFlags.length || (flags.includes("--apply") && flags.includes("--dry-run"))) {
    throw new Error("Use --dry-run (the default) or --apply, not both");
  }

  if (!flags.includes("--apply")) {
    printPlan(planLiftAreas(await readLiftsWithoutArea(prisma)));
    console.log("Dry run: nothing was changed. Run with --apply to make the changes.");
    return;
  }

  if (!(await hasAreaColumn(prisma))) {
    throw new Error('Run step 2 of "Lift areas" in scripts/README.md first');
  }
  await prisma.$transaction(
    async (transaction) => {
      const plan = planLiftAreas(await readLiftsWithoutArea(transaction));
      printPlan(plan);
      if (plan.unknownNames.length) {
        throw new Error(`Nothing changed: ${plan.unknownNames.length} lifts have no area`);
      }
      for (const lift of plan.assignments) {
        await transaction.$executeRaw`UPDATE "Lifts" SET area = ${lift.area}, is_compound = ${lift.isCompound} WHERE id = ${lift.id} AND area IS NULL`;
      }
      const [{ count }] = await transaction.$queryRaw<{ count: bigint }[]>`
        SELECT count(*) FROM "Lifts" WHERE area IS NULL`;
      if (Number(count) !== 0) throw new Error(`Rolled back: ${count} lifts still have no area`);
    },
    { timeout: 60_000, isolationLevel: "Serializable" }
  );
  console.log("Applied.");
};

run()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
