// Directly executes the same seeded encounter generators used by index.html.
// Usage: node tests/suspense-balance.cjs [seeds-per-mode] (default 2000).
// Player policies are illustrative timing assumptions, not measured human play.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function extract(a,b){const i=source.indexOf(a),j=source.indexOf(b,i+a.length);if(i<0||j<0)throw Error(a);return source.slice(i,j)}
const pieces=[extract('function chooseDeck(){','function apparition('),extract('const chapters=','function setEncounter('),extract('function plan(n){','let scriptLines'),extract('function hardNight(){','function psychologicalBackdrop'),extract('function castNight(){','const projectedBodies')];
const make=new Function('seed','total','hardMode','kindNight','caseNight','suspenseVersion',`let rand,deck=[],sequence=[],caseTarget=0,series=kindNight==='campaign'&&suspenseVersion===3; ${pieces.join('\n')} buildNight();return {sequence,caseTarget,bodyReveal};`);
const N=Number(process.argv[2]||2000),round=x=>Math.round(x*1000)/1000;
function rgen(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
function lead(a){return a.eta-(Number.isFinite(a.clueTime)?a.clueTime:a.anomaly?Math.max(a.start+.65,a.reveal-.9):a.reveal)}
function hazardType(info){const threats=info.items.filter(a=>a.monster);return info.category??(!info.items.length?'empty':!threats.length?'safe':threats.some(a=>a.anomaly||a.reveal-a.start>.40)?'mimic':'chase')}
function quantile(arr,p){const a=arr.slice().sort((a,b)=>a-b);return a[Math.floor((a.length-1)*p)]}
function stats(arr){if(!arr.length)return null;return {min:round(Math.min(...arr)),p10:round(quantile(arr,.1)),median:round(quantile(arr,.5)),p90:round(quantile(arr,.9)),max:round(Math.max(...arr))}}
function check(version,kind,hard){
 const total=kind==='full'?50:12,counts={safe:0,empty:0,mimic:0,chase:0},frequencies=Array(total).fill(0),patterns=new Set(),combos=new Set(),clues={},clueLead=[],revealLead=[],windows=[],lengths=[],calls={all:0,withThreat:0,withoutThreat:0,withMimic:0},survival={perfectClues:0,sampledClues:0,faceBackup:0,porchLight:0,revealOnly:0,alwaysLock:0,neverLock:0};
 let noFairWindow=0,failedConstraints=0,bodyWindow=0,mimics=0,repeatThreat4=0,repeatSame4=0,allHuman=0,emptyNights=0,caseTargets=0;
 for(let i=0;i<N;i++){
  const seed=1000+((i*17783+1979) % 89000000),caseNight=1+i%(version===3?7:3),random=rgen(seed^0x38ea12);
  const {sequence,caseTarget,bodyReveal}=make(seed,total,hard,kind,caseNight,version);
  const second=make(seed,total,hard,kind,caseNight,version);assert.equal(JSON.stringify(sequence),JSON.stringify(second.sequence),'nondeterministic');
  const profile={perfectClues:true,sampledClues:true,faceBackup:true,porchLight:true,revealOnly:true,alwaysLock:true,neverLock:true};
  let lampNext=0,threatStreak=0,sameStreak=0,previous='',maxThreat=0,maxSame=0,humansTotal=0,threatCount=0,safeCount=0;
  const fingerprint=[];
  for(const [index,info] of sequence.entries()){
   const cat=hazardType(info),humans=info.items.filter(a=>!a.monster),enemies=info.items.filter(a=>a.monster),first=enemies.slice().sort((a,b)=>a.eta-b.eta)[0],h=humans.length,m=enemies.length;
   counts[cat]++;lengths.push(info.duration);humansTotal+=h;
   if(cat=== 'safe')safeCount++;
   if(m){frequencies[index]++;threatCount++;threatStreak++}else threatStreak=0;
   if(cat===previous)sameStreak++;else sameStreak=1;previous=cat;maxThreat=Math.max(maxThreat,threatStreak);maxSame=Math.max(maxSame,sameStreak);
   const signature=cat+':'+h+'/'+m+':'+(first?.anomaly||info.event||'ordinary');
   fingerprint.push(signature);combos.add(signature);
   if(info.warning){calls.all++;if(m)calls.withThreat++;else calls.withoutThreat++;if(cat==='mimic')calls.withMimic++}
   if(!m){if(h&&hard)profile.alwaysLock=false;continue;}
   profile.neverLock=false;if(h&&hard)profile.alwaysLock=false;
   const last=Math.max(0,...humans.map(a=>a.eta)),signal=first.eta-lead(first),reveal=version===3&&cat==='mimic'?bodyReveal(first):first.reveal;
   const window=first.eta-Math.max(last,signal);windows.push(window);
   if(window<.001)noFairWindow++;
   if(cat==='mimic'){mimics++;revealLead.push(first.eta-reveal);clueLead.push(lead(first));if(first.eta-reveal>=(hard?.279:.399)&&first.eta-reveal<=.421)bodyWindow++;}
   for(const a of enemies)if(a.anomaly)clues[a.anomaly]=(clues[a.anomaly]||0)+1;
   const keyLag=.16+random()*.18,recognition=.23+random()*.24;
   const observed=random()<(hard?.91:.96),actualSignal=observed?signal:reveal;
   const choose=(when,lag)=>Math.max(last+keyLag,when+lag)<first.eta;
   profile.perfectClues&&=Math.max(last+.20,signal+.36)<first.eta;
   profile.sampledClues&&=choose(actualSignal,recognition);
   // Same sampled policy with a second chance at the fully painted face.
   const face=version===3&&cat==='mimic'?first.eta-(hard?.65:.82):reveal;
   profile.faceBackup&&=choose(observed?signal:face,recognition);
   const lit=version===3&&kind!=='daily'&&index>=lampNext&&cat==='mimic';
   if(lit)lampNext=index+3;
   profile.porchLight&&=choose(observed?signal:face-(lit?.24:0),recognition);
   profile.revealOnly&&=choose(reveal,recognition);
  }
  if(maxThreat>=4)repeatThreat4++;if(maxSame>=4)repeatSame4++;
  if(!threatCount)emptyNights++;if(threatCount===total)allHuman++;
  if(version===3&&(threatCount<2||safeCount<2))failedConstraints++;
  if(kind==='campaign'){assert.ok(caseTarget<=humansTotal&&caseTarget>0);caseTargets+=caseTarget;}
  patterns.add(fingerprint.join('|'));
  for(const key of Object.keys(profile))if(profile[key])survival[key]++;
 }
 const approaches=N*total;const pct=n=>round(100*n/approaches),nightPct=n=>round(100*n/N);
 const categoryEntropy=Object.values(counts).reduce((sum,v)=>{const p=v/approaches;return p?sum-p*Math.log2(p):sum},0);
 return {mode:kind+(hard?'-hard':'-normal'),version,nights:N,approaches,categoryPct:Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,pct(v)])),categoryEntropy:round(categoryEntropy),uniqueFingerprints:patterns.size,uniqueWaveSignatures:combos.size,clueFamilies:clues,threatPctByPosition:frequencies.map(n=>nightPct(n)),noFairWindow,failedConstraints,bodyWindowPct:round(100*bodyWindow/Math.max(1,mimics)),mimicClueLead:stats(clueLead),mimicRevealLead:stats(revealLead),lockWindow:stats(windows),approachDuration:stats(lengths),callsPerNight:round(calls.all/N),warningsBeforeNoThreatPct:round(100*calls.withoutThreat/Math.max(1,calls.all)),warningsBeforeMimicPct:round(100*calls.withMimic/Math.max(1,calls.all)),streak4ThreatPct:nightPct(repeatThreat4),streak4SameCategoryPct:nightPct(repeatSame4),noThreatNights:emptyNights,allThreatNights:allHuman,modelSurvivalPct:Object.fromEntries(Object.entries(survival).map(([k,v])=>[k,nightPct(v)])),meanCaseTarget:kind==='campaign'?round(caseTargets/N):null}
}
const results=[];
for(const version of [2,3])for(const kind of ['quick','full','daily','campaign'])for(const hard of [false,true])results.push(check(version,kind,hard));
for(const item of results.filter(r=>r.version===3)){
 assert.equal(item.noFairWindow,0,item.mode+' has impossible perfect rescue timing');
 assert.equal(item.failedConstraints,0,item.mode+' director constraints');
 assert.ok(item.bodyWindowPct===100,item.mode+' body reveal timing');
 assert.ok(item.lockWindow.min>=(item.mode.endsWith('hard')?.47:.75),item.mode+' safe window');
 assert.equal(Object.keys(item.clueFamilies).length,8,item.mode+' missing clue family');
 assert.ok(item.modelSurvivalPct.perfectClues>99.5,item.mode+' perfect clues');
}
console.log(JSON.stringify({method:'Deterministic night generation and illustrative reaction policies; not human playtest data.',seedsPerMode:N,versions:[2,3],nights:results.reduce((n,r)=>n+r.nights,0),approaches:results.reduce((n,r)=>n+r.approaches,0),results},null,2));
