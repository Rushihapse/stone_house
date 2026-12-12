export const puneBounds = { west: 73.60, south: 18.35, east: 74.02, north: 18.77 }
const wakad = { longitude: 73.7624944, latitude: 18.5993361 }
const cityCenter = { longitude: 73.805, latitude: 18.56 }

export const atlasLocations = [
  { name: 'Pune', longitude: 73.8567, latitude: 18.5204, scale: 'city' },
  { name: 'Wakad', ...wakad, scale: 'city' },
  { name: 'Maharashtra', longitude: 76.64, latitude: 20.55, scale: 'india' },
  { name: 'India', longitude: 79.10, latitude: 25.35, scale: 'india' },
  { name: 'Arabian Sea', longitude: 68.20, latitude: 17.20, scale: 'india' },
] as const

export function smoothstep(start: number, end: number, value: number) {
  const x = Math.max(0, Math.min(1, (value - start) / (end - start)))
  return x * x * (3 - 2 * x)
}

export function atlasCamera(travel: number, aspect: number) {
  const zoom = smoothstep(.18, .43, travel)
  const descent = smoothstep(.40, .59, travel)
  const narrow = 1 - smoothstep(.80, 1.42, aspect)
  const span = 1.18 * Math.pow(.23 / 1.18, zoom) * Math.pow(.38, descent)
  return {
    longitude: cityCenter.longitude + (wakad.longitude - cityCenter.longitude) * descent,
    latitude: cityCenter.latitude + (wakad.latitude - cityCenter.latitude) * descent,
    span,
    offsetX: (.27 - .065 * descent) * (1 - narrow),
    offsetY: .055 + .15 * narrow + .035 * descent,
    indiaOpacity: smoothstep(.13, .215, travel) * (1 - smoothstep(.252, .32, travel)),
    cityOpacity: smoothstep(.265, .422, travel) * (1 - smoothstep(.478, .565, travel)),
  }
}
