import dayjs from "dayjs";
import { create } from "zustand";
import { Lift, LiftRecord, UserLiftTarget } from "../types/lifts";
import {
  addNewLiftRecord,
  deleteLiftRecord,
  getUserLiftRecords,
  updateLiftRecord,
} from "../requests/liftRecords";
import {
  addNewLifts,
  addNewLiftWithRecord,
  deleteLiftIfUnused,
  deleteLiftWithEverything,
  getUserLifts,
} from "../requests/lifts";
import {
  Celebration,
  findBeatenMaxes,
  findCelebration,
  formatBeatenReps,
  formatReps,
} from "../lifts/liftMaths";
import {
  addNewTarget,
  getTargetById,
  getUserTargets,
  updateTarget,
} from "../requests/liftTargets";
import { getWorkoutPlan, saveWorkoutPlan } from "../requests/workoutPlans";
import { WorkoutPlan } from "../types/workoutPlans";

export type LoggedSet = Pick<LiftRecord, "weight"> & { reps: number };
type LoggedRecord = LoggedSet & Pick<LiftRecord, "id" | "liftId">;

interface LiftState {
  usersLifts: LiftRecord[];
  recordsForOneLift: LiftRecord[];
  // The lift shown on a lift page. Kept apart from its records so the page
  // still knows the lift's name after its last record is deleted.
  currentLift: Lift | null;
  // The last record deleted, kept so it can be restored with Undo (LIV-L5).
  deletedRecord: LiftRecord | null;
  hasRestoreFailed: boolean;
  // The set just logged from a lift page, kept so its notice can offer Undo
  // (LIV-L5). Cleared whenever the notice changes or closes.
  loggedRecord: LoggedRecord | null;
  hasUndoLogFailed: boolean;
  // The lift page could not load its lift or records (STA-01).
  hasLoadFailed: boolean;
  // The one target for the current lift (LIV-T1). Null when none is set.
  currentTarget: UserLiftTarget | null;
  hasTargetLoadFailed: boolean;
  // The last workout planned for the current lift (LIV-K1). Null when none yet.
  workoutPlan: WorkoutPlan | null;
  hasWorkoutPlanLoadFailed: boolean;
  // A short confirmation such as "Target saved", shown until dismissed (CORE-03).
  notice: string;
  // Set when the logged set was a new max or a new lift (LIV-A2 to LIV-A4). It
  // lives and goes with the notice, so closing the notice clears both.
  celebration: Celebration | null;
  // Targets for every lift on the all lifts page, keyed by lift id (LIV-T1).
  targetsByLiftId: Record<string, UserLiftTarget>;
  hasTargetsLoadFailed: boolean;
  // A message for the all lifts page, such as "Squat deleted". Kept apart
  // from `notice`, which the lift page clears as it closes.
  homeNotice: string;
  // The lifts just added from "Add lifts", kept so the all lifts notice can
  // offer Undo (LIV-F10). Cleared whenever that notice changes or closes.
  addedLifts: Lift[];
  // The current person's own lifts, logged or not (LIV-L3, LIV-L4).
  ownLifts: Lift[];
  fetchUsersLifts: () => Promise<boolean>;
  fetchRecordsForOneLift: (liftId: string) => Promise<void>;
  fetchCurrentLift: (liftId: string) => Promise<boolean>;
  loadLiftPage: (liftId: string) => Promise<void>;
  loadHomePage: () => Promise<void>;
  loadLogPage: () => Promise<void>;
  // Loads only the person's own lifts. False when they could not be loaded.
  loadOwnLifts: () => Promise<boolean>;
  refreshStore: (liftId: string) => Promise<void>;
  // Both return the new record's id, or null when the set was not saved.
  logRecord: (liftId: string, set: LoggedSet) => Promise<string | null>;
  // A lift named while logging is saved with its first set, in one request.
  logNewLift: (lift: Lift, set: LoggedSet) => Promise<string | null>;
  // Adds lifts before they are logged (LIV-F10). "taken" when the person
  // already has one of the names, so nothing was added.
  addLifts: (lifts: Lift[]) => Promise<"added" | "taken" | "failed">;
  // Undo from the all lifts notice: removes the lifts `addLifts` just added.
  undoAddedLifts: () => Promise<void>;
  // Undo for a set that was just logged. When it was a new lift's first set,
  // the lift is taken back out too, unless something else now uses it.
  undoLoggedRecord: (
    liftId: string,
    recordId: string,
    isNewLift: boolean
  ) => Promise<{ isUndone: boolean; isLiftRemoved: boolean }>;
  updateRecord: (
    record: LiftRecord,
    changes: Pick<LiftRecord, "weight" | "reps">
  ) => Promise<boolean>;
  saveTarget: (
    liftId: string,
    changes: Pick<UserLiftTarget, "weight" | "date">
  ) => Promise<boolean>;
  // Saves the plan a workout starts with, for next time (LIV-K1).
  saveWorkoutPlan: (liftId: string, plan: WorkoutPlan) => Promise<boolean>;
  deleteRecord: (record: LiftRecord) => Promise<boolean>;
  restoreDeletedRecord: () => Promise<void>;
  // Undo from the lift page's notice: deletes the set `logRecord` just saved.
  undoLastLogged: () => Promise<void>;
  // Deletes the lift with all its sets and its target. It cannot be undone.
  deleteOwnLift: (lift: Lift) => Promise<boolean>;
  dismissNotice: () => void;
  dismissHomeNotice: () => void;
}

