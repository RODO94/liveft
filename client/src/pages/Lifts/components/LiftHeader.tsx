import Box from "@mui/material/Box";
import { Link } from "@tanstack/react-router";
import { colours } from "../styles";

export default function LiftHeader({ liftName }: { liftName: string }) {
  return (
    <Box component='header' px={3} pt={2}>
      <Link
        to='/home'
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          minHeight: 44,
          color: colours.textSecondary,
          textDecoration: "none",
          fontWeight: 500,
        }}
      >
        <svg
          aria-hidden='true'
          width='20'
          height='20'
          viewBox='0 0 20 20'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <path d='M12 4l-6 6 6 6' />
        </svg>
        All lifts
      </Link>
      <Box
        component='h1'
        sx={{ m: 0, mt: 1, fontSize: 32, lineHeight: 1.2, fontWeight: 600 }}
      >
        {liftName}
      </Box>
    </Box>
  );
}
