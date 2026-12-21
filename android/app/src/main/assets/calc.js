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

function sessions(history) {
  const results = []
  let active = null
  for (const end of history.slice().reverse()) {
    if (active && end.battery > active.end.battery) {
      if (active.start === active.end) results.unshift(active)
      active.end = end
    } else if (!active || end.battery < active.end.battery) {
      active = {start:end,end}
    }
  }
  return results
}
function weekly(rides, now) {
  const week = rides.filter(r => now-r.time < 7*86400000 && now >= r.time)
  const km = week.reduce((v,r)=>v+r.distance,0)
  const minutes = week.reduce((v,r)=>v+r.duration,0)
  return {km, average:minutes ? km*60/minutes : 0, count:week.length}
}
if(typeof module !== 'undefined') Object.assign(module.exports,{sessions,weekly})
