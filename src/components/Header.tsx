import { Box, IconButton, Link, Stack, Tooltip, Typography } from '@mui/material';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import type { Basics } from '../types/resume';
import { useAppDispatch, useAppSelector } from '../store';
import { toggleColorMode } from '../store/uiSlice';

export default function Header({ basics }: { basics: Basics }) {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((s) => s.ui.colorMode);

  return (
    <Box component="header" sx={{ position: 'relative', py: { xs: 3, sm: 5 } }}>
      <Tooltip title={mode === 'light' ? '다크 모드' : '라이트 모드'}>
        <IconButton
          onClick={() => dispatch(toggleColorMode())}
          aria-label="테마 전환"
          sx={{ position: 'absolute', top: { xs: 16, sm: 32 }, right: 0 }}
        >
          {mode === 'light' ? <DarkModeOutlined /> : <LightModeOutlined />}
        </IconButton>
      </Tooltip>

      <Typography variant="h1">{basics.name}</Typography>
      <Typography variant="h6" color="text.secondary" sx={{ mt: 0.5, fontWeight: 500 }}>
        {basics.title}
      </Typography>

      <Stack
        direction="row"
        useFlexGap
        sx={{ flexWrap: 'wrap', gap: 2.5, mt: 2, color: 'text.secondary', '& svg': { fontSize: 18 } }}
      >
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
          <EmailOutlined />
          <Link href={`mailto:${basics.email}`} color="inherit" underline="hover">
            {basics.email}
          </Link>
        </Stack>
        {basics.phone && (
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <PhoneOutlined />
            <span>{basics.phone}</span>
          </Stack>
        )}
        {basics.location && (
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <PlaceOutlined />
            <span>{basics.location}</span>
          </Stack>
        )}
        {basics.links.map((l) => (
          <Link key={l.url} href={l.url} target="_blank" rel="noreferrer" underline="hover">
            {l.label}
          </Link>
        ))}
      </Stack>

      <Typography sx={{ mt: 3, maxWidth: 720, lineHeight: 1.8, whiteSpace: 'pre-line' }}>
        {basics.summary}
      </Typography>
    </Box>
  );
}
