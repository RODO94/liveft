import axios from "axios";
import { z } from "zod";
import { Lift, liftSchema, LiftRecord } from "../types/lifts";
import { InsertSuccess, InsertSuccessResponse, Result } from "../types/request";
import { apiUrl, errorResponse } from "./utils";

// The lifts that belong to one person.
export const getUserLifts = async (userId: string): Result<Lift[]> => {
  try {
    z.string().parse(userId);
    const { data } = await axios.get(`${apiUrl}/lifts/user/${userId}`);
    liftSchema.array().parse(data);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: errorResponse(error) };
  }
};

// Creates a new lift and its first set in one transaction, so a lift never
// exists without a set (LIV-L4).
export const addNewLiftWithRecord = async (
  userId: string,
  lift: Lift,
  record: Pick<LiftRecord, "weight" | "date" | "reps" | "isMax">
): Result<InsertSuccess> => {
  try {
    const parsedLift = liftSchema.parse(lift);
    const { data } = await axios.post(
      `${apiUrl}/lifts/with-record/user/${userId}`,
      { lift: parsedLift, record }
    );
    InsertSuccessResponse.parse(data);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: errorResponse(error) };
  }
};

const deletedLiftShape = z.object({ message: z.string(), id: z.string() });

// Undo for a new lift's first set. The server refuses (409) while any record
// for the lift remains. Not the full delete: see deleteLiftWithEverything.
export const deleteLiftIfUnused = async (
  userId: string,
  liftId: string
): Result<{ message: string; id: string }> => {
  try {
    z.string().parse(userId);
    z.string().parse(liftId);
    const { data } = await axios.delete(
      `${apiUrl}/lifts/${liftId}/user/${userId}/if-unused`
    );
    deletedLiftShape.parse(data);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: errorResponse(error) };
  }
};

// Deletes the person's lift with every set and the target on it. The server
// answers 404 when the lift is not theirs.
export const deleteLiftWithEverything = async (
  userId: string,
  liftId: string
): Result<{ message: string; id: string }> => {
  try {
    z.string().parse(userId);
    z.string().parse(liftId);
    const { data } = await axios.delete(`${apiUrl}/lifts/${liftId}/user/${userId}`);
    deletedLiftShape.parse(data);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: errorResponse(error) };
  }
};
