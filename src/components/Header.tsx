import { Avatar, Box, Link, Stack, Typography } from '@mui/material';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import GitHub from '@mui/icons-material/GitHub';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import type { ReactNode } from 'react';
import type { Basics } from '../types/resume';

/** 사진이 없으면 이름 첫 글자로 자리를 채운다. basics.photo에 경로를 넣으면 사진으로 바뀐다. */
function ProfilePhoto({ name, photo }: { name: string; photo?: string }) {
  return (
    <Avatar
      src={photo}
      alt={photo ? `${name} 프로필 사진` : undefined}
      sx={{
        width: { xs: 72, sm: 112 },
        height: { xs: 72, sm: 112 },
        fontSize: { xs: '1.75rem', sm: '2.5rem' },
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

function ContactItem({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', minWidth: 0, '& svg': { fontSize: 18, flexShrink: 0 } }}>
      {icon}
      <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{children}</Box>
    </Stack>
  );
}

/** URL에서 프로토콜을 뺀 표시용 주소 (https://github.com/faqwer → github.com/faqwer) */
const displayUrl = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');

function Contacts({ basics }: { basics: Basics }) {
  return (
    <Stack spacing={1} sx={{ minWidth: 0, color: 'text.secondary' }}>
      <ContactItem icon={<EmailOutlined />}>
        <Link href={`mailto:${basics.email}`} color="inherit" underline="hover">
          {basics.email}
        </Link>
      </ContactItem>
      {basics.phone && (
        <ContactItem icon={<PhoneOutlined />}>
          <Link href={`tel:${basics.phone.replace(/[^\d+]/g, '')}`} color="inherit" underline="hover">
            {basics.phone}
          </Link>
        </ContactItem>
      )}
      {basics.location && <ContactItem icon={<PlaceOutlined />}>{basics.location}</ContactItem>}
      {basics.links.map((l) => (
        <ContactItem key={l.url} icon={/github\.com/.test(l.url) ? <GitHub /> : <LinkOutlined />}>
          <Link href={l.url} target="_blank" rel="noreferrer" color="inherit" underline="hover">
            {displayUrl(l.url)}
          </Link>
        </ContactItem>
      ))}
    </Stack>
  );
}

function NameTitle({ basics, size }: { basics: Basics; size: { xs: string; sm: string } | string }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="h1" sx={{ fontSize: size }}>
        {basics.name}
      </Typography>
      <Typography variant="h6" color="primary" sx={{ mt: 0.5, fontWeight: 600 }}>
        {basics.title}
      </Typography>
    </Box>
  );
}

/** 자기소개 (문단 사이 줄바꿈 유지) */
export function Summary({ text }: { text: string }) {
  return <Typography sx={{ lineHeight: 1.8, whiteSpace: 'pre-line' }}>{text}</Typography>;
}

/** 넓은 화면 사이드바용: 사진 → 이름·직함 → 연락처를 세로로 */
export function ProfileCard({ basics }: { basics: Basics }) {
  return (
    <Stack component="header" spacing={2} sx={{ pt: 1 }}>
      <ProfilePhoto name={basics.name} photo={basics.photo} />
      <NameTitle basics={basics} size="2rem" />
      <Contacts basics={basics} />
    </Stack>
  );
}

/** 좁은 화면용: 좌 이름·직함 / 우 사진 + 연락처 (모바일은 위아래), 아래에 자기소개 */
export default function Header({ basics }: { basics: Basics }) {
  return (
    <Box component="header" sx={{ pt: { xs: 1, sm: 2 }, pb: { xs: 3, sm: 5 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 3, sm: 4 }}
        sx={{ justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' } }}
      >
        <NameTitle basics={basics} size={{ xs: '2rem', sm: '2.5rem' }} />
        <Stack direction="row" spacing={{ xs: 2, sm: 2.5 }} sx={{ alignItems: 'center', minWidth: 0 }}>
          <ProfilePhoto name={basics.name} photo={basics.photo} />
          <Contacts basics={basics} />
        </Stack>
      </Stack>
      <Box sx={{ mt: { xs: 3, sm: 4 } }}>
        <Summary text={basics.summary} />
      </Box>
    </Box>
  );
}
