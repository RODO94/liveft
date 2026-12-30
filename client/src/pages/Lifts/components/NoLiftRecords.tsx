import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { pluraliseLiftName } from "../utils";

// Empty, first use (STA-01): says what will appear, the action sits in the footer.
export default function NoLiftRecords({ liftName }: { liftName: string }) {
  const pluralName = pluraliseLiftName(liftName);
  const singularName = liftName.toLowerCase();

  return (
    <Box component='section' px={3} py={4}>
      <Typography variant='h2' component='h2' fontWeight={600} m={0}>
        {`No ${pluralName} yet`}
      </Typography>
      <Typography mt={1} color='#DCE3F7'>
        {`Log your first ${singularName} to see your heaviest lift and your progress here.`}
      </Typography>
    </Box>
  );
}
