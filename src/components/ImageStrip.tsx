import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Link, Typography } from '@mui/material';

/** 양 끝 페이드 폭(px) */
const FADE = 40;

interface Props {
  images: string[];
  name: string;
  /** 화면 저작권자(고객사). 있으면 스트립 아래에 출처를 표시한다 */
  credit?: string;
}

/** 프로젝트 스크린샷을 한 줄 가로 스크롤로 보여 준다. 누르면 원본을 새 탭에서 연다. */
export default function ImageStrip({ images, name, credit }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // 그쪽으로 더 스크롤할 내용이 있을 때만 해당 끝을 흐리게 한다
  const [fade, setFade] = useState({ left: false, right: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const left = el.scrollLeft > 1;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setFade((f) => (f.left === left && f.right === right ? f : { left, right }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update, images]);

  if (images.length === 0) return null;

  const l = fade.left ? FADE : 0;
  const r = fade.right ? FADE : 0;
  const mask = `linear-gradient(to right, transparent, #000 ${l}px, #000 calc(100% - ${r}px), transparent)`;

  return (
    <Box>
      <Box
        ref={ref}
        onScroll={update}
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
          // 본문보다 조금 넓게 쓰되, 패널 테두리와는 여백(xs 8px, sm 12px)을 남긴다
          mx: { xs: -1, sm: -1.5 },
          px: { xs: 1, sm: 1.5 },
          scrollPaddingInline: { xs: 8, sm: 12 },
          '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
          // 양 끝 투명 그라데이션 (마스크는 알파만 쓰므로 색은 의미 없음)
          maskImage: mask,
          WebkitMaskImage: mask,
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
            // 지연 로딩된 이미지가 폭을 바꾸면 페이드 여부를 다시 계산
            onLoad={update}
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
