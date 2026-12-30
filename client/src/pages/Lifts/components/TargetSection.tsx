import Box from "@mui/material/Box";
import dayjs from "dayjs";
import { UserLiftTarget } from "../../../types/lifts";
import { colours, headingSx, outlineButtonSx } from "../styles";

interface TargetSectionProps {
  liftName: string;
  target: UserLiftTarget | null;
  hasTargetLoadFailed: boolean;
  heaviestWeight: number;
  onChange: () => void;
}

export default function TargetSection({
  liftName,
  target,
  hasTargetLoadFailed,
  heaviestWeight,
  onChange,
}: TargetSectionProps) {
  const name = liftName.toLowerCase();

  // Partial state (STA-06): never show 0 when the target is unknown.
  if (hasTargetLoadFailed) {
    return (
      <Box component='section' aria-labelledby='target'>
        <Box component='h2' id='target' sx={headingSx}>
          Target
        </Box>
        <Box component='p' role='alert' sx={{ m: 0, mt: 1, color: colours.textSecondary }}>
          We could not load your target. Reload the page to try again.
        </Box>
      </Box>
    );
  }

  return (
    <Box component='section' aria-labelledby='target'>
      <Box component='h2' id='target' sx={headingSx}>
        {target ? `Target: ${target.weight} kg` : "No target yet"}
      </Box>
      {target ? (
        <>
          <Box
            aria-hidden='true'
            sx={{
              height: 12,
              mt: 1.5,
              border: `1px solid ${colours.textSecondary}`,
              borderRadius: "6px",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                height: "100%",
                width: `${Math.min(1, heaviestWeight / target.weight) * 100}%`,
                bgcolor: colours.text,
              }}
            />
          </Box>
          <Box component='p' sx={{ m: 0, mt: 1.5 }}>
            {`${
              heaviestWeight >= target.weight
                ? "You have reached your target."
                : `${target.weight - heaviestWeight} kg to go.`
            } Your heaviest ${name} is ${heaviestWeight} kg.`}
          </Box>
          <Box component='p' sx={{ m: 0, mt: 0.5, color: colours.textSecondary }}>
            {`Reach it by ${dayjs(target.date).format("D MMM YYYY")}`}
          </Box>
        </>
      ) : (
        <Box component='p' sx={{ m: 0, mt: 1, color: colours.textSecondary }}>
          {`Set a weight and a date to work towards. Your heaviest ${name} is ${heaviestWeight} kg.`}
        </Box>
      )}
      <Box
        component='button'
        type='button'
        onClick={onChange}
        sx={{ ...outlineButtonSx, mt: 2 }}
      >
        {target ? "Change target" : "Set a target"}
      </Box>
    </Box>
  );
}
