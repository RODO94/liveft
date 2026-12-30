import dayjs from "dayjs";
import { create } from "zustand";
import { Lift, LiftRecord, UserLiftTarget } from "../types/lifts";
import {
  addNewLiftRecord,
  deleteLiftRecord,
  getUserLiftRecords,
  updateLiftRecord,
} from "../requests/liftRecords";
import { getAllLifts } from "../requests/lifts";
import {
  findBeatenMaxes,
  formatBeatenReps,
  formatReps,
} from "../lifts/liftMaths";
import {
  addNewTarget,
  getTargetById,
  updateTarget,
} from "../requests/liftTargets";

interface LiftState {
  usersLifts: LiftRecord[];
  recordsForOneLift: LiftRecord[];
  // The lift shown on a lift page. Kept apart from its records so the page
  // still knows the lift's name after its last record is deleted.
  currentLift: Lift | null;
  // The last record deleted, kept so it can be restored with Undo (LIV-L5).
  deletedRecord: LiftRecord | null;
  hasRestoreFailed: boolean;
  // The lift page could not load its lift or records (STA-01).
  hasLoadFailed: boolean;
  // The one target for the current lift (LIV-T1). Null when none is set.
  currentTarget: UserLiftTarget | null;
  hasTargetLoadFailed: boolean;
  // A short confirmation such as "Target saved", shown until dismissed (CORE-03).
  notice: string;
  // Targets for every lift on the all lifts page, keyed by lift id (LIV-T1).
  targetsByLiftId: Record<string, UserLiftTarget>;
  hasTargetsLoadFailed: boolean;
  fetchUsersLifts: () => Promise<boolean>;
  fetchRecordsForOneLift: (liftId: string) => Promise<void>;
  fetchCurrentLift: (liftId: string) => Promise<boolean>;
  loadLiftPage: (liftId: string) => Promise<void>;
  loadHomePage: () => Promise<void>;
  refreshStore: (liftId: string) => Promise<void>;
  logRecord: (
    liftId: string,
    set: Pick<LiftRecord, "weight"> & { reps: number }
  ) => Promise<boolean>;
  updateRecord: (
    record: LiftRecord,
    changes: Pick<LiftRecord, "weight" | "reps">
  ) => Promise<boolean>;
  saveTarget: (
    liftId: string,
    changes: Pick<UserLiftTarget, "weight" | "date">
  ) => Promise<boolean>;
  deleteRecord: (record: LiftRecord) => Promise<boolean>;
  restoreDeletedRecord: () => Promise<void>;
  dismissNotice: () => void;
}

export const useLiftStore = create<LiftState>()((set, get) => ({
  usersLifts: [],
  recordsForOneLift: [],
  currentLift: null,
  deletedRecord: null,
  hasRestoreFailed: false,
  hasLoadFailed: false,
  currentTarget: null,
  hasTargetLoadFailed: false,
  notice: "",
  targetsByLiftId: {},
  hasTargetsLoadFailed: false,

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
    const response = await getAllLifts();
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
      set({ currentLift: null, recordsForOneLift: [], currentTarget: null });
    }
    set({ hasLoadFailed: false, hasTargetLoadFailed: false, notice: "" });

    const [haveRecords, haveLift, targetResponse] = await Promise.all([
      get().fetchUsersLifts(),
      get().fetchCurrentLift(liftId),
      userId ? getTargetById(userId, liftId) : null,
    ]);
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
  // Loads the all lifts page: every record, then each lift's target. A target
  // that fails to load leaves a labelled gap instead of failing the page.
  loadHomePage: async () => {
    const userId = window.sessionStorage.getItem("userId");
    set({ hasLoadFailed: false, hasTargetsLoadFailed: false, notice: "" });

    const haveRecords = await get().fetchUsersLifts();
    if (!haveRecords || !userId) {
      set({ hasLoadFailed: true });
      return;
    }

    const liftIds = [...new Set(get().usersLifts.map((record) => record.liftId))];
    const responses = await Promise.all(
      liftIds.map((liftId) => getTargetById(userId, liftId))
    );
    const targetsByLiftId: Record<string, UserLiftTarget> = {};
    let hasFailure = false;
    responses.forEach((response, index) => {
      if (response.success) targetsByLiftId[liftIds[index]] = response.data;
      else if (response.error.status !== 404) hasFailure = true;
    });
    set({ targetsByLiftId, hasTargetsLoadFailed: hasFailure });
  },
  // Logs a set for today. Any earlier deletion becomes final (LIV-L5) and the
  // notice says whether it was a new max (LIV-M5).
  logRecord: async (liftId, { weight, reps }) => {
    const userId = window.sessionStorage.getItem("userId");
    if (!userId) return false;
    const existing = get().recordsForOneLift;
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
      return false;
    }
    set({
      deletedRecord: null,
      hasRestoreFailed: false,
      notice: beaten.length
        ? `New max for ${formatBeatenReps(beaten)}: ${weight} kg`
        : `${weight} kg for ${formatReps(reps)} logged`,
    });
    await get().refreshStore(liftId);
    return true;
  },
  updateRecord: async (record, { weight, reps }) => {
    const response = await updateLiftRecord(record.id, { weight, reps });
    if (!response.success) {
      console.error(response.error);
      return false;
    }
    set({ deletedRecord: null, hasRestoreFailed: false, notice: "Changes saved" });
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
      id: existing?.id ?? crypto.randomUUID(),
      liftId,
      userId,
      weight,
      date,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    const response = existing
      ? await updateTarget(existing.id, target)
      : await addNewTarget(userId, liftId, target);
    if (!response.success) {
      console.error(response.error);
      return false;
    }
    set({
      currentTarget: target,
      deletedRecord: null,
      hasRestoreFailed: false,
      notice: "Target saved",
    });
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
    set({ deletedRecord: record, hasRestoreFailed: false, notice: "" });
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
    set({ deletedRecord: null, hasRestoreFailed: false, notice: `${deletedRecord.liftName} restored` });
    await refreshStore(liftId);
  },
  // Clears the message bar and makes any deletion final.
  dismissNotice: () =>
    set({ deletedRecord: null, hasRestoreFailed: false, notice: "" }),
}));
