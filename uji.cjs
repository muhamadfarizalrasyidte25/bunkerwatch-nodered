// Uji lokal dan deterministik. Jalankan hanya pada salinan flow yang dipercaya.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const flow = JSON.parse(fs.readFileSync(path.join(__dirname,"FT01_UAS.json"),"utf8"));
const fn = flow.find(n => n.type==="function" && n.name==="FT-01 • Analisis & alarm");
const mark = fn.func.indexOf("// Satu sesi untuk topik sensor");
assert(mark > 0);
const Meter = vm.runInNewContext(fn.func.slice(0,mark)+"\nMeter;", {}, {timeout:1000});
let t = Date.parse("2026-12-01T01:30:00Z");
const m=new Meter("mqtt");
m.clock=()=>t;
function input(q,rho,v) {
    t+=2000;
    m.ingest({_terminalTime:new Date(t).toISOString().slice(0,19).replace("T"," "),
      _groupName:"Flowmeter",status:1,bunkerDensity:String(rho),bunkerTemperature:32,
      bunkerFlowrate:q,bunkerTotalVolume:v},t);
}
const ok=s=>console.log("Lulus – "+s);
input(0,0.521,1000);
assert.equal(m.state().status,"online");
assert.equal(m.state().stats.count,0);
assert(!m.active.has("LOW"));
ok("Tanpa aliran dan komunikasi aktif");
m.tick(t+6000);assert(m.active.has("STALE"));
m.tick(t+16000);assert(m.active.has("OFFLINE"));
t+=16000;input(0,.84,1000);
assert.equal(m.state().status,"online");assert(!m.active.has("OFFLINE"));
ok("Terlambat, luring, dan pemulihan sinyal");
m.configure({low:820,high:860});
input(3600,.84,1002);m.configure({transfer_expected:true});
for(let i=0;i<10;i++)input(3600,.84,1004+2*i);
assert.equal(m.baseline,3600);
for(let i=0;i<3;i++)input(2520,.84,1024+2*i);
assert(!m.active.has("RESTRICTION"));
for(let i=0;i<3;i++)input(2520,.88,1030+2*i);
assert(m.active.has("HIGH") && m.active.has("RESTRICTION"));
m.acknowledge(m.active.get("RESTRICTION"),"Operator uji");
assert(m.active.has("RESTRICTION"));
for(let i=0;i<3;i++)input(3600,.84,1036+2*i);
assert(!m.active.has("RESTRICTION") && !m.active.has("HIGH"));
ok("Indikasi hambatan, pengakuan, dan pemulihan");
for(let i=0;i<3;i++)input(3600,.80,1042+2*i);
assert(m.active.has("LOW"));ok("Tiga sampel densitas rendah");
m.tick(Date.parse("2027-01-30T00:00:00+07:00"));assert(m.active.has("CAL_DUE"));
m.tick(Date.parse("2027-03-01T23:59:59+07:00"));assert(!m.active.has("CAL_EXPIRED"));
m.tick(Date.parse("2027-03-02T00:00:00+07:00"));assert(m.active.has("CAL_EXPIRED"));
ok("Kalibrasi tahunan, WIB");
