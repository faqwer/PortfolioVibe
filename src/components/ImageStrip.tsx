import { Box, Link, Typography } from '@mui/material';

interface Props {
  images: string[];
  name: string;
  /** 화면 저작권자(고객사). 있으면 스트립 아래에 출처를 표시한다 */
  credit?: string;
}

/** 프로젝트 스크린샷을 한 줄 가로 스크롤로 보여 준다. 누르면 원본을 새 탭에서 연다. */
export default function ImageStrip({ images, name, credit }: Props) {
  if (images.length === 0) return null;

  return (
    <Box>
      <Box
        role="region"
        aria-label={`${name} 스크린샷 (가로로 스크롤)`}
        tabIndex={0}
        sx={{
          display: 'flex',
          gap: 1,
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          overscrollBehaviorX: 'contain',
          pb: 1,
          // 부모 패딩까지 꽉 차게 스크롤되도록
          mx: { xs: -2, sm: -3 },
          px: { xs: 2, sm: 3 },
          scrollPaddingInline: { xs: 16, sm: 24 },
          '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
        }}
      >
        {images.map((src, i) => (
          <Link
            key={src}
            href={src}
            target="_blank"
            rel="noreferrer"
            sx={{ flex: '0 0 auto', scrollSnapAlign: 'start', borderRadius: 1, overflow: 'hidden', border: 1, borderColor: 'divider' }}
          >
            <Box
              component="img"
              src={src}
              alt={`${name} 스크린샷 ${i + 1}`}
              loading="lazy"
              sx={{ display: 'block', height: { xs: 160, sm: 200 }, width: 'auto', maxWidth: '80vw', objectFit: 'cover' }}
            />
          </Link>
        ))}
      </Box>
      {credit && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
          화면 © {credit}
        </Typography>
      )}
    </Box>
  );
}
