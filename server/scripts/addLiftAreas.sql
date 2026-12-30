-- Lift areas, step 2 (scripts/README.md): adds the area and compound columns
-- to "Lifts" (LIV-F1, LIV-F2). area stays nullable until assignLiftAreas has
-- run; step 4 makes it required. Run by hand against the Neon database.
-- To undo before step 3:
--   ALTER TABLE "Lifts" DROP COLUMN "area", DROP COLUMN "is_compound";
BEGIN;
ALTER TABLE "Lifts" ADD COLUMN "area" TEXT;
ALTER TABLE "Lifts" ADD COLUMN "is_compound" BOOLEAN NOT NULL DEFAULT false;
COMMIT;
