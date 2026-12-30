import { seedPrisma } from "./index.js";

// Lifts belong to one person, so each person gets their own copy. Rory's keep
// the plain ids; everyone else's are prefixed with their user id.
export const seedLiftIdFor = (userId: string, liftId: string) =>
  userId === "rory" ? liftId : `${userId}-${liftId}`;

const liftNames = [
  { id: "1", name: "clean + jerk", slug: "clean-jerk", area: "legs", is_compound: true },
  { id: "2", name: "snatch", slug: "snatch", area: "legs", is_compound: true },
  { id: "3", name: "squat", slug: "squat", area: "legs", is_compound: true },
  { id: "4", name: "deadlift", slug: "deadlift", area: "legs", is_compound: true },
  { id: "5", name: "bench press", slug: "bench-press", area: "chest", is_compound: true },
];

export const seedLifts = async () => {
  await seedPrisma.lifts.deleteMany();
  await seedPrisma.lifts.createMany({
    data: ["rory", "salla"].flatMap((userId) =>
      liftNames.map((lift) => ({
        ...lift,
        id: seedLiftIdFor(userId, lift.id),
        user_id: userId,
      }))
    ),
  });
};
