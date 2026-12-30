import { css } from '@emotion/react';
import { useTheme } from '@mui/material';

export const useStyles = () => {
  const theme = useTheme();
  return {
    root: css`
      display: flex;
      padding: 0;
      ${theme.breakpoints.down('lg')} {
        flex-direction: column;
      }
    `,
    leftSection: css`
      display: flex;
      flex-direction: column;
      flex: 3;
      padding: ${theme.spacing(6)};
    `,
    topRow: css`
      display: flex;
      justify-content: space-between;
      margin-bottom: ${theme.spacing(6)};
      align-items: center;

      ${theme.breakpoints.down('sm')} {
        flex-direction: column;
        align-items: flex-start;
        gap: ${theme.spacing(3)};
      }
    `,
    topRowLeftColumn: css`
      display: flex;
      align-items: center;
    `,
    rightSection: css`
      display: flex;
      flex: 1;
      flex-direction: column;
      margin-left: ${theme.spacing(6)};
      padding: ${theme.spacing(6)};
      border-left: ${theme.spacing(0.25)} solid ${theme.palette.secondary.light};

      ${theme.breakpoints.down('lg')} {
        border-top: ${theme.spacing(0.25)} solid ${theme.palette.secondary.light};
        border-left: none;
        margin-left: 0;
      }
    `,
    chipSpace: css`
      margin-right: ${theme.spacing(2)};
    `,
    title: css`
      margin-bottom: ${theme.spacing(2)};
    `,
    countdown: css`
      margin-left: ${theme.spacing(3)};
      padding-left: ${theme.spacing(3)};
      border-left: ${theme.spacing(0.25)} solid ${theme.palette.secondary.light};

      ${theme.breakpoints.down('sm')} {
        display: inline-block;
        margin-left: 0;
        padding-left: 0;
        border-left: 0;
      }
    `,
    rightTitle: css`
      margin-bottom: ${theme.spacing(6)};
    `,
    updateProposalButton: css`
      min-width: ${theme.spacing(58)};
      margin-top: ${theme.spacing(8)};
      ${theme.breakpoints.down('sm')} {
        width: 100%;
      }
    `,
  };
};
