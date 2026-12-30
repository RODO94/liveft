import Box from "@mui/material/Box";
import dayjs from "dayjs";
import { useState } from "react";
import { LiftRecord } from "../../../types/lifts";
import { formatReps, isRepMax, RepMax } from "../liftMaths";
import { pluraliseLiftName } from "../utils";
import { colours, headingSx, outlineButtonSx } from "../styles";
import RecordDrawer from "./RecordDrawer";

const FEWER_COUNT = 5;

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
    <Box component='section' aria-labelledby='recent'>
      <Box component='h2' id='recent' sx={headingSx}>
        {`Recent ${things}`}
      </Box>
      <Box component='ul' sx={{ listStyle: "none", m: 0, mt: 1, p: 0 }}>
        {shown.map((record) => {
          const isMax = isRepMax(record, repMaxes);
          const date = dayjs(record.date).format("D MMM YYYY");
          const reps = record.reps ? formatReps(record.reps) : "No reps";
          return (
            <Box
              component='li'
              key={record.id}
              sx={{ borderBottom: `1px solid ${colours.divider}` }}
            >
              <Box
                component='button'
                type='button'
                aria-label={`Edit ${date}, ${record.weight} kg${record.reps ? `, ${reps}` : ""}${isMax ? ", max" : ""}`}
                onClick={() => {
                  setEditedRecord(record);
                  setIsDrawerOpen(true);
                }}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  width: "100%",
                  minHeight: 56,
                  p: 0,
                  border: 0,
                  bgcolor: "transparent",
                  color: colours.text,
                  font: "inherit",
                  textAlign: "left",
                  cursor: "pointer",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <span style={{ flex: 1, color: colours.textSecondary }}>{date}</span>
                <span style={{ width: 72, textAlign: "right", fontWeight: 600 }}>
                  {`${record.weight} kg`}
                </span>
                <span
                  style={{
                    width: 48,
                    textAlign: "right",
                    fontSize: 14,
                    color: colours.highlight,
                  }}
                >
                  {isMax ? "Max" : ""}
                </span>
                <span style={{ width: 64, textAlign: "right" }}>{reps}</span>
                <svg
                  aria-hidden='true'
                  width='20'
                  height='20'
                  viewBox='0 0 20 20'
                  fill='none'
                  stroke={colours.textSecondary}
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  style={{ marginLeft: 12 }}
                >
                  <path d='M8 5l5 5-5 5' />
                </svg>
              </Box>
            </Box>
          );
        })}
      </Box>
      {records.length > FEWER_COUNT && (
        <Box
          component='button'
          type='button'
          onClick={() => setIsShowingAll((current) => !current)}
          sx={{ ...outlineButtonSx, mt: 2 }}
        >
          {isShowingAll ? "Show fewer" : `Show all ${records.length} ${things}`}
        </Box>
      )}
      <RecordDrawer
        record={editedRecord}
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onExited={() => setEditedRecord(null)}
      />
    </Box>
  );
}
