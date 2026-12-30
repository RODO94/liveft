import { z } from "zod";
import { prisma } from "../database.js";
import { LiftRecordFrontend } from "../types/liftRecords.js";

export const parseUUID = (userId: string, liftId: string) => {
  z.string().parse(userId);
  z.string().parse(liftId);
};

// LIV-L8: a set or target may only go on a lift its person owns. Null means
// the lift does not exist or belongs to someone else; callers answer 404.
export const findOwnLift = (userId: string, liftId: string) =>
  prisma.lifts.findFirst({ where: { id: liftId, user_id: userId } });

export const updateMaxRecord = async (userId: string, liftId: string) => {
  try {
    const getAllRelevantLiftRecords = await prisma.liftRecords.findMany({
      where: { user_id: userId, lift_id: liftId },
    });

    if (getAllRelevantLiftRecords.length < 2) return true;

    const [maxLift, secondMaxLift] = getAllRelevantLiftRecords
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 2);

    await prisma.liftRecords.update({
      where: { id: maxLift.id },
      data: { is_max: false },
    });

    await prisma.liftRecords.update({
      where: { id: secondMaxLift.id },
      data: { is_max: true },
    });
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
};

export const transformFieldNamesForDb = (requestBody: LiftRecordFrontend) => {
  const { liftId, ...otherKeys } = requestBody;
  const bodyToChange = { lift_id: liftId, ...otherKeys };

  return bodyToChange;
};