export const useLiftStore = create<LiftState>()((set, get) => ({
  usersLifts: [],
  recordsForOneLift: [],
  currentLift: null,
  deletedRecord: null,
  hasRestoreFailed: false,
  loggedRecord: null,
  hasUndoLogFailed: false,
  hasLoadFailed: false,
  currentTarget: null,
  hasTargetLoadFailed: false,
  workoutPlan: null,
  hasWorkoutPlanLoadFailed: false,
  notice: "",
  celebration: null,
  targetsByLiftId: {},
  hasTargetsLoadFailed: false,
  homeNotice: "",
  addedLifts: [],
  ownLifts: [],

  fetchUsersLifts: async () => {
    try {
      const userId = window.sessionStorage.getItem("userId");
      if (!userId) return false;
      const response = await getUserLiftRecords(userId);
      if (!response.success) return false;
      set({ usersLifts: response.data });
      return true;
    } catch (error) {
      console.error("Error fetching lifts:", error);
      return false;
    }
  },
  fetchRecordsForOneLift: async (liftId: string) => {
    const liftRecords = get().usersLifts;
    const recordsForOneLift = liftRecords.filter(
      (record) => record.liftId === liftId
    );
    set({ recordsForOneLift });
  },
  fetchCurrentLift: async (liftId: string) => {
    const userId = window.sessionStorage.getItem("userId");
    if (!userId) return false;
    const response = await getUserLifts(userId);
    if (!response.success) {
      console.error("Error fetching lift:", response.error);
      return false;
    }
    set({ currentLift: response.data.find((lift) => lift.id === liftId) ?? null });
    return true;
  },
  // Loads everything the lift page shows. Keeps the old data on screen while
  // refreshing the same lift (STA-04), and clears it when the lift changes so
  // a failure never shows another lift's name.
  loadLiftPage: async (liftId: string) => {
    const userId = window.sessionStorage.getItem("userId");
    if (get().currentLift?.id !== liftId) {
      set({ currentLift: null, recordsForOneLift: [], currentTarget: null, workoutPlan: null });
    }
    set({
      hasLoadFailed: false,
      hasTargetLoadFailed: false,
      hasWorkoutPlanLoadFailed: false,
      notice: "",
      celebration: null,
    });

    const [haveRecords, haveLift, targetResponse, planResponse] = await Promise.all([
      get().fetchUsersLifts(),
      get().fetchCurrentLift(liftId),
      userId ? getTargetById(userId, liftId) : null,
      userId ? getWorkoutPlan(userId, liftId) : null,
    ]);

    // No plan yet is a 404: the workout starts from the defaults.
    if (planResponse?.success) {
      set({ workoutPlan: planResponse.data });
    } else if (planResponse && planResponse.error.status === 404) {
      set({ workoutPlan: null });
    } else if (planResponse) {
      console.error("Error fetching workout plan:", planResponse.error);
      set({ hasWorkoutPlanLoadFailed: true });
    }
    await get().fetchRecordsForOneLift(liftId);

    if (targetResponse?.success) {
      set({ currentTarget: targetResponse.data });
    } else if (targetResponse && targetResponse.error.status === 404) {
      set({ currentTarget: null });
    } else if (targetResponse) {
      console.error("Error fetching target:", targetResponse.error);
      set({ hasTargetLoadFailed: true });
    }

    if (!haveRecords || !haveLift || !get().currentLift) {
      set({ hasLoadFailed: true });
    }
  },
  // Loads the all lifts page: every lift and record, then every target.
  // Targets that fail to load leave a labelled gap instead of failing the page.
  loadHomePage: async () => {
    const userId = window.sessionStorage.getItem("userId");
    set({ hasLoadFailed: false, hasTargetsLoadFailed: false, notice: "", celebration: null });

    const [haveRecords, haveLifts] = await Promise.all([
      get().fetchUsersLifts(),
      get().loadOwnLifts(),
    ]);
    if (!haveRecords || !haveLifts || !userId) {
      set({ hasLoadFailed: true });
      return;
    }

    // One request for every target. A failure leaves a labelled gap (STA-01).
    const response = await getUserTargets(userId);
    if (!response.success) {
      console.error(response.error);
      set({ targetsByLiftId: {}, hasTargetsLoadFailed: true });
      return;
    }
    set({
      targetsByLiftId: Object.fromEntries(
        response.data.map((target) => [target.liftId, target])
      ),
    });
  },
  // Loads what the log screens need: the user's records and their own lifts.
  loadLogPage: async () => {
    const userId = window.sessionStorage.getItem("userId");
    set({ hasLoadFailed: false, notice: "", celebration: null });
    if (!userId) {
      set({ hasLoadFailed: true });
      return;
    }
    const [haveRecords, response] = await Promise.all([
      get().fetchUsersLifts(),
      getUserLifts(userId),
    ]);
    if (response.success) set({ ownLifts: response.data });
    if (!haveRecords || !response.success) set({ hasLoadFailed: true });
  },
  loadOwnLifts: async () => {
    const userId = window.sessionStorage.getItem("userId");
    if (!userId) return false;
    const response = await getUserLifts(userId);
    if (!response.success) {
      console.error(response.error);
      return false;
    }
    set({ ownLifts: response.data });
    return true;
  },
  addLifts: async (lifts) => {
    const userId = window.sessionStorage.getItem("userId");
    if (!userId) return "failed";
    const response = await addNewLifts(userId, lifts);
    if (!response.success) {
      console.error(response.error);
      return response.error.status === 409 ? "taken" : "failed";
    }
    set({
      ownLifts: [...get().ownLifts, ...lifts],
      addedLifts: lifts,
      homeNotice:
        lifts.length === 1 ? `${lifts[0].name} added` : `${lifts.length} lifts added`,
    });
    return "added";
  },
  // Each lift is removed only while it has no sets, so Undo never deletes a
  // set logged in the meantime. Any that stay are named.
  undoAddedLifts: async () => {
    const userId = window.sessionStorage.getItem("userId");
    const { addedLifts } = get();
    if (!userId || !addedLifts.length) return;
    const results = await Promise.all(
      addedLifts.map((lift) => deleteLiftIfUnused(userId, lift.id))
    );
    const kept = addedLifts.filter((_, index) => !results[index].success);
    const removedIds = addedLifts
      .filter((_, index) => results[index].success)
      .map((lift) => lift.id);
    set({
      ownLifts: get().ownLifts.filter((lift) => !removedIds.includes(lift.id)),
      addedLifts: [],
      homeNotice: kept.length
        ? `We could not remove ${kept.map((lift) => lift.name).join(", ")}. ${
            kept.length === 1 ? "Delete it from its own page" : "Delete them from their own pages"
          }.`
        : removedIds.length === 1
          ? `${addedLifts[0].name} removed`
          : `${removedIds.length} lifts removed`,
    });
  },
  // Logs a set for today. Any earlier deletion becomes final (LIV-L5) and the
  // notice says whether it was a new max (LIV-M5).
  logRecord: async (liftId, { weight, reps }) => {
    const userId = window.sessionStorage.getItem("userId");
    if (!userId) return null;
    const existing = get().usersLifts.filter((record) => record.liftId === liftId);
    const beaten = findBeatenMaxes(existing, reps, weight);
    const heaviest = Math.max(0, ...existing.map((record) => record.weight));
    const response = await addNewLiftRecord(userId, liftId, {
      weight,
      reps,
      // Same format the logging modal has always stored.
      date: dayjs(Date.now()).toString(),
      isMax: weight > heaviest,
    });
    if (!response.success) {
      console.error(response.error);
      return null;
    }
    set({
      deletedRecord: null,
      hasRestoreFailed: false,
      loggedRecord: { id: response.data.id, liftId, weight, reps },
      hasUndoLogFailed: false,
      celebration: findCelebration(existing, weight, reps),
      notice: beaten.length
        ? `New max for ${formatBeatenReps(beaten)}: ${weight} kg`
        : `${weight} kg for ${formatReps(reps)} logged`,
    });
    await get().refreshStore(liftId);
    return response.data.id;
  },
  logNewLift: async (lift, { weight, reps }) => {
    const userId = window.sessionStorage.getItem("userId");
    if (!userId) return null;
    const response = await addNewLiftWithRecord(userId, lift, {
      weight,
      reps,
      date: dayjs(Date.now()).toString(),
      isMax: true,
    });
    if (!response.success) {
      console.error(response.error);
      return null;
    }
    set({
      ownLifts: [...get().ownLifts, lift],
      deletedRecord: null,
      hasRestoreFailed: false,
      loggedRecord: null,
      hasUndoLogFailed: false,
      notice: `${lift.name} added`,
      celebration: null,
    });
    await get().refreshStore(lift.id);
    return response.data.id;
  },
  undoLoggedRecord: async (liftId, recordId, isNewLift) => {
    const userId = window.sessionStorage.getItem("userId");
    const response = await deleteLiftRecord(recordId);
    if (!response.success) {
      console.error(response.error);
      return { isUndone: false, isLiftRemoved: false };
    }
    let isLiftRemoved = false;
    if (isNewLift && userId) {
      const liftResponse = await deleteLiftIfUnused(userId, liftId);
      if (liftResponse.success) {
        isLiftRemoved = true;
        set({ ownLifts: get().ownLifts.filter((lift) => lift.id !== liftId) });
      } else {
        console.error(liftResponse.error);
      }
    }
    await get().refreshStore(liftId);
    return { isUndone: true, isLiftRemoved };
  },
  updateRecord: async (record, { weight, reps }) => {
    const response = await updateLiftRecord(record.id, { weight, reps });
    if (!response.success) {
      console.error(response.error);
      return false;
    }
    set({ deletedRecord: null, hasRestoreFailed: false, loggedRecord: null, hasUndoLogFailed: false, notice: "Changes saved", celebration: null });
    await get().refreshStore(record.liftId);
    return true;
  },
  // A new target is created; an existing one is updated, so a lift never ends
  // up with two (LIV-T1).
  saveTarget: async (liftId, { weight, date }) => {
    const userId = window.sessionStorage.getItem("userId");
    if (!userId) return false;
    const existing = get().currentTarget;
    const target: UserLiftTarget = {
      id: existing?.id ?? "",
      liftId,
      userId,
      weight,
      date,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    let savedId: string;
    if (existing) {
      const response = await updateTarget(existing.id, target);
      if (!response.success) {
        console.error(response.error);
        return false;
      }
      savedId = existing.id;
    } else {
      const response = await addNewTarget(userId, liftId, target);
      if (!response.success) {
        console.error(response.error);
        return false;
      }
      // The server makes the id. Keeping one made here would send the next
      // change to a row that does not exist (LIV-T1).
      savedId = response.data.id;
    }
    set({
      currentTarget: { ...target, id: savedId },
      deletedRecord: null,
      hasRestoreFailed: false,
      loggedRecord: null,
      hasUndoLogFailed: false,
      notice: "Target saved",
      celebration: null,
    });
    return true;
  },
  saveWorkoutPlan: async (liftId, plan) => {
    const userId = window.sessionStorage.getItem("userId");
    if (!userId) return false;
    const response = await saveWorkoutPlan(userId, liftId, plan);
    if (!response.success) {
      console.error(response.error);
      return false;
    }
    set({ workoutPlan: response.data, hasWorkoutPlanLoadFailed: false });
    return true;
  },
  refreshStore: async (liftId: string) => {
    const { fetchUsersLifts, fetchRecordsForOneLift } = get();
    await fetchUsersLifts();
    await fetchRecordsForOneLift(liftId);
  },
  deleteRecord: async (record: LiftRecord) => {
    const response = await deleteLiftRecord(record.id);
    if (!response.success) {
      console.error(response.error);
      return false;
    }
    set({ deletedRecord: record, hasRestoreFailed: false, loggedRecord: null, hasUndoLogFailed: false, notice: "", celebration: null });
    await get().refreshStore(record.liftId);
    return true;
  },
  // Deletes are permanent on the server, so Undo logs the same set again.
  // The restored record gets a new id; nothing else refers to record ids.
  restoreDeletedRecord: async () => {
    const { deletedRecord, refreshStore } = get();
    if (!deletedRecord) return;

    const { userId, liftId, weight, date, reps, isMax } = deletedRecord;
    const response = await addNewLiftRecord(userId, liftId, {
      weight,
      date,
      reps,
      isMax,
    });
    if (!response.success) {
      console.error(response.error);
      set({ hasRestoreFailed: true });
      return;
    }
    set({ deletedRecord: null, hasRestoreFailed: false, loggedRecord: null, hasUndoLogFailed: false, notice: `${deletedRecord.liftName} restored`, celebration: null });
    await refreshStore(liftId);
  },
  undoLastLogged: async () => {
    const { loggedRecord, undoLoggedRecord } = get();
    if (!loggedRecord) return;

    const { isUndone } = await undoLoggedRecord(
      loggedRecord.liftId,
      loggedRecord.id,
      false
    );
    if (!isUndone) {
      set({ hasUndoLogFailed: true });
      return;
    }
    set({
      loggedRecord: null,
      hasUndoLogFailed: false,
      notice: `${loggedRecord.weight} kg for ${formatReps(loggedRecord.reps)} removed`,
      celebration: null,
    });
  },
  // Permanent, so there is no Undo and no deletedRecord (LIV-L5, owner-approved
  // exception LIV-L7). On success the lift is gone from every list in the store.
  deleteOwnLift: async (lift) => {
    const userId = window.sessionStorage.getItem("userId");
    if (!userId) return false;
    const response = await deleteLiftWithEverything(userId, lift.id);
    if (!response.success) {
      console.error(response.error);
      return false;
    }
    const targetsByLiftId = Object.fromEntries(
      Object.entries(get().targetsByLiftId).filter(([liftId]) => liftId !== lift.id)
    );
    set({
      usersLifts: get().usersLifts.filter((record) => record.liftId !== lift.id),
      ownLifts: get().ownLifts.filter((own) => own.id !== lift.id),
      targetsByLiftId,
      // currentLift, recordsForOneLift and currentTarget stay until the page
      // leaves, so the lift page does not flash empty. The next page load
      // clears them when the lift changes.
      deletedRecord: null,
      hasRestoreFailed: false,
      loggedRecord: null,
      hasUndoLogFailed: false,
      notice: "",
      celebration: null,
      homeNotice: `${lift.name} deleted`,
      addedLifts: [],
    });
    return true;
  },
  // Clears the message bar and makes any deletion final.
  dismissNotice: () =>
    set({
      deletedRecord: null,
      hasRestoreFailed: false,
      loggedRecord: null,
      hasUndoLogFailed: false,
      notice: "",
      celebration: null,
    }),
  dismissHomeNotice: () => set({ homeNotice: "", addedLifts: [] }),
}));
