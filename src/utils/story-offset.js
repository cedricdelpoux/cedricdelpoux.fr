const BREAKPOINTS = {s: 512, m: 1024}

// Reader's eye as a ratio of the screen height; map heights are those of `StoryLayout`
export const getStoryStepOffset = (width) =>
  width >= BREAKPOINTS.m ? 0.5 : (width >= BREAKPOINTS.s ? 40 : 35) / 100 + 0.05
