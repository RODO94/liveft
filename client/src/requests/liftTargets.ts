import { z } from "zod";
import { userSchema } from "../types/users";
import axios from "axios";
import { apiUrl, errorResponse } from "./utils";
import {
  InsertSuccess,
  InsertSuccessResponse,
  Result,
  UpdateReponse,
  UpdateSuccessResponse,
} from "../types/request";
import {
  LiftTargetBase,
  LiftTargetShape,
  UserLiftTarget,
} from "../types/lifts";

export const getTargetById = async (
  userId: string,
  liftId: string
): Result<UserLiftTarget> => {
  try {
    userSchema.pick({ id: true }).parse({ id: userId });
    z.string().parse(liftId);

    const {
      data: { data },
    } = await axios.get(`${apiUrl}/lift-targets/user/${userId}/lift/${liftId}`);

    LiftTargetShape.parse(data);

    return { success: true, data };
  } catch (error) {
    return { success: false, error: errorResponse(error) };
  }
};

export const getUserTargets = async (
  userId: string
): Result<UserLiftTarget[]> => {
  try {
    userSchema.pick({ id: true }).parse({ id: userId });

    const {
      data: { data },
    } = await axios.get(`${apiUrl}/lift-targets/user/${userId}`);

    LiftTargetShape.array().parse(data);

    return { success: true, data };
  } catch (error) {
    return { success: false, error: errorResponse(error) };
  }
};

export const addNewTarget = async (
  userId: string,
  liftId: string,
  newTarget: LiftTargetBase
): Result<InsertSuccess> => {
  try {
    userSchema.pick({ id: true }).parse({ id: userId });
    z.string().parse(liftId);

    const { data } = await axios.post(
      `${apiUrl}/lift-targets/user/${userId}/lift/${liftId}`,
      newTarget
    );

    InsertSuccessResponse.parse(data);

    return { success: true, data };
  } catch (error) {
    return { success: false, error: errorResponse(error) };
  }
};

export const updateTarget = async (
  targetId: string,
  updatedTarget: UserLiftTarget
): Result<UpdateReponse<LiftTargetBase>> => {
  try {
    z.string().parse(targetId);
    const partialTargetShape = LiftTargetShape.partial();
    partialTargetShape.parse(updatedTarget);

    // The server builds a create payload from snake_case ids when the id is unknown.
    const { data } = await axios.put(
      `${apiUrl}/lift-targets/target/${targetId}`,
      {
        ...updatedTarget,
        user_id: updatedTarget.userId,
        lift_id: updatedTarget.liftId,
      }
    );
    UpdateSuccessResponse.parse(data);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: errorResponse(error) };
  }
};
