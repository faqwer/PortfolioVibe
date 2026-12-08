import type { ReactNode } from 'react';
import { Paper, Stack, Typography } from '@mui/material';

interface Props {
  title: string;
  children: ReactNode;
}

export default function Section({ title, children }: Props) {
  return (
    <Paper component="section" sx={{ p: { xs: 2.5, sm: 3.5 } }}>
      <Typography variant="h2" component="h2" color="primary" sx={{ mb: 2, textTransform: 'uppercase' }}>
        {title}
      </Typography>
      <Stack spacing={3}>{children}</Stack>
    </Paper>
  );
}
