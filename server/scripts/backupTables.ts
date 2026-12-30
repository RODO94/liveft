// Read-only: writes every table to one JSON file.
//   node dist/scripts/backupTables.js <path-to-file.json>
// Lifts are read with raw SQL so the backup works whether or not the
// Lifts.user_id column exists yet. Nothing is written to the database.
import { writeFile } from "node:fs/promises";
import { prisma } from "../database.js";

const writeBackup = async (path: string) => {
  const [users, lifts, records, targets] = await Promise.all([
    prisma.users.findMany(),
    prisma.$queryRaw`SELECT * FROM "Lifts" ORDER BY id`,
    prisma.liftRecords.findMany(),
    prisma.liftTargets.findMany(),
  ]);
  const backup = {
    takenAt: new Date().toISOString(),
    counts: {
      Users: users.length,
      Lifts: (lifts as unknown[]).length,
      LiftRecords: records.length,
      LiftTargets: targets.length,
    },
    tables: { Users: users, Lifts: lifts, LiftRecords: records, LiftTargets: targets },
  };
  await writeFile(path, JSON.stringify(backup, null, 2), { flag: "wx" });
  console.log(`Wrote ${path}`, backup.counts);
};

const path = process.argv[2];
if (!path) {
  console.error("Usage: node dist/scripts/backupTables.js <path-to-file.json>");
  process.exit(1);
}

writeBackup(path)
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
