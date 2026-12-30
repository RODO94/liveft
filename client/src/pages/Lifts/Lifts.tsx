import LastLifts from "./components/LastLifts/LastLifts";
import LiftTracker from "./components/LiftTracker/LiftTracker";
import WeightSlider from "./components/WeightSlider";
import NoLiftRecords from "./components/NoLiftRecords";
import UndoDelete from "./components/UndoDelete";
import AddLiftModal from "../Home/components/AddLiftModal/AddLiftModal";
import { Link, useNavigate } from "@tanstack/react-router";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import { useEffect, useState } from "react";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { theme } from "../../ui/theme";
import { useLiftStore } from "../../store/liftStore";

export default function Lifts() {
  const navigate = useNavigate();
  const [isLogOpen, setIsLogOpen] = useState<boolean>(false);

  const { recordsForOneLift, currentLift, usersLifts, forgetDeletedRecord } =
    useLiftStore();
  const userId = window.sessionStorage.getItem("userId");

  // Undo belongs to this page; leaving it makes the deletion final.
  useEffect(() => forgetDeletedRecord, [forgetDeletedRecord]);

  if (!userId) navigate({ to: "/" });

  const liftName = currentLift?.name ?? recordsForOneLift[0]?.liftName ?? "";
  const hasRecords = recordsForOneLift.length > 0;

  return (
    <main
      style={{
        background:
          "var(--primary--gradient, linear-gradient(180deg, #3454BE 0%, #0C0C0C 100%))",
        minHeight: "100vh",
        minWidth: "100vw",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        display={"flex"}
        flexDirection={"row"}
        justifyContent={"center"}
        alignItems={"center"}
        gap={0.5}
        position={"relative"}
        component={"header"}
        p={2}
      >
        <IconButton
          aria-label='back'
          style={{
            color: theme.palette.background.paper,
            padding: 4,
            position: "absolute",
            left: "1.25rem",
            top: "1.25rem",
          }}
        >
          <Link to='/home' style={{ color: "inherit" }}>
            <ArrowBackIcon />
          </Link>
        </IconButton>
        <Typography variant='h1'>{liftName}</Typography>
      </Box>
      <Box flexGrow={1}>
        {hasRecords ? (
          <>
            <LastLifts lifts={recordsForOneLift} />
            <WeightSlider
              maxWeight={recordsForOneLift.find((lift) => lift.isMax)?.weight}
            />
            <LiftTracker
              liftRecords={recordsForOneLift}
              numberOfLifts={recordsForOneLift.length}
            />
          </>
        ) : (
          <NoLiftRecords liftName={liftName} />
        )}
      </Box>
      <Box position='sticky' bottom={0}>
        <UndoDelete />
        {!hasRecords && currentLift && (
          <Box
            px={3}
            pt={2}
            pb={4}
            bgcolor='#0C0C0C'
            borderTop='1px solid rgba(220, 227, 247, 0.28)'
          >
            <Button
              fullWidth
              onClick={() => setIsLogOpen(true)}
              sx={{
                minHeight: 56,
                borderRadius: 1,
                bgcolor: "#FFFFFF",
                color: "#15224C",
                fontSize: 18,
                fontWeight: 600,
                textTransform: "none",
                "&:hover": { bgcolor: "#DCE3F7" },
              }}
            >
              {`Log ${liftName.toLowerCase()}`}
            </Button>
          </Box>
        )}
      </Box>
      {currentLift && (
        <AddLiftModal
          open={isLogOpen}
          handleClose={setIsLogOpen}
          lifts={usersLifts}
          initialLift={currentLift}
        />
      )}
    </main>
  );
}
