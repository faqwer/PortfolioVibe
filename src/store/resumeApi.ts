import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Resume } from '../types/resume';

export const resumeApi = createApi({
  reducerPath: 'resumeApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  endpoints: (build) => ({
    getResume: build.query<Resume, void>({
      query: () => 'resume',
    }),
  }),
});

export const { useGetResumeQuery } = resumeApi;
