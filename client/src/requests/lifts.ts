import axios from "axios";
import { z } from "zod";
import { Lift, liftSchema, LiftRecord } from "../types/lifts";
import { InsertSuccess, InsertSuccessResponse, Result } from "../types/request";
import { apiUrl, errorResponse } from "./utils";

export const getAllLifts = async (): Result<Lift[]> => {
  try {
    const { data } = await axios.get(`${apiUrl}/lifts`);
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

// The server refuses (409) while any record for the lift remains.
export const deleteLift = async (
  liftId: string
): Result<{ message: string; id: string }> => {
  try {
    z.string().parse(liftId);
    const { data } = await axios.delete(`${apiUrl}/lifts/${liftId}`);
    z.object({ message: z.string(), id: z.string() }).parse(data);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: errorResponse(error) };
  }
};
