import { RequestHandler, Response } from "express";
import { prisma } from "../database.js";
import { z } from "zod";
import { Prisma } from "../generated/prisma/client.js";
import { liftSchema, LiftType } from "../types/lifts.js";
import { CreateReponse } from "../types/utils.js";
import { UUID } from "crypto";

const userIdSchema = z.string().min(1);
const liftIdSchema = z.string().min(1);

class LiftInUseError extends Error {}
class LiftNotFoundError extends Error {}

const hasErrorCode = (error: unknown, code: string) =>
  error instanceof Error && "code" in error && error.code === code;

// One place for the status each failure gets, so every lift route answers the
// same way: 400 for bad input, 404 for a lift that is not the user's, 409 for
// a lift that is in use or a name the user already has.
const sendLiftError = (res: Response, error: unknown) => {
  if (error instanceof z.ZodError) {
    res.status(400).send(error.message);
  } else if (error instanceof LiftNotFoundError || hasErrorCode(error, "P2025")) {
    res.status(404).send("Lift not found");
  } else if (error instanceof LiftInUseError || hasErrorCode(error, "P2034")) {
    res.status(409).send("The lift still has records");
  } else if (hasErrorCode(error, "P2002")) {
    res.status(409).send("You already have a lift with that name");
  } else if (error instanceof Error) {
    console.error(error.message);
    res.status(500).send("Server Error");
  } else {
    res.status(500).send("Server Error");
  }
};

// The API says isCompound; the database says is_compound (LIV-F2).
const toLiftRow = (userId: string, lift: LiftType) => ({
  id: lift.id,
  user_id: userId,
  name: lift.name,
  slug: lift.slug,
  area: lift.area,
  is_compound: lift.isCompound,
});

export const getUserLifts: RequestHandler = async (req, res) => {
  try {
    const userId = userIdSchema.parse(req.params.userId);
    const lifts = await prisma.lifts.findMany({
      where: { user_id: userId },
      select: { id: true, name: true, slug: true, area: true, is_compound: true },
    });
    res.status(200).send(
      lifts.map(({ is_compound, ...lift }) => ({ ...lift, isCompound: is_compound }))
    );
  } catch (error) {
    sendLiftError(res, error);
  }
};

// Adds several lifts at once, before any is logged (LIV-L4, LIV-F10). All or
// none: a name the person already has is a 409 and nothing is added.
export const addNewLifts: RequestHandler = async (req, res) => {
  try {
    const userId = userIdSchema.parse(req.params.userId);
    const { lifts } = z
      .object({ lifts: liftSchema.array().min(1).max(50) })
      .parse(req.body);
    await prisma.lifts.createMany({
      data: lifts.map((lift) => toLiftRow(userId, lift)),
    });
    res.status(200).send({
      message: `${lifts.length} lifts added`,
      ids: lifts.map((lift) => lift.id),
    });
  } catch (error) {
    sendLiftError(res, error);
  }
};

const newRecordSchema = z.object({
  weight: z.number().positive(),
  // Reps are required when logging (LIV-M4).
  reps: z.number().int().positive(),
  date: z.string(),
  isMax: z.boolean(),
});

// A new lift named while logging is saved with its first set: both rows are
// created in one transaction, so either both exist or neither does.
export const addNewLiftWithRecord: RequestHandler = async (req, res) => {
  try {
    const userId = userIdSchema.parse(req.params.userId);
    const { lift, record } = z
      .object({ lift: liftSchema, record: newRecordSchema })
      .parse(req.body);
    const recordId = crypto.randomUUID();

    await prisma.$transaction([
      prisma.lifts.create({ data: toLiftRow(userId, lift) }),
      prisma.liftRecords.create({
        data: {
          id: recordId,
          lift_id: lift.id,
          user_id: userId,
          weight: record.weight,
          reps: record.reps,
          date: record.date,
          is_max: record.isMax,
        },
      }),
    ]);

    res.status(200).send({
      message: "Added a new lift with its first record",
      id: recordId,
    } satisfies CreateReponse<UUID>);
  } catch (error) {
    sendLiftError(res, error);
  }
};

// Removes the user's lift only when it has no records, so Undo can take back
// a new lift's first set, or lifts just added (LIV-F10). Otherwise: 409, untouched.
// Not the full delete: see deleteLiftWithEverything.
export const deleteLiftIfUnused: RequestHandler = async (req, res) => {
  try {
    const userId = userIdSchema.parse(req.params.userId);
    const liftId = liftIdSchema.parse(req.params.liftId);
    // Serializable, so a set logged between the count and the delete cannot be
    // cascade-deleted with the lift.
    await prisma.$transaction(
      async (transaction) => {
        const recordCount = await transaction.liftRecords.count({
          where: { lift_id: liftId },
        });
        if (recordCount > 0) throw new LiftInUseError();
        const { count } = await transaction.lifts.deleteMany({
          where: { id: liftId, user_id: userId },
        });
        if (count === 0) throw new LiftNotFoundError();
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );
    res.status(200).send({ message: "Lift deleted successfully", id: liftId });
  } catch (error) {
    sendLiftError(res, error);
  }
};

// Deletes the user's lift together with its records and targets (the
// database cascades them). A lift that is not this user's is a 404 and
// nothing is deleted.
export const deleteLiftWithEverything: RequestHandler = async (req, res) => {
  try {
    const userId = userIdSchema.parse(req.params.userId);
    const liftId = liftIdSchema.parse(req.params.liftId);
    const { count } = await prisma.lifts.deleteMany({
      where: { id: liftId, user_id: userId },
    });
    if (count === 0) throw new LiftNotFoundError();
    res.status(200).send({ message: "Lift deleted successfully", id: liftId });
  } catch (error) {
    sendLiftError(res, error);
  }
};
