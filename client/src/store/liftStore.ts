import { create } from "zustand";
import { Lift, LiftRecord } from "../types/lifts";
import {
  addNewLiftRecord,
  deleteLiftRecord,
  getUserLiftRecords,
} from "../requests/liftRecords";
import { getAllLifts } from "../requests/lifts";

interface LiftState {
  usersLifts: LiftRecord[];
  recordsForOneLift: LiftRecord[];
  // The lift shown on a lift page. Kept apart from its records so the page
  // still knows the lift's name after its last record is deleted.
  currentLift: Lift | null;
  // The last record deleted, kept so it can be restored with Undo (LIV-L5).
  deletedRecord: LiftRecord | null;
  hasRestoreFailed: boolean;
  fetchUsersLifts: () => Promise<void>;
  fetchRecordsForOneLift: (liftId: string) => Promise<void>;
  fetchCurrentLift: (liftId: string) => Promise<void>;
  refreshStore: (liftId: string) => Promise<void>;
  deleteRecord: (record: LiftRecord) => Promise<boolean>;
  restoreDeletedRecord: () => Promise<void>;
  forgetDeletedRecord: () => void;
}

export const useLiftStore = create<LiftState>()((set, get) => ({
  usersLifts: [],
  recordsForOneLift: [],
  currentLift: null,
  deletedRecord: null,
  hasRestoreFailed: false,

  fetchUsersLifts: async () => {
    try {
      const userId = window.sessionStorage.getItem("userId");
      if (userId) {
        const response = await getUserLiftRecords(userId);
        if (response.success) {
          set({ usersLifts: response.data });
        }
      }
    } catch (error) {
      console.error("Error fetching lifts:", error);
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
      return;
    }
    set({ currentLift: response.data.find((lift) => lift.id === liftId) ?? null });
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
    set({ deletedRecord: record, hasRestoreFailed: false });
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
    set({ deletedRecord: null, hasRestoreFailed: false });
    await refreshStore(liftId);
  },
  forgetDeletedRecord: () => set({ deletedRecord: null, hasRestoreFailed: false }),
}));
