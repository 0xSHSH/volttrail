function plot(history) {
  const now=Date.now()
  const points=history.filter(x=>x.time>=now-86400000).reverse()
  if(points.length<2)return '<p>Save two readings within 24 hours to see the trend.</p>'
  const bars=points.map(h=>{
    const height=h.battery
    return `<div title="${stamp(h.time)} · ${height}%" style="height:${Math.max(2,height)}%"></div>`
  }).join('')
  const delta=points[points.length-1].battery-points[0].battery
  return `<p>Last 24 hours · ${delta>0?'+':''}${delta} percentage points</p>
    <div class="bars" aria-hidden="true">${bars}</div>
    <div class="row"><small>Oldest · ${points[0].battery}%</small><small>Latest · ${points[points.length-1].battery}%</small></div>`
}
function modePanel(){
  return `<article><div class="row"><h2>Riding modes</h2><button data-edit="modes">Set ranges</button></div>
  <p>Estimated at ${s.battery}% battery</p><div class="modes">${['eco','ride','sport'].map(k=>
    `<div><small>${k}</small><b>${s[k]?Math.floor(s[k]*s.battery/100)+' km':'—'}</b></div>`).join('')}</div></article>`
}
function parking(){
  const pin=s.pin
  return `<article><h2>Find my scooter</h2><p>${pin?
    'Parked · '+stamp(pin.time)+' · ±'+pin.accuracy+' m':
    'Save your phone’s location when you park. Only you can update the pin.'}</p>
    <div class="row tools"><button data-action="park">${pin?'Replace pin':'Save parking'}</button>
    <button data-action="chargers">Find chargers</button></div>
    ${pin?'<div class="row tools"><button class="primary" data-action="navigate">Open in Maps</button><button data-action="forget">Forget pin</button></div>':''}</article>`
}
function offerPin(lat,lon,accuracy){
  if(confirm('Save this phone location as your parking spot? Accuracy ±'+accuracy+' m.')){
    s.pin={lat,lon,accuracy,time:Date.now()}
    save()
    render()
  }
}
function extras(){
  document.documentElement.dataset.theme=s.theme||'system'
  const main=$('main')
  if(tab===0){
    $('#trip').closest('article').insertAdjacentHTML('afterend',modePanel()+parking())
    main.lastElementChild.querySelector('h2').insertAdjacentHTML('afterend',plot(s.history))
  }
  if(tab===1){
    const rises=sessions(s.history)
    $('#estimate').insertAdjacentHTML('afterend',`<button class="primary" data-action="timer">Set charge timer in Clock</button>`)
    main.insertAdjacentHTML('beforeend',`<article><h2>Battery gains</h2><p>Increases between manual readings. Actual charging times may differ.</p>
      ${rises.map(r=>`<div class="row list"><b>${r.start.battery}% → ${r.end.battery}%</b><small>${stamp(r.end.time)}</small></div>`).join('')||'<p>Save a reading before and after charging.</p>'}</article>`)
  }
  if(tab===2){
    const w=weekly(s.rides,Date.now())
    $('main .grid').insertAdjacentHTML('afterend',`<article><h2>Last 7 days</h2>
      <div class="stat">${w.km.toFixed(1)} km</div><small>${w.count} logged · ${w.average.toFixed(1)} km/h average</small>
      <p>Your average daily distance uses about ${Math.ceil(w.km*100/(7*s.full))}% of a full battery.</p></article>`)
  }
  if(tab===3){
    $('main h1').insertAdjacentHTML('afterend',`<article><h2>Appearance</h2><div class="row tools">${['system','light','dark'].map(t=>`<button aria-pressed="${(s.theme||'system')===t}" data-theme="${t}">${t}</button>`).join('')}</div></article>`)
    main.insertAdjacentHTML('beforeend',modePanel())
  }
}
document.addEventListener('click',event=>{
  const b=event.target.closest('button')
  if(!b)return
  if(b.dataset.theme){s.theme=b.dataset.theme;save();render();return}
  const a=b.dataset.action
  if(!a)return
  if(a==='forget'){
    if(confirm('Remove your saved parking location?')){delete s.pin;save();render()}
    return
  }
  if(!window.Phone)return notify('Open VoltTrail on Android to use this feature.')
  if(a==='park')Phone.park()
  if(a==='navigate' && s.pin)Phone.navigate(s.pin.lat,s.pin.lon)
  if(a==='chargers')Phone.chargers()
  if(a==='timer'){
    const m=estimate(s).minutes
    if(!s.history.length)return notify('Save your current battery level first.')
    if(!m || m>1440)return notify('Choose a target between 1 minute and 24 hours away.')
    if(confirm('Open Clock for a '+m+' minute timer? Check the charger yourself.'))Phone.timer(m)
  }
})
