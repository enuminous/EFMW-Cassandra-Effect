"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const E=require("../src/cassandra.js");
const count=(function invariantChecks(E){
  let count=0;const check=(condition,msg)=>{if(!condition)throw Error(msg);count++;};
  const r=E.run();check(JSON.stringify(r)===JSON.stringify(E.run()),"determinism");
  check(r.results.length===4,"four scenarios");
  for(const row of r.results){
    const m=row.metrics;
    check(E.arms.every(a=>m[a].n===9600),"matched N");
    check(E.arms.every(a=>m[a].warnedHazards===m.ranked.warnedHazards&&m[a].warnedSafe===m.ranked.warnedSafe),"matched latent cases");
    check(m.blind.swaps===0&&m["signal-only"].swaps===0,"blind controlled identity invariance");
    check(m["accept-all"].missedWarned===0,"accept all warning positive control");
    check(E.arms.every(a=>m[a].prevented+m[a].harm===m[a].hazards),"harm accounting");
    check(E.arms.every(a=>m[a].missedWarned+m[a].lateWarned+m[a].prevented===m[a].warnedHazards),"warned hazard partition");
    check(E.arms.every(a=>m[a].actions<=m[a].warnings&&m[a].falseActions<=m[a].warnedSafe),"actions subset warnings");
    check(Object.values(row.pairedWarnedHazards).reduce((a,b)=>a+b,0)===m.ranked.warnedHazards,"paired counts");
  }
  const x=E.run({statusWeight:0});check(x.results.every(r=>JSON.stringify(r.metrics.ranked)===JSON.stringify(r.metrics.blind)),"zero status weight identical");
  const z=E.run({prevalence:0,seeds:1,cases:30});check(z.results.every(r=>r.metrics.blind.cassandra===null),"undefined denominator null");
  const nw=E.run({sensitivity:0,falseWarning:0,seeds:1,cases:30});check(nw.results.every(r=>r.metrics["accept-all"].actions===0&&r.metrics.blind.controlledIdentityFlip===null),"no warning gate");
  const p={w:1,e:.5,r:.5,s:1},a=E.decision(p,"ranked"),b=E.decision({...p,s:-1},"ranked");check(a.act&&!b.act,"identity swap can reverse ranked decision");
  check(E.decision(p,"blind").act===E.decision({...p,s:-1},"blind").act,"identity swap blind invariant");
  check(E.decision({...p,y:0,deadline:1},"blind").act===E.decision({...p,y:1,deadline:5},"blind").act,"no latent truth access");
  check(E.run({seeds:1,cases:20}).results.every(r=>r.metrics.ranked.n===20),"override config");
  for(const bad of [{seed:0},{threshold:NaN},{seeds:0},{prevalence:2}]){let thrown=false;try{E.run(bad)}catch(e){thrown=true;}check(thrown,"reject invalid configuration");}
  return count;
})(E);
const root=path.join(__dirname,"..");
const expected=fs.readFileSync(path.join(root,"results/illustrative.json"),"utf8");
assert.equal(JSON.stringify(E.run(),null,2)+"\n",expected);
const model=fs.readFileSync(path.join(root,"src/cassandra.js"),"utf8");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
assert.ok(html.includes('<script id="cassandra-engine">\n'+model+'</script>'));
console.log("PASS: "+count+" invariant checks + 2 snapshot/engine checks");
