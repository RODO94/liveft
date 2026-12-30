import { seedPrisma } from "./index.js";

// Lifts belong to one person, so each person gets their own copy. Rory's keep
// the plain ids; everyone else's are prefixed with their user id.
export const seedLiftIdFor = (userId: string, liftId: string) =>
  userId === "rory" ? liftId : `${userId}-${liftId}`;

const liftNames = [
  { id: "1", name: "clean + jerk", slug: "clean-jerk" },
  { id: "2", name: "snatch", slug: "snatch" },
  { id: "3", name: "squat", slug: "squat" },
  { id: "4", name: "deadlift", slug: "deadlift" },
  { id: "5", name: "bench press", slug: "bench-press" },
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
