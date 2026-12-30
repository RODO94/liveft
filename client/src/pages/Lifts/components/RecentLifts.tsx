import dayjs from "dayjs";
import { useState } from "react";
import styled from "styled-components";
import { LiftRecord } from "../../../types/lifts";
import { tokens } from "../../../ui/tokens";
import { formatReps, isRepMax, RepMax } from "../liftMaths";
import { Heading, OutlineButton } from "../styles";
import { pluraliseLiftName } from "../utils";
import RecordDrawer from "./RecordDrawer";

const FEWER_COUNT = 5;

const List = styled.ul`
  list-style: none;
  margin: ${tokens.spaceSm} 0 0;
  padding: 0;
`;

const Item = styled.li`
  border-bottom: 1px solid ${tokens.colorBorderSubtle};
`;

const RowButton = styled.button`
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 56px;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${tokens.colorTextDefault};
  font: inherit;
  text-align: left;
  cursor: pointer;
  font-variant-numeric: tabular-nums;
`;

const DateCell = styled.span`
  flex: 1;
  color: ${tokens.colorTextMuted};
`;

const WeightCell = styled.span`
  width: 72px;
  text-align: right;
  font-weight: 600;
`;

const MaxCell = styled.span`
  width: 48px;
  text-align: right;
  font-size: 0.875rem;
  color: ${tokens.colorTextAccent};
`;

const RepsCell = styled.span`
  width: 64px;
  text-align: right;
`;

const Chevron = styled.svg`
  margin-left: 12px;
  flex-shrink: 0;
`;

const ShowMoreButton = styled(OutlineButton)`
  margin-top: ${tokens.spaceMd};
`;

interface RecentLiftsProps {
  liftName: string;
  records: LiftRecord[]; // newest first
  repMaxes: RepMax[];
}

export default function RecentLifts({
  liftName,
  records,
  repMaxes,
}: RecentLiftsProps) {
  const [isShowingAll, setIsShowingAll] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editedRecord, setEditedRecord] = useState<LiftRecord | null>(null);

  const shown = isShowingAll ? records : records.slice(0, FEWER_COUNT);
  const things = pluraliseLiftName(liftName);

  return (
    <section aria-labelledby='recent'>
      <Heading id='recent'>{`Recent ${things}`}</Heading>
      <List>
        {shown.map((record) => {
          const isMax = isRepMax(record, repMaxes);
          const date = dayjs(record.date).format("D MMM YYYY");
          const reps = record.reps ? formatReps(record.reps) : "No reps";
          return (
            <Item key={record.id}>
              <RowButton
                type='button'
                aria-label={`Edit ${date}, ${record.weight} kg${record.reps ? `, ${reps}` : ""}${isMax ? ", max" : ""}`}
                onClick={() => {
                  setEditedRecord(record);
                  setIsDrawerOpen(true);
                }}
              >
                <DateCell>{date}</DateCell>
                <WeightCell>{`${record.weight} kg`}</WeightCell>
                <MaxCell>{isMax ? "Max" : ""}</MaxCell>
                <RepsCell>{reps}</RepsCell>
                <Chevron
                  aria-hidden='true'
                  width='20'
                  height='20'
                  viewBox='0 0 20 20'
                  fill='none'
                  stroke={tokens.colorTextMuted}
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                >
                  <path d='M8 5l5 5-5 5' />
                </Chevron>
              </RowButton>
            </Item>
          );
        })}
      </List>
      {records.length > FEWER_COUNT && (
        <ShowMoreButton
          type='button'
          onClick={() => setIsShowingAll((current) => !current)}
        >
          {isShowingAll ? "Show fewer" : `Show all ${records.length} ${things}`}
        </ShowMoreButton>
      )}
      <RecordDrawer
        record={editedRecord}
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onExited={() => setEditedRecord(null)}
      />
    </section>
  );
}
