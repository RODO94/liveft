-- Adds the WorkoutPlans table (see prisma/schema.prisma). Run once against the
-- Neon database, by hand, as with the per-person lifts change (scripts/README.md).
-- It only adds a table, so nothing that exists changes. To undo it:
--   DROP TABLE "WorkoutPlans";
BEGIN;

CREATE TABLE "WorkoutPlans" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "lift_id" TEXT NOT NULL,
  "sets" INTEGER NOT NULL,
  "reps" INTEGER NOT NULL,
  "percent" INTEGER NOT NULL,
  "rest_seconds" INTEGER NOT NULL,
  "updated_at" TEXT NOT NULL,
  CONSTRAINT "WorkoutPlans_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "WorkoutPlans_user_id_lift_id_key" ON "WorkoutPlans"("user_id", "lift_id");

ALTER TABLE "WorkoutPlans"
  ADD CONSTRAINT "WorkoutPlans_user_id_fkey" FOREIGN KEY ("user_id")
  REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "WorkoutPlans"
  ADD CONSTRAINT "WorkoutPlans_lift_id_fkey" FOREIGN KEY ("lift_id")
  REFERENCES "Lifts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
