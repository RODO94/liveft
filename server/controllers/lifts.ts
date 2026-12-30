import { RequestHandler } from "express";
import { prisma } from "../database.js";
import { z } from "zod";
import { Prisma } from "../generated/prisma/client.js";
import { liftSchema } from "../types/lifts.js";
import { CreateReponse } from "../types/utils.js";
import { UUID } from "crypto";

export const getAllLifts: RequestHandler = async (_req, res) => {
  const allLifts = await prisma.lifts.findMany();
  res.status(200).send(allLifts);
};

export const addNewLift: RequestHandler = async (req, res) => {
  try {
    const requestedNewLift = liftSchema.parse(req.body);
    await prisma.lifts.create({
      data: {
        id: requestedNewLift.id,
        name: requestedNewLift.name,
        slug: requestedNewLift.slug,
      },
    });
    res.status(200).send({
      message: "Lift added successfully",
      id: req.body.id,
    } satisfies CreateReponse<UUID>);
  } catch (error: unknown) {
    if (error instanceof Error) {
      res.status(400).send(error.message);
    }
  }
};

const newRecordSchema = z.object({
  weight: z.number().positive(),
  // Reps are required when logging (LIV-M4).
  reps: z.number().int().positive(),
  date: z.string(),
  isMax: z.boolean(),
});

// A new lift is saved only together with its first set (LIV-L4): both rows
// are created in one transaction, so either both exist or neither does.
export const addNewLiftWithRecord: RequestHandler = async (req, res) => {
  try {
    const userId = z.string().parse(req.params.userId);
    const { lift, record } = z
      .object({ lift: liftSchema, record: newRecordSchema })
      .parse(req.body);
    const recordId = crypto.randomUUID();

    await prisma.$transaction([
      prisma.lifts.create({ data: lift }),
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
    if (error instanceof z.ZodError) {
      res.status(400).send(error.message);
    } else if (error instanceof Error) {
      console.error(error.message);
      res.status(500).send("Server Error");
    }
  }
};

class LiftInUseError extends Error {}

// Removes a lift only when no one has a record for it, so Undo on a new
// lift's first set can take the lift back out. Otherwise: 409, untouched.
export const deleteLift: RequestHandler = async (req, res) => {
  try {
    const liftId = z.string().parse(req.params.liftId);
    // Serializable, so a set logged by someone else between the count and the
    // delete cannot be cascade-deleted with the lift.
    await prisma.$transaction(
      async (transaction) => {
        const recordCount = await transaction.liftRecords.count({
          where: { lift_id: liftId },
        });
        if (recordCount > 0) throw new LiftInUseError();
        await transaction.lifts.delete({ where: { id: liftId } });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );
    res.status(200).send({ message: "Lift deleted successfully", id: liftId });
  } catch (error) {
    const isSerializationFailure =
      error instanceof Error && "code" in error && error.code === "P2034";
    if (error instanceof LiftInUseError || isSerializationFailure) {
      res.status(409).send("The lift still has records");
    } else if (error instanceof z.ZodError) {
      res.status(400).send(error.message);
    } else if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2025"
    ) {
      res.status(404).send("Lift not found");
    } else if (error instanceof Error) {
      console.error(error.message);
      res.status(500).send("Server Error");
    }
  }
};
