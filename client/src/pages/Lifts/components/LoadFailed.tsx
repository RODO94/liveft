import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { useLiftStore } from "../../../store/liftStore";
import { colours, headingSx, primaryButtonSx } from "../styles";
import { pluraliseLiftName } from "../utils";

// Failed state (STA-01): says what failed, what is safe, and offers a retry.
export default function LoadFailed({
  liftId,
  liftName,
}: {
  liftId: string;
  liftName: string;
}) {
  const loadLiftPage = useLiftStore((state) => state.loadLiftPage);
  const [isRetrying, setIsRetrying] = useState(false);

  const retry = async () => {
    setIsRetrying(true);
    await loadLiftPage(liftId);
    setIsRetrying(false);
  };

  const things = liftName ? pluraliseLiftName(liftName) : "lifts";

  return (
    <Box component='section' role='alert' px={3} py={4}>
      <Typography component='h2' sx={headingSx}>
        {`We could not load your ${things}`}
      </Typography>
      <Typography mt={1} mb={3} color={colours.textSecondary}>
        Nothing has been deleted. Check your connection, then try again.
      </Typography>
      <Box
        component='button'
        onClick={retry}
        disabled={isRetrying}
        sx={{ ...primaryButtonSx, width: "auto", px: 3 }}
      >
        {isRetrying ? "Trying again…" : "Try again"}
      </Box>
    </Box>
  );
}
