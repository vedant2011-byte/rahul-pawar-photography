import { createContext, useContext } from 'react';

export type OpeningStage = 'loading' | 'intro' | 'done';

type OpeningState = {
  stage: OpeningStage;
  replay: () => void;
};

export const OpeningContext = createContext<OpeningState>({ stage: 'done', replay: () => {} });

export const useOpening = () => useContext(OpeningContext);

export const INTRO_SEEN_KEY = 'fotowala_intro_seen';
