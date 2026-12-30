import { Link } from "@tanstack/react-router";
import styled from "styled-components";
import { tokens } from "../../../ui/tokens";

const Header = styled.header`
  padding: ${tokens.spaceMd} ${tokens.spaceLg} 0;
`;

const BackLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: ${tokens.spaceSm};
  min-height: 44px;
  color: ${tokens.colorTextMuted};
  text-decoration: none;
  font-weight: 500;
  &:hover {
    color: ${tokens.colorTextDefault};
  }
`;

const Title = styled.h1`
  margin: ${tokens.spaceSm} 0 0;
  font-size: 2rem;
  line-height: 1.2;
  font-weight: 600;
`;

export default function LiftHeader({ liftName }: { liftName: string }) {
  return (
    <Header>
      <BackLink to='/home'>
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
      </BackLink>
      <Title>{liftName}</Title>
    </Header>
  );
}
