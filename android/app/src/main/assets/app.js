'use strict'
const $ = selector => document.querySelector(selector)
const screens = ['Overview','Charge','Rides','Scooter']
const icons = ['M3 10L12 3L21 10V21H15V14H9V21H3Z','M14 2L4 14H11L10 22L20 9H13Z','M6 18H17A4 4 0 0 0 17 10H7A3 3 0 0 1 7 4H17 M14 1L18 4L14 7 M6 18A2 2 0 1 1 2 18A2 2 0 1 1 6 18','M3 6H21M3 12H21M3 18H21M8 4V8M15 10V14M10 16V20']
const fields = {
 eco:["Eco at full charge (km)",1,1000,1], ride:["Ride at full charge (km)",1,1000,1], sport:["Sport at full charge (km)",1,1000,1],
 battery:['Battery level (%)',0,100,1], full:['Range at full charge (km)',1,1000,1],
 reserve:['Battery reserve (%)',0,99,1], capacity:['Usable capacity (kWh)',0.1,100,0.1],
 power:['Charging power (kW)',0.01,50,0.01], rate:['Electricity price (₹/kWh)',0,1000,0.01],
 distance:['Distance (km)',0.1,1000,0.1], duration:['Ride time (minutes)',1,1440,1]
}
let s = {battery:76,full:110,reserve:15,capacity:3.7,power:0.7,rate:8,target:90,rides:[],history:[]}
let tab=0, timer
try { s = JSON.parse(localStorage.getItem('volttrail.v1')) || s } catch { notify('Local storage unavailable') }
function notify(text){
  clearTimeout(timer)
  $('[role=status]').textContent=text
  timer=setTimeout(()=>$('[role=status]').textContent='',3000)
}
function save(){
  try {
    localStorage.setItem('volttrail.v1',JSON.stringify(s))
    if(s.history.length && window.Meter) window.Meter.update(s.battery,estimate(s).range)
  } catch { notify('Could not save locally. Check storage.') }
}
function stamp(time){
  return new Date(time).toLocaleString('en-IN',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
}
function stat(label,value,detail=''){
  return `<article><small>${label}</small><div class="stat">${value}</div><small>${detail}</small></article>`
}
function charge(){
  const e=estimate(s)
  return `<div class="grid">${stat('Time to target',Math.floor(e.minutes/60)+'h '+e.minutes%60+'m',s.power+' kW charger')}${stat('Energy cost','₹'+e.cost.toFixed(2),'₹'+s.rate+' per kWh')}</div>`
}
function render(){
  const e=estimate(s)
  const recorded=s.history.length>0
  const info=recorded?'Manual · '+stamp(s.history[0].time):'Sample reading · enter your battery'
  const total=s.rides.reduce((n,r)=>n+r.distance,0)
  const duration=s.rides.reduce((n,r)=>n+r.duration,0)
  $('nav').innerHTML=screens.map((name,i)=>`<button data-tab="${i}" class="${tab===i?'active':''}" aria-current="${tab===i?'page':'false'}"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round"><path d="${icons[i]}"/></svg>${name}</button>`).join('')
  const hero=`<article class="hero"><div class="tag">EST. RANGE</div><div class="big">${e.range}<span> km</span></div><small>${s.battery}% battery</small><div><button data-edit="battery">Update level</button></div></article>`
  const recent=s.history.map(h=>`<div class="list row"><small>${stamp(h.time)}</small><b>${h.battery}%</b></div>`).join('')
  $('main').innerHTML=[
    hero+`<div class="grid"><article><small>Ride budget</small><div class="stat">${e.usable} km</div><div class="track"><div style="width:${Math.max(0,s.battery-s.reserve)}%"></div></div><small>${s.reserve}% reserve</small></article>
    <article><small>Charge target</small><div class="stat">${s.target}%</div><div class="track"><div class="purple" style="width:${s.target}%"></div></div><small>${e.minutes?e.minutes+' min to go':'Target reached'}</small></article></div>
    <article><div class="row"><h2>Ride planner</h2><small>With reserve</small></div><label>Trip distance (km)<input id="trip" type="number" step="0.1" min="0" inputmode="decimal" placeholder="Enter a distance"></label><p id="answer" aria-live="polite">Check how much range will remain after your ride.</p></article>
    <article><h2>Battery history</h2>${recent||'<p>Update your battery level to begin a local log.</p>'}</article>`,
    `<h1>Charge planner</h1><article><div class="row"><h2>Target charge</h2><b id="target">${s.target}%</b></div><input aria-label="Target charge" type="range" min="1" max="100" value="${s.target}"><small>Current level · ${s.battery}%</small></article><div id="estimate">${charge()}</div><article><h2>Charging setup</h2><p>Estimates assume constant power and exclude losses. The app cannot stop charging.</p><button data-edit="charging">Edit power &amp; tariff</button></article>`,
    `<h1>Ride log</h1><div class="grid">${stat('Total distance',total.toFixed(1)+' km')}${stat('Ride time',duration+' min')}</div><button class="primary" data-edit="ride">+ Log a ride</button><article><h2>Recent rides</h2>${s.rides.map((r,i)=>`<div class="row list"><div><b>${r.distance} km · ${r.duration} min</b><br><small>${stamp(r.time)} · ${(60*r.distance/r.duration).toFixed(1)} km/h</small></div><button data-delete="${i}">Delete</button></div>`).join('')||'<p>Log a ride to track distance, time and average speed.</p>'}</article>`,
    `<h1>My scooter</h1><article><h2>Range settings</h2><p>${s.full} km at full charge · ${s.reserve}% reserve</p><button data-edit="range">Edit range</button></article><article><h2>Charging</h2><p>${s.capacity} kWh battery · ${s.power} kW · ₹${s.rate}/kWh</p><button data-edit="charging">Edit charging</button></article><article><h2>Stored on this device</h2><p>All readings are manual. Set your scooter values before planning a ride. Real range varies with speed, weather and terrain.</p><button data-edit="battery">Update level</button></article>`
  ][tab]
  extras()
  if(tab===0 || tab===1) $('main').insertAdjacentHTML('afterbegin','<p>'+info+'</p>')
  if(tab===0) $('#trip').oninput=event=>{
    const km=event.target.valueAsNumber
    $('#answer').textContent=!(km>0)?'Enter a positive distance.':km<=e.usable?
      (e.usable-km).toFixed(1)+' km left above your reserve.':'Over budget by '+(km-e.usable).toFixed(1)+' km. Plan a charging stop.'
  }
  if(tab===1){
    const slider=$('input')
    slider.oninput=()=>{s.target=+slider.value;$('#target').textContent=s.target+'%';$('#estimate').innerHTML=charge()}
    slider.onchange=save
  }
}
function edit(kind){
  const keys={modes:['eco','ride','sport'],battery:['battery'],range:['full','reserve'],charging:['capacity','power','rate'],ride:['distance','duration']}[kind]
  $('dialog h2').textContent={modes:'Full-charge ranges',battery:'Update battery',range:'Range settings',charging:'Charging setup',ride:'Log a ride'}[kind]
  $('section').innerHTML=keys.map(k=>{
    const [name,min,max,step]=fields[k]
    return `<label>${name}<input name="${k}" required type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${s[k]??''}"></label>`
  }).join('')
  $('form').onsubmit=event=>{
    event.preventDefault()
    const data={time:Date.now()}
    for(const k of keys)data[k]=document.getElementsByName(k)[0].valueAsNumber
    if(kind==='ride')s.rides.unshift(data)
    else {
      for(const k of keys)s[k]=data[k]
      if(kind==='battery')s.history=[data,...s.history].slice(0,30)
    }
    $('dialog').close()
    save()
    render()
  }
  $('dialog').showModal()
}
$('#cancel').onclick=()=>$('dialog').close()
document.onclick=event=>{
  const button=event.target.closest('button')
  if(!button)return
  const d=button.dataset
  if('tab' in d){tab=+d.tab;render();scrollTo(0,0)}
  if(d.edit)edit(d.edit)
  if('delete' in d && confirm('Delete this ride?')){s.rides.splice(+d.delete,1);save();render()}
}
function back(){
  if($('dialog').open){$('dialog').close();return true}
  if(tab){tab=0;render();return true}
  return false
}
render()
