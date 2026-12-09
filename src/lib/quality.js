// Adaptive quality tiers. Phones, tablets and low-core / low-memory devices
// get fewer vertices, a lower pixel-ratio ceiling and smaller textures.
export function getQuality() {
  const nav = navigator
  const small = window.matchMedia('(max-width: 900px)').matches
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const cores = nav.hardwareConcurrency || 4
  const mem = nav.deviceMemory || 4
  const low = small || coarse || cores <= 4 || mem <= 4
  return {
    tier: low ? 'low' : 'high',
    dpr: low ? [1, 1.5] : [1, 2],
    detail: low ? 14 : 36, // icosahedron subdivisions
    texSize: low ? 1024 : 1600,
  }
}
