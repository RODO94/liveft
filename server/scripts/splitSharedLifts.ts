// Gives every shared lift an owner and copies it for everyone else who used it.
//   node dist/scripts/splitSharedLifts.js            dry run: prints the plan, changes nothing
//   node dist/scripts/splitSharedLifts.js --apply    makes the changes in one transaction
// Safe to run again: lifts that already have an owner are left alone.
// Lifts are read and written with raw SQL so this works while Lifts.user_id
// is still nullable. See scripts/README.md for where it sits in the migration.
import { prisma } from "../database.js";
import { planSplit, SplitPlan } from "./splitPlan.js";

interface LiftRow {
  id: string;
  name: string;
  slug: string;
  user_id: string | null;
}

interface Counts {
  lifts: number;
  records: number;
  targets: number;
  liftsWithoutOwner: number;
}

type Database = Pick<typeof prisma, "$queryRaw" | "liftRecords" | "liftTargets">;

const readLifts = (database: Database) =>
  database.$queryRaw<LiftRow[]>`SELECT id, name, slug, user_id FROM "Lifts" ORDER BY id`;

const countRows = async (database: Database): Promise<Counts> => {
  const lifts = await readLifts(database);
  return {
    lifts: lifts.length,
    records: await database.liftRecords.count(),
    targets: await database.liftTargets.count(),
    liftsWithoutOwner: lifts.filter((lift) => lift.user_id === null).length,
  };
};

const readPlan = async (database: Database): Promise<SplitPlan> => {
  const [lifts, records, targets] = await Promise.all([
    readLifts(database),
    database.liftRecords.findMany({
      select: { id: true, lift_id: true, user_id: true, date: true },
    }),
    database.liftTargets.findMany({
      select: { id: true, lift_id: true, user_id: true, created_at: true },
    }),
  ]);
  return planSplit(
    {
      lifts: lifts.map((lift) => ({
        id: lift.id,
        name: lift.name,
        slug: lift.slug,
        userId: lift.user_id,
      })),
      records: records.map((record) => ({
        id: record.id,
        liftId: record.lift_id,
        userId: record.user_id,
        date: record.date,
      })),
      targets: targets.map((target) => ({
        id: target.id,
        liftId: target.lift_id,
        userId: target.user_id,
        createdAt: target.created_at,
      })),
    },
    () => crypto.randomUUID()
  );
};

const printPlan = (plan: SplitPlan, counts: Counts) => {
  console.log("Before:", counts);
  plan.ownerAssignments.forEach((a) =>
    console.log(`  keep    ${a.name} (${a.liftId}) for ${a.userId}`)
  );
  plan.newLifts.forEach((lift) =>
    console.log(
      `  copy    ${lift.name} (${lift.copiedFromLiftId}) -> ${lift.id} for ${lift.userId}`
    )
  );
  console.log(
    `  move    ${plan.recordMoves.length} records, ${plan.targetMoves.length} targets`
  );
};

// Every change, in one place. Run inside a transaction.
const applyPlan = async (
  transaction: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  plan: SplitPlan
) => {
  for (const a of plan.ownerAssignments) {
    await transaction.$executeRaw`UPDATE "Lifts" SET user_id = ${a.userId} WHERE id = ${a.liftId} AND user_id IS NULL`;
  }
  for (const lift of plan.newLifts) {
    await transaction.$executeRaw`INSERT INTO "Lifts" (id, user_id, name, slug) VALUES (${lift.id}, ${lift.userId}, ${lift.name}, ${lift.slug})`;
  }
  for (const move of plan.recordMoves) {
    await transaction.liftRecords.update({
      where: { id: move.recordId },
      data: { lift_id: move.toLiftId },
    });
  }
  for (const move of plan.targetMoves) {
    await transaction.liftTargets.update({
      where: { id: move.targetId },
      data: { lift_id: move.toLiftId },
    });
  }
};

// Throws, so the transaction rolls back, unless nothing was lost.
const checkNothingLost = (before: Counts, after: Counts, plan: SplitPlan) => {
  const problems: string[] = [];
  if (after.records !== before.records)
    problems.push(`records went from ${before.records} to ${after.records}`);
  if (after.targets !== before.targets)
    problems.push(`targets went from ${before.targets} to ${after.targets}`);
  if (after.lifts !== before.lifts + plan.newLifts.length)
    problems.push(
      `lifts are ${after.lifts}, expected ${before.lifts + plan.newLifts.length}`
    );
  if (after.liftsWithoutOwner !== 0)
    problems.push(`${after.liftsWithoutOwner} lifts still have no owner`);
  if (problems.length) throw new Error(`Rolled back: ${problems.join("; ")}`);
};

const run = async () => {
  const flags = process.argv.slice(2);
  const unknown = flags.filter((flag) => flag !== "--apply" && flag !== "--dry-run");
  if (unknown.length || (flags.includes("--apply") && flags.includes("--dry-run"))) {
    throw new Error("Use --dry-run (the default) or --apply, not both");
  }
  const isApply = flags.includes("--apply");

  if (!isApply) {
    const plan = await readPlan(prisma);
    printPlan(plan, await countRows(prisma));
    console.log("Dry run: nothing was changed. Run with --apply to make the changes.");
    return;
  }

  // Serializable, so a set logged while this runs cannot slip past the counts.
  await prisma.$transaction(
    async (transaction) => {
      const plan = await readPlan(transaction);
      const before = await countRows(transaction);
      printPlan(plan, before);
      await applyPlan(transaction, plan);
      const after = await countRows(transaction);
      console.log("After: ", after);
      checkNothingLost(before, after, plan);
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
