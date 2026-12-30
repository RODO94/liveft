import { beforeEach, describe, expect, it, vi } from "vitest";
import { Lift, LiftRecord, UserLiftTarget } from "../types/lifts";

const requests = vi.hoisted(() => ({
  getUserLifts: vi.fn(),
  deleteLiftWithEverything: vi.fn(),
  addNewLiftRecord: vi.fn(),
  deleteLiftRecord: vi.fn(),
}));

vi.mock("../requests/lifts", () => ({
  addNewLiftWithRecord: vi.fn(),
  deleteLiftIfUnused: vi.fn(),
  getUserLifts: requests.getUserLifts,
  deleteLiftWithEverything: requests.deleteLiftWithEverything,
}));
vi.mock("../requests/liftRecords", () => ({
  addNewLiftRecord: requests.addNewLiftRecord,
  deleteLiftRecord: requests.deleteLiftRecord,
  getUserLiftRecords: vi.fn().mockResolvedValue({ success: true, data: [] }),
  updateLiftRecord: vi.fn(),
}));
vi.mock("../requests/liftTargets", () => ({
  addNewTarget: vi.fn(),
  getTargetById: vi.fn(),
  getUserTargets: vi.fn(),
  updateTarget: vi.fn(),
}));

import { useLiftStore } from "./liftStore";

const squat: Lift = { id: "squat-rory", name: "Squat", slug: "squat" };
const bench: Lift = { id: "bench-rory", name: "Bench press", slug: "bench-press" };
const record = (liftId: string): LiftRecord => ({
  id: `record-${liftId}`,
  liftId,
  liftName: liftId,
  liftSlug: liftId,
  weight: 100,
  reps: 5,
  date: "2026-12-01",
  userId: "rory",
  isMax: true,
});
const target: UserLiftTarget = {
  id: "t1",
  liftId: squat.id,
  userId: "rory",
  weight: 150,
  date: "2027-01-01",
  createdAt: "2026-12-01",
};

const signInAs = (userId: string) =>
  vi.stubGlobal("window", { sessionStorage: { getItem: () => userId } });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  signInAs("rory");
  useLiftStore.setState({
    ownLifts: [squat, bench],
    usersLifts: [record(squat.id), record(bench.id)],
    targetsByLiftId: { [squat.id]: target },
    homeNotice: "",
  });
});

describe("loadLogPage (LIV-L3)", () => {
  it("asks for the signed-in person's lifts only", async () => {
    signInAs("salla");
    requests.getUserLifts.mockResolvedValue({ success: true, data: [bench] });
    await useLiftStore.getState().loadLogPage();
    expect(requests.getUserLifts).toHaveBeenCalledWith("salla");
    expect(useLiftStore.getState().ownLifts).toEqual([bench]);
  });
});

describe("deleteOwnLift", () => {
  it("removes the lift everywhere and leaves a notice for the all lifts page", async () => {
    requests.deleteLiftWithEverything.mockResolvedValue({ success: true, data: {} });
    const isDeleted = await useLiftStore.getState().deleteOwnLift(squat);
    const state = useLiftStore.getState();
    expect(isDeleted).toBe(true);
    expect(requests.deleteLiftWithEverything).toHaveBeenCalledWith("rory", squat.id);
    expect(state.ownLifts).toEqual([bench]);
    expect(state.usersLifts.map((r) => r.liftId)).toEqual([bench.id]);
    expect(state.targetsByLiftId).toEqual({});
    expect(state.homeNotice).toBe("Squat deleted");
    expect(state.deletedRecord).toBeNull(); // no Undo (LIV-L7)
  });

  it("changes nothing when the server refuses", async () => {
    requests.deleteLiftWithEverything.mockResolvedValue({
      success: false,
      error: { status: 404 },
    });
    const isDeleted = await useLiftStore.getState().deleteOwnLift(squat);
    const state = useLiftStore.getState();
    expect(isDeleted).toBe(false);
    expect(state.ownLifts).toEqual([squat, bench]);
    expect(state.targetsByLiftId).toEqual({ [squat.id]: target });
    expect(state.homeNotice).toBe("");
  });
});

describe("undoLastLogged (LIV-L5)", () => {
  const logSquat = async () => {
    requests.addNewLiftRecord.mockResolvedValue({
      success: true,
      data: { id: "new-set", message: "ok" },
    });
    await useLiftStore.getState().logRecord(squat.id, { weight: 90, reps: 5 });
  };

  it("offers Undo after logging, and Undo deletes the set just logged", async () => {
    await logSquat();
    expect(useLiftStore.getState().loggedRecord?.id).toBe("new-set");

    requests.deleteLiftRecord.mockResolvedValue({ success: true, data: {} });
    await useLiftStore.getState().undoLastLogged();
    const state = useLiftStore.getState();
    expect(requests.deleteLiftRecord).toHaveBeenCalledWith("new-set");
    expect(state.loggedRecord).toBeNull();
    expect(state.notice).toBe("90 kg for 5 reps removed");
  });

  it("keeps Undo on offer when the delete fails", async () => {
    await logSquat();
    requests.deleteLiftRecord.mockResolvedValue({ success: false, error: { status: 500 } });
    await useLiftStore.getState().undoLastLogged();
    const state = useLiftStore.getState();
    expect(state.loggedRecord?.id).toBe("new-set");
    expect(state.hasUndoLogFailed).toBe(true);
  });

  it("is cleared when the notice closes", async () => {
    await logSquat();
    useLiftStore.getState().dismissNotice();
    expect(useLiftStore.getState().loggedRecord).toBeNull();
  });
});
