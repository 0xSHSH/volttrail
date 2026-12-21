function estimate(s) {
  const delta = Math.max(0, s.target - s.battery)
  const energy = s.capacity * delta / 100
  return {
    range: Math.floor(s.full * s.battery / 100),
    usable: Math.floor(s.full * Math.max(0, s.battery - s.reserve) / 100),
    minutes: Math.ceil(60 * energy / s.power - 1e-9) || 0,
    cost: energy * s.rate
  }
}
if(typeof module !== 'undefined') module.exports = estimate
