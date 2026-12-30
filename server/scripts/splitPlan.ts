// Works out how to give every shared lift an owner. Pure: it reads plain rows
// and returns a plan, so a dry run and a real run share it and it can be tested.

export interface PlanLift {
  id: string;
  name: string;
  slug: string;
  userId: string | null;
}

export interface PlanRecord {
  id: string;
  liftId: string;
  userId: string;
  date: string;
}

export interface PlanTarget {
  id: string;
  liftId: string;
  userId: string;
  createdAt: string;
}

export interface SplitPlan {
  // Lifts that keep their id and get their first owner.
  ownerAssignments: { liftId: string; userId: string; name: string }[];
  // Copies for every other user: same name and slug, a new id.
  newLifts: {
    id: string;
    userId: string;
    name: string;
    slug: string;
    copiedFromLiftId: string;
  }[];
  recordMoves: { recordId: string; toLiftId: string }[];
  targetMoves: { targetId: string; toLiftId: string }[];
}

// Dates were stored in more than one format: ISO, dayjs's toString() and
// milliseconds as text. Anything that cannot be read sorts last.
const toTime = (value: string): number => {
  const time = /^\d+$/.test(value) ? Number(value) : Date.parse(value);
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time;
};

interface Use {
  userId: string;
  earliest: number;
  hasRecord: boolean;
}

// The first owner is the user with the earliest record. A user with only a
// target comes after every user with a record. Ties go to the lower user id.
const compareUses = (a: Use, b: Use) =>
  Number(b.hasRecord) - Number(a.hasRecord) ||
  a.earliest - b.earliest ||
  a.userId.localeCompare(b.userId);

const findUses = (
  liftId: string,
  records: PlanRecord[],
  targets: PlanTarget[]
): Use[] => {
  const byUser = new Map<string, Use>();
  const note = (userId: string, time: number, hasRecord: boolean) => {
    const use = byUser.get(userId) ?? {
      userId,
      earliest: Number.POSITIVE_INFINITY,
      hasRecord: false,
    };
    use.earliest = Math.min(use.earliest, time);
    use.hasRecord = use.hasRecord || hasRecord;
    byUser.set(userId, use);
  };
  records
    .filter((record) => record.liftId === liftId)
    .forEach((record) => note(record.userId, toTime(record.date), true));
  targets
    .filter((target) => target.liftId === liftId)
    .forEach((target) => note(target.userId, toTime(target.createdAt), false));
  return [...byUser.values()].sort(compareUses);
};

export const planSplit = (
  data: { lifts: PlanLift[]; records: PlanRecord[]; targets: PlanTarget[] },
  makeId: () => string
): SplitPlan => {
  const plan: SplitPlan = {
    ownerAssignments: [],
    newLifts: [],
    recordMoves: [],
    targetMoves: [],
  };
  const ownedSlugs = new Set(
    data.lifts
      .filter((lift) => lift.userId)
      .map((lift) => `${lift.userId}/${lift.slug}`)
  );

  // Lifts that already have an owner were split by an earlier run: skip them.
  data.lifts
    .filter((lift) => lift.userId === null)
    .forEach((lift) => {
      const [first, ...others] = findUses(lift.id, data.records, data.targets);
      if (!first) {
        // Nobody to give it to. Stop and ask rather than guess.
        throw new Error(
          `Lift "${lift.name}" (${lift.id}) has no records or targets, so it has no owner`
        );
      }
      plan.ownerAssignments.push({
        liftId: lift.id,
        userId: first.userId,
        name: lift.name,
      });
      ownedSlugs.add(`${first.userId}/${lift.slug}`);

      others.forEach((other) => {
        const key = `${other.userId}/${lift.slug}`;
        if (ownedSlugs.has(key)) {
          throw new Error(
            `${other.userId} already has a lift with the slug "${lift.slug}"`
          );
        }
        ownedSlugs.add(key);
        const copyId = makeId();
        plan.newLifts.push({
          id: copyId,
          userId: other.userId,
          name: lift.name,
          slug: lift.slug,
          copiedFromLiftId: lift.id,
        });
        data.records
          .filter((r) => r.liftId === lift.id && r.userId === other.userId)
          .forEach((r) => plan.recordMoves.push({ recordId: r.id, toLiftId: copyId }));
        data.targets
          .filter((t) => t.liftId === lift.id && t.userId === other.userId)
          .forEach((t) => plan.targetMoves.push({ targetId: t.id, toLiftId: copyId }));
      });
    });

  return plan;
};
