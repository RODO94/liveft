import styled from "styled-components";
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
import { tokens } from "../../ui/tokens";
import { PrimaryButton } from "./styles";

const Page = styled.main`
  height: 100dvh;
  display: flex;
  flex-direction: column;
  background: ${tokens.colorBgPage};
  color: ${tokens.colorTextDefault};
  font-family: Inter, system-ui, sans-serif;
`;

const Scroller = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
`;

const Sections = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${tokens.space2xl};
  padding: ${tokens.spaceLg};
`;

const Footer = styled.div`
  padding: ${tokens.spaceMd} ${tokens.spaceLg} ${tokens.spaceXl};
  border-top: 1px solid ${tokens.colorBorderSubtle};
  background: ${tokens.colorBgFooter};
`;

const NoRepsText = styled.p`
  margin: 0;
  color: ${tokens.colorTextMuted};
`;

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
    <Page>
      <Scroller>
        <LiftHeader liftName={hasLoadFailed && !liftName ? "Lift" : liftName} />
        {hasLoadFailed ? (
          <LoadFailed liftId={liftId} liftName={liftName} />
        ) : !hasRecords ? (
          <NoLiftRecords liftName={liftName} />
        ) : (
          <Sections>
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
              <NoRepsText>
                None of your sets have reps yet. Log a set with reps to see your
                max by reps.
              </NoRepsText>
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
          </Sections>
        )}
      </Scroller>

      <div>
        <LiftNotice />
        {currentLift && !hasLoadFailed && (
          <Footer>
            <PrimaryButton type='button' onClick={() => setIsLogOpen(true)}>
              {logLabel}
            </PrimaryButton>
          </Footer>
        )}
      </div>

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
    </Page>
  );
}
