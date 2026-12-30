import Box from "@mui/material/Box";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useLiftStore } from "../../store/liftStore";
import AddLiftModal from "../Home/components/AddLiftModal/AddLiftModal";
import LiftHeader from "./components/LiftHeader";
import LiftNotice from "./components/LiftNotice";
import LoadFailed from "./components/LoadFailed";
import MaxByReps from "./components/MaxByReps";
import NoLiftRecords from "./components/NoLiftRecords";
import ProgressChart from "./components/ProgressChart";
import RecentLifts from "./components/RecentLifts";
import TargetDrawer from "./components/TargetDrawer";
import TargetSection from "./components/TargetSection";
import WeightToLift from "./components/WeightToLift";
import {
  findMonthlyBests,
  findRepMaxes,
  formatReps,
  newestFirst,
} from "./liftMaths";
import { colours, primaryButtonSx } from "./styles";

export default function Lifts() {
  const navigate = useNavigate();
  const { liftId } = useParams({ from: "/lift/$liftId" });
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isTargetOpen, setIsTargetOpen] = useState(false);
  const [pickedReps, setPickedReps] = useState<number | null>(null);

  const {
    recordsForOneLift,
    currentLift,
    usersLifts,
    currentTarget,
    hasTargetLoadFailed,
    hasLoadFailed,
    dismissNotice,
  } = useLiftStore();
  const userId = window.sessionStorage.getItem("userId");

  // Undo belongs to this page; leaving it makes the deletion final.
  useEffect(() => dismissNotice, [dismissNotice]);
  useEffect(() => {
    if (!userId) navigate({ to: "/" });
  }, [userId, navigate]);

  const records = useMemo(
    () => newestFirst(recordsForOneLift),
    [recordsForOneLift]
  );
  const repMaxes = useMemo(() => findRepMaxes(records), [records]);

  const liftName = currentLift?.name ?? records[0]?.liftName ?? "";
  const hasRecords = records.length > 0;
  const heaviestWeight = Math.max(0, ...records.map((record) => record.weight));

  // Start on the reps of the latest set, or the lowest reps with a max.
  const latestReps = records[0]?.reps;
  const selectedMax =
    repMaxes.find((repMax) => repMax.reps === pickedReps) ??
    repMaxes.find((repMax) => repMax.reps === latestReps) ??
    repMaxes[0];

  const logLabel = (() => {
    if (!selectedMax) return `Log ${liftName.toLowerCase()}`;
    return `Log ${formatReps(selectedMax.reps)}`;
  })();

  return (
    <Box
      component='main'
      sx={{
        height: "100dvh",
        display: "flex",
        flexDirection: "column",
        background: colours.gradient,
        color: colours.text,
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        <LiftHeader liftName={hasLoadFailed && !liftName ? "Lift" : liftName} />
        {hasLoadFailed ? (
          <LoadFailed liftId={liftId} liftName={liftName} />
        ) : !hasRecords ? (
          <NoLiftRecords liftName={liftName} />
        ) : (
          <Box
            display='flex'
            flexDirection='column'
            gap={5}
            px={3}
            pt={3}
            pb={3}
          >
            {selectedMax ? (
              <>
                <MaxByReps
                  repMaxes={repMaxes}
                  selectedReps={selectedMax.reps}
                  onSelect={setPickedReps}
                />
                <WeightToLift
                  reps={selectedMax.reps}
                  maxWeight={selectedMax.record.weight}
                />
                <ProgressChart
                  reps={selectedMax.reps}
                  liftName={liftName}
                  monthlyBests={findMonthlyBests(records, selectedMax.reps)}
                />
              </>
            ) : (
              // LIV-M4: older sets without reps are kept but do not count towards a max.
              <Box component='p' sx={{ m: 0, color: colours.textSecondary }}>
                None of your sets have reps yet. Log a set with reps to see your
                max by reps.
              </Box>
            )}
            <TargetSection
              liftName={liftName}
              target={currentTarget}
              hasTargetLoadFailed={hasTargetLoadFailed}
              heaviestWeight={heaviestWeight}
              onChange={() => setIsTargetOpen(true)}
            />
            <RecentLifts
              liftName={liftName}
              records={records}
              repMaxes={repMaxes}
            />
          </Box>
        )}
      </Box>

      <Box>
        <LiftNotice />
        {currentLift && !hasLoadFailed && (
          <Box
            px={3}
            pt={2}
            pb={4}
            bgcolor={colours.black}
            borderTop={`1px solid ${colours.divider}`}
          >
            <Box
              component='button'
              type='button'
              onClick={() => setIsLogOpen(true)}
              sx={{ ...primaryButtonSx, fontVariantNumeric: "tabular-nums" }}
            >
              {logLabel}
            </Box>
          </Box>
        )}
      </Box>

      {currentLift && (
        <>
          <AddLiftModal
            open={isLogOpen}
            handleClose={setIsLogOpen}
            lifts={usersLifts}
            initialLift={currentLift}
          />
          <TargetDrawer
            liftId={currentLift.id}
            liftName={liftName}
            target={currentTarget}
            open={isTargetOpen}
            onClose={() => setIsTargetOpen(false)}
          />
        </>
      )}
    </Box>
  );
}

