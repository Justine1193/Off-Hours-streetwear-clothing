import { create } from 'zustand'

/** Non-persisted UI state: which tracklist chapter is on screen. */
export const useUi = create((set) => ({
  activeChapter: null,
  setActiveChapter: (code) => set({ activeChapter: code }),
}))
