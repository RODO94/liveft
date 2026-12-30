# Per-person lifts: migration

Lifts used to be shared. Each lift now belongs to one person (`Lifts.user_id`),
and the slug is unique per person, not globally. The live database has to move
in steps, because the data has to be split before `user_id` can be required.

`prisma/schema.prisma` holds the **final** state (`user_id String`). The
database is changed with the SQL below, by hand, not with `prisma migrate`:
`migrate deploy` would run every step at once. Run each statement against the
Neon database in order, and check it before moving on.

## The states

Intermediate (steps 2 to 5). Not committed; this is what the database looks like:

```prisma
model Lifts {
  id          String        @id
  user_id     String?       // nullable until the split has run
  name        String
  slug        String
  LiftRecords LiftRecords[]
  LiftTargets LiftTargets[]
  User        Users?        @relation(fields: [user_id], references: [id], onDelete: Cascade, onUpdate: Cascade)

  @@unique([user_id, slug])
}
```

Final (committed): `user_id String` and `User Users`, as in `schema.prisma`.

## Steps, in order

1. **Back up.** `pnpm --dir server build`, then
   `node server/dist/scripts/backupTables.js ~/liveft-backup-<date>.json`.
   Read-only. Check the counts it prints: 2 users, 5 lifts, and the records and
   targets you expect.

2. **Add the nullable column and swap the unique index.** The old global
   `slug` index must go first, or the split cannot create a second "squat".

   ```sql
   BEGIN;
   ALTER TABLE "Lifts" ADD COLUMN "user_id" TEXT;
   ALTER TABLE "Lifts"
     ADD CONSTRAINT "Lifts_user_id_fkey" FOREIGN KEY ("user_id")
     REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
   DROP INDEX "Lifts_slug_key";
   CREATE UNIQUE INDEX "Lifts_user_id_slug_key" ON "Lifts"("user_id", "slug");
   COMMIT;
   ```

   The server that is live now still works: it never reads or writes `user_id`.
   It lists every lift, so after step 3 the old client shows two copies of a
   shared lift until step 4. Do 3 and 4 close together.

3. **Split the lifts.**

   ```
   node server/dist/scripts/splitSharedLifts.js            # dry run, read the plan
   node server/dist/scripts/splitSharedLifts.js --apply    # one transaction
   ```

   Expected plan for the live data: 5 lifts become 8 (Squat, Power clean and
   Bench Press are copied for the second person), every record and target moves
   to a lift its owner owns, and totals are unchanged. The script throws, and
   rolls back, if records or targets change or a lift is left without an owner.
   It is safe to run again; lifts that have an owner are skipped.

4. **Deploy the server** (merge to `main`: Render runs lint and typecheck, then
   deploys) and the client (Netlify). The new server only reads `user_id`.
   Deploy server first, or both together, never the client alone: the new client
   calls routes that only the new server has.

5. **Require the column.** Only once nothing can create a lift without an owner:

   ```sql
   -- Must return 0. If not, run step 3 again (an old server made a lift).
   SELECT count(*) FROM "Lifts" WHERE "user_id" IS NULL;

   ALTER TABLE "Lifts" ALTER COLUMN "user_id" SET NOT NULL;
   ```

## Rolling back

Before step 3: drop the column and restore the index.
After step 3: restore from the backup JSON; do not try to merge lifts by hand.

## Checks

`pnpm --dir server test` covers the plan the split script builds.

# Lift areas: migration

Each lift gets one main area and a compound yes or no (LIV-F1, LIV-F2), and a
lift may now exist before its first set (LIV-L4). `prisma/schema.prisma` holds
the final state (`area String`). As above, change the live database by hand,
in order, checking each step.

1. **Back up**, as in step 1 above.

2. **Add the columns.** Run `scripts/addLiftAreas.sql`. `area` is nullable for
   now; `is_compound` defaults to false. The live server never reads either.

3. **Give every lift its area.**

   ```
   node server/dist/scripts/assignLiftAreas.js            # dry run, read the plan
   node server/dist/scripts/assignLiftAreas.js --apply    # one transaction
   ```

   The areas come from `AREA_BY_NAME` in `scripts/liftAreaPlan.ts`, which the
   owner reviews first. The script refuses to apply while any lift's name is
   missing from it. Lifts that already have an area are skipped.

4. **Deploy the server, then the client**, as in step 4 above. The new server
   needs every lift to have an area, so do step 3 first. An old server can
   still add a lift without one between steps 3 and 4: run step 3 again after
   deploying.

5. **Require the area.**

   ```sql
   -- Must return 0. If not, run step 3 again.
   SELECT count(*) FROM "Lifts" WHERE "area" IS NULL;

   ALTER TABLE "Lifts" ALTER COLUMN "area" SET NOT NULL;
   ```

Rolling back: before step 5, drop both columns (see the SQL file) and deploy
the old server and client.
