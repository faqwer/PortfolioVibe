import { Box, IconButton, Stack, Tab, Tabs, Tooltip } from '@mui/material';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import { useAppDispatch, useAppSelector } from '../store';
import { setView, toggleColorMode, type View } from '../store/uiSlice';

/** 상단 고정 바: 탭(이력서 / 제작 과정) + 테마 전환 */
export default function TopBar() {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((s) => s.ui.colorMode);
  const view = useAppSelector((s) => s.ui.view);

  return (
    <Box
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: (t) => t.zIndex.appBar,
        bgcolor: 'background.default',
        borderBottom: 1,
        borderColor: 'divider',
        mb: { xs: 2, sm: 3 },
      }}
    >
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Tabs
          value={view}
          onChange={(_, v: View) => dispatch(setView(v))}
          aria-label="화면 선택"
          sx={{ minHeight: 48, '& .MuiTab-root': { minHeight: 48, px: { xs: 1.5, sm: 2 }, fontWeight: 600 } }}
        >
          <Tab value="resume" label="이력서" />
          <Tab value="build" label="제작 과정" />
        </Tabs>
        <Tooltip title={mode === 'light' ? '다크 모드' : '라이트 모드'}>
          <IconButton onClick={() => dispatch(toggleColorMode())} aria-label="테마 전환">
            {mode === 'light' ? <DarkModeOutlined /> : <LightModeOutlined />}
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
}
