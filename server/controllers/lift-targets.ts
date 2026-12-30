import { RequestHandler } from "express";
import { prisma } from "../database.js";
import { liftTargetSchema, MappedLiftTarget } from "../types/liftTargets.js";
import { findOwnLift, parseUUID } from "./utils.js";
import { CreateReponse, UpdateReponse } from "../types/utils.js";
import { UUID } from "crypto";
import { z } from "zod";
import { LiftTargets } from "../generated/prisma/client.js";

// The shape the client receives: camelCase, as on every other target response.
const mapTargetForClient = (liftTarget: LiftTargets): MappedLiftTarget => ({
  id: liftTarget.id,
  weight: liftTarget.weight,
  date: liftTarget.date,
  createdAt: liftTarget.created_at,
  liftId: liftTarget.lift_id,
  userId: liftTarget.user_id,
  status: liftTarget.status,
});

// Every target for one user, one per lift (LIV-T1). No targets is an empty
// list, not a 404: the all lifts page treats it as "none set".
export const getUserTargets: RequestHandler = async (req, res) => {
  try {
    const parsedUserId = z.string().parse(req.params.userId);
    const liftTargets = await prisma.liftTargets.findMany({
      where: { user_id: parsedUserId },
    });

    res.status(200).send({
      message: "Lift targets retrieved successfully",
      data: liftTargets.map(mapTargetForClient),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).send(error.message);
    } else if (error instanceof Error) {
      console.error(error.message);
      res.status(500).send("Server Error");
    }
  }
};

export const getTargetById: RequestHandler = async (req, res) => {
  // Fetch user records from the database
  const { userId, liftId } = req.params;
  const parsedUserId = z.string().parse(userId);
  const parsedLiftId = z.string().parse(liftId);
  parseUUID(parsedUserId, parsedLiftId);

  try {
    const liftTarget = await prisma.liftTargets.findFirst({
      where: { user_id: parsedUserId, lift_id: parsedLiftId },
    });

    if (!liftTarget) {
      res
        .status(404)
        .send({ message: "Lift target not found", userId: parsedUserId, liftId: parsedLiftId });
      return;
    }

    res.status(200).send({
      message: "Lift target retrieved successfully",
      data: mapTargetForClient(liftTarget),
    });
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
      res.status(500).send("Server Error");
    }
  }
};

// One target per user and lift (LIV-T1): when one exists it is updated and its
// id returned, so a second row is never created.
export const addNewTarget: RequestHandler = async (req, res) => {
  const { userId, liftId } = req.params;

  try {
    const parsedUserId = z.string().parse(userId);
    const parsedLiftId = z.string().parse(liftId);
    parseUUID(parsedUserId, parsedLiftId);
    if (!(await findOwnLift(parsedUserId, parsedLiftId))) {
      res.status(404).send("Lift not found");
      return;
    }

    const existingTarget = await prisma.liftTargets.findFirst({
      where: { user_id: parsedUserId, lift_id: parsedLiftId },
    });

    if (existingTarget) {
      const { weight, date } = liftTargetSchema
        .pick({ weight: true, date: true })
        .parse(req.body);
      await prisma.liftTargets.update({
        where: { id: existingTarget.id },
        data: { weight, date },
      });
      res.status(200).send({
        message: "Existing target has been updated",
        id: existingTarget.id as UUID,
      } satisfies CreateReponse<UUID>);
      return;
    }

    const newId = crypto.randomUUID();

    const requestedTarget = liftTargetSchema.parse({
      ...req.body,
      id: newId,
      user_id: parsedUserId,
      lift_id: parsedLiftId,
      created_at: new Date().toLocaleString("en-GB"),
    });

    await prisma.liftTargets.create({
      data: { ...requestedTarget, id: newId },
    });

    res.status(200).send({
      message: "New target has been created",
      id: newId,
    } satisfies CreateReponse<UUID>);
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
      res.status(500).send(error.message);
    }
  }
};

export const updateTarget: RequestHandler = async (req, res) => {
  try {
    const targetId = req.params.targetId;
    const parsedTargetId = z.string().parse(targetId);

    const partialSchema = liftTargetSchema.partial();
    const requestedTarget = partialSchema.parse(req.body);
    const existingTarget = await prisma.liftTargets.findFirst({
      where: { id: parsedTargetId },
    });
    // The target's owner is fixed: from the stored row, or from the request
    // when this creates one. Either way its lift must be the owner's (LIV-L8).
    const ownerId = existingTarget?.user_id ?? requestedTarget.user_id;
    const liftId = requestedTarget.lift_id ?? existingTarget?.lift_id;
    if (!ownerId || !liftId || !(await findOwnLift(ownerId, liftId))) {
      res.status(404).send("Lift not found");
      return;
    }
    const updatedTarget = { ...requestedTarget, user_id: undefined };
    const createTarget = liftTargetSchema.parse({
      ...updatedTarget,
      id: crypto.randomUUID(),
      user_id: ownerId,
      lift_id: liftId,
      created_at: new Date().toLocaleString("en-GB"),
    });

    const updateResponse = await prisma.liftTargets.upsert({
      where: { id: parsedTargetId },
      update: { ...updatedTarget },
      create: createTarget
    });

    res.status(200).send({
      message: "New target has been updated",
      data: updateResponse,
    } satisfies UpdateReponse<LiftTargets>);
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
      res.status(500).send(error.message);
    }
  }
};
