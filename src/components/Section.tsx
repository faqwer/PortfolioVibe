import type { ReactNode } from 'react';
import { Paper, Stack, Typography } from '@mui/material';
import { useDense } from './density';

interface Props {
  title: string;
  children: ReactNode;
}

export default function Section({ title, children }: Props) {
  const dense = useDense();
  return (
    <Paper component="section" sx={{ p: dense ? 2.5 : { xs: 2.5, sm: 3.5 } }}>
      <Typography variant="h2" component="h2" color="primary" sx={{ mb: dense ? 1.5 : 2, textTransform: 'uppercase' }}>
        {title}
      </Typography>
      <Stack spacing={dense ? 2 : 3}>{children}</Stack>
    </Paper>
  );
}
