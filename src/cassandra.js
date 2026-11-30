/* Cassandra: deterministic synthetic model, no empirical claims. */
const Cassandra = (function makeEngine(){
  "use strict";
  const VERSION="CAS-001/v0.1.0";
  const scenarios=["independent","status-skew","common-mode","captured"];
  const arms=["ranked","blind","signal-only","accept-all"];
  const defaults={seeds:24,cases:400,seed:1701,prevalence:.35,sensitivity:.80,falseWarning:.25,threshold:.60,statusWeight:.22,reviewWeight:.35,harmCost:10,actionCost:1};
  function validate(p={}){
    const c={...defaults,...p};
    for(const key of ["seed","seeds","cases"])if(!Number.isSafeInteger(c[key])||c[key]<1||c[key]>(key==="seed"?4294967295:key==="seeds"?100:5000))throw Error("Invalid "+key);
    for(const key of ["prevalence","sensitivity","falseWarning","threshold","statusWeight","reviewWeight"])if(!Number.isFinite(c[key])||c[key]<0||c[key]>1)throw Error("Invalid "+key);
    for(const key of ["harmCost","actionCost"])if(!Number.isFinite(c[key])||c[key]<0||c[key]>1000)throw Error("Invalid "+key);
    return c;
  }
  function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
  function draw(r,config,scenario){
    if(!scenarios.includes(scenario))throw Error("Unknown scenario");
    // Consume exactly six variates in every scenario; same latent cases across arms and scenarios.
    const u=Array.from({length:6},r);
    const y=u[0]<config.prevalence?1:0;
    const w=u[1]<(y?config.sensitivity:config.falseWarning)?1:0;
    const e=y?.30+.70*u[2]:.70*u[2];
    const independent=y?.30+.70*u[3]:.70*u[3];
    const high=u[4]<(scenario==="status-skew"?(y?.20:.80):.50);
    const s=high?1:-1;
    const review=scenario==="common-mode"?e:scenario==="captured"?(high?.90:.10):independent;
    const deadline=1+Math.floor(5*u[5]);
    return {y,w,e,r:review,s,deadline};
  }
  function decision(observation,arm,p={}){
    if(!arms.includes(arm))throw Error("Unknown arm");
    const c={...defaults,...p};
    const {w,e,r,s}=observation; // latent truth and deadline are deliberately unavailable to the policy
    const base=(1-c.reviewWeight)*e+c.reviewWeight*r;
    const score=arm==="ranked"?base+c.statusWeight*s:arm==="blind"?base:arm==="signal-only"?e:1;
    const latency=arm==="ranked"||arm==="blind"?2:1;
    return {act:!!w&&(arm==="accept-all"||score>=c.threshold),score,latency};
  }
  function observation(x){return {w:x.w,e:x.e,r:x.r,s:x.s};}
  function outcome(x,d,c){
    const timely=d.act&&d.latency<=x.deadline;
    const harm=x.y===1&&!timely;
    return {timely,harm,cost:Number(harm)*c.harmCost+Number(d.act)*c.actionCost};
  }
  function empty(){return {n:0,warnings:0,hazards:0,warnedHazards:0,warnedSafe:0,unwarnedHazards:0,actions:0,missedWarned:0,lateWarned:0,falseActions:0,prevented:0,harm:0,loss:0,latencySum:0,swaps:0};}
  function accumulate(m,x,d,q,swap){
    m.n++;m.warnings+=x.w;m.hazards+=x.y;
    m.warnedHazards+=x.w*x.y;m.warnedSafe+=x.w*(1-x.y);
    m.unwarnedHazards+=(1-x.w)*x.y;
    m.actions+=Number(d.act);
    m.missedWarned+=Number(x.w&&x.y&&!d.act);
    m.lateWarned+=Number(x.w&&x.y&&d.act&&!q.timely);
    m.falseActions+=Number(d.act&&!x.y);
    m.prevented+=Number(x.y&&q.timely);m.harm+=Number(q.harm);
    m.loss+=q.cost;m.latencySum+=d.act?d.latency:0;
    m.swaps+=Number(x.w&&d.act!==swap.act);
  }
  const div=(a,b)=>b?a/b:null;
  function finish(m){return {...m,cassandra:div(m.missedWarned,m.warnedHazards),effectiveMiss:div(m.missedWarned+m.lateWarned,m.warnedHazards),falseIntervention:div(m.falseActions,m.warnedSafe),controlledIdentityFlip:div(m.swaps,m.warnings),meanActionLatency:div(m.latencySum,m.actions),meanLoss:m.loss/m.n};}
  function run(p={},selected=scenarios){
    const c=validate(p);
    if(!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(s=>!scenarios.includes(s)))throw Error("Invalid scenarios");
    const results=[];
    for(const scenario of selected){
      const totals=Object.fromEntries(arms.map(a=>[a,empty()]));
      const pairs={rankedOnly:0,blindOnly:0,both:0,neither:0};
      for(let k=0;k<c.seeds;k++){
        const rand=rng((c.seed+k)>>>0);
        for(let j=0;j<c.cases;j++){
          const x=draw(rand,c,scenario),o=observation(x);
          const ds=Object.fromEntries(arms.map(a=>[a,decision(o,a,c)]));
          if(x.w&&x.y){const rank=ds.ranked.act,blind=ds.blind.act;pairs[rank?(blind?"both":"rankedOnly"):(blind?"blindOnly":"neither")]++;}
          for(const arm of arms){const d=ds[arm];accumulate(totals[arm],x,d,outcome(x,d,c),decision({...o,s:-o.s},arm,c));}
        }
      }
      const metrics=Object.fromEntries(arms.map(a=>[a,finish(totals[a])]));
      const a=metrics.ranked,b=metrics.blind;
      results.push({scenario,metrics,pairedWarnedHazards:pairs,delta:{cassandra:b.cassandra===null?null:a.cassandra-b.cassandra,falseIntervention:b.falseIntervention===null?null:b.falseIntervention-a.falseIntervention,meanLoss:a.meanLoss-b.meanLoss}});
    }
    return {version:VERSION,classification:"SYNTHETIC_ILLUSTRATIVE",config:c,results};
  }
  return {VERSION,scenarios,arms,defaults,validate,rng,draw,decision,observation,outcome,run};
})();
if(typeof module!=="undefined")module.exports=Cassandra;
