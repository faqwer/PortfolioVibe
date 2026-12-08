import { Avatar, Box, IconButton, Link, Stack, Tooltip, Typography } from '@mui/material';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import type { Basics } from '../types/resume';
import { useAppDispatch, useAppSelector } from '../store';
import { toggleColorMode } from '../store/uiSlice';

/** 사진이 없으면 이름 첫 글자로 자리를 채운다. basics.photo에 경로를 넣으면 사진으로 바뀐다. */
function ProfilePhoto({ name, photo }: { name: string; photo?: string }) {
  return (
    <Avatar
      src={photo}
      alt={photo ? `${name} 프로필 사진` : undefined}
      sx={{
        width: { xs: 96, sm: 128 },
        height: { xs: 96, sm: 128 },
        fontSize: { xs: '2.25rem', sm: '3rem' },
        fontWeight: 700,
        bgcolor: 'action.hover',
        color: 'text.secondary',
        border: 1,
        borderColor: 'divider',
        flexShrink: 0,
      }}
    >
      {name.charAt(0)}
    </Avatar>
  );
}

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

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 2, sm: 4 }}
        sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, pr: 6 }}
      >
        <ProfilePhoto name={basics.name} photo={basics.photo} />

        <Box>
          <Typography variant="h1">{basics.name}</Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mt: 0.5, fontWeight: 500 }}>
            {basics.title}
          </Typography>

          <Stack
            direction="row"
            useFlexGap
            sx={{ flexWrap: 'wrap', columnGap: 2.5, rowGap: 1, mt: 2, color: 'text.secondary', '& svg': { fontSize: 18 } }}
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
                <Link href={`tel:${basics.phone.replace(/[^\d+]/g, '')}`} color="inherit" underline="hover">
                  {basics.phone}
                </Link>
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
        </Box>
      </Stack>

      <Typography sx={{ mt: 4, maxWidth: 720, lineHeight: 1.8, whiteSpace: 'pre-line' }}>
        {basics.summary}
      </Typography>
    </Box>
  );
}
