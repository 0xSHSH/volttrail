const assert = require('node:assert/strict')
const estimate = require('../android/app/src/main/assets/calc')
const settings = {full:110,battery:76,target:90,reserve:15,capacity:3.7,rate:8,power:0.7}
const e = estimate(settings)
assert.equal(e.range,83)
assert.equal(e.usable,67)
assert.equal(e.minutes,45)
assert.equal(e.cost.toFixed(2),'4.14')
assert.equal(estimate({...settings,battery:10}).usable,0)
assert.equal(estimate({...settings,battery:100}).minutes,0)
assert.equal(estimate({...settings,battery:90}).cost,0)
for(let battery=0;battery<=100;battery++){
  const result=estimate({...settings,battery})
  assert.ok(result.usable<=result.range && result.usable>=0)
}
const {sessions, weekly}=estimate
const history=[65,60,50,65,30].map(battery=>({battery}))
assert.deepEqual(sessions(history).map(r=>[r.start.battery,r.end.battery]),[[50,65],[30,65]])
assert.equal(sessions([]).length,0)
assert.deepEqual(weekly([{time:1,distance:21,duration:42},{time:0,distance:5,duration:2}],604800000),{count:1,km:21,average:30})
