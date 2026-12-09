// Tiny mutable bag read inside the WebGL render loop (no React re-renders).
// px/py: pointer in -1..1. heroP: hero scroll progress 0..1.
export const motionState = { px: 0, py: 0, heroP: 0 }
