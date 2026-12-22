import { create } from 'zustand';

/** Guided tour state — not persisted: a reload ends the tour. */
interface TourState {
  step: number;
  start: () => void;
  go: (step: number) => void;
  stop: () => void;
}

export const useTour = create<TourState>()((set) => ({
  step: -1,
  start: () => set({ step: 0 }),
  go: (step) => set({ step }),
  stop: () => set({ step: -1 }),
}));
