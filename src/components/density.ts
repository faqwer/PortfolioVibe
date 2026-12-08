import { createContext, useContext } from 'react';

/** 좁은 사이드바 안인지. true면 섹션 여백을 줄이고 라벨·내용을 위아래로 쌓는다 */
export const DenseContext = createContext(false);

export const useDense = () => useContext(DenseContext);
