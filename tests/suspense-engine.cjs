// Deterministic engine and real-canvas regression tests. No browser or network.
// node tests/suspense-engine.cjs (requires @napi-rs/canvas)
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..');
const script=html=>html.split('<script>')[1].split('</script>')[0];
class Element{
 constructor(tag='div'){this.tag=tag;this.children=[];this.style={};this.dataset={};this.hidden=false;this.className='';this.classList={toggle(){}};this.textContent='';this.lastChild={textContent:''}}
 append(...nodes){this.children.push(...nodes);this.lastChild=this.children.at(-1)}
 replaceChildren(...nodes){this.children=nodes;this.lastChild=this.children.at(-1)}
 get firstElementChild(){return this.children[0]}
 setAttribute(k,v){this[k]=v}
 addEventListener(){}
 click(){this.onclick?.()}
 close(){this.open=false}
 showModal(){this.open=true}
}
function environment(hash='',legacy=false,sourceFile=null){
 const map=new Map(),storage=new Map(),body=new Element(),head=new Element(),frame=[];
 const element=id=>{if(!map.has(id))map.set(id,id==='art'?createCanvas(390,844):new Element());return map.get(id)};
 const document={body,head,hidden:false,addEventListener(){},getElementById:element,createElement:tag=>tag==='canvas'?createCanvas(1,1):new Element(tag)};
 let now=1;
 const sandbox={document,Image,innerWidth:390,innerHeight:844,devicePixelRatio:1,location:{hash,href:'http://localhost/'+hash},URLSearchParams,matchMedia:()=>({matches:false}),performance:{now:()=>now},requestAnimationFrame:fn=>frame.push(fn),clearTimeout(){},setTimeout(){return 1},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},navigator:{},atob,console,Buffer,prompt(){},Math,Date};
 sandbox.window=sandbox;const ctx=vm.createContext(sandbox),run=code=>vm.runInContext(code,ctx);
 const file=sourceFile||(legacy?process.env.TWR_LEGACY_FILE:path.join(root,'index.html'));
 vm.runInContext(script(fs.readFileSync(file,'utf8')),ctx,{filename:legacy?'legacy.html':'index.html'});
 run('on=false');
 return {ctx,run,element,storage,sandbox,frame,advanceTime:(ms)=>now+=ms};
}
(async()=>{
const e=environment('#quick-5792-v2'),{run,element}=e;
await run('Promise.all(pics.map(i=>i.decode()))');
assert.equal(run('pics.every(p=>p.naturalWidth>0)'),true);
assert.equal(run('suspenseVersion'),2);
const n=run(`(()=>{let n=0;for(const kind of ['quick','full','daily','campaign'])for(const hard of [false,true])for(let k=1000;k<1100;k++){
 kindNight=kind;total=kind==='full'?50:12;seed=k;hardMode=hard;suspenseVersion=2;caseNight=1+k%3;buildNight();
 const snapshot=JSON.stringify(sequence),x=sequence.filter(e=>anomalies[e.event]);
 if(x.length!==(total===50?8:2))throw Error('Anomaly count '+x.length);
 for(const label of ['grin','rush','pair','echo','storm','quiet'])if(!sequence.some(o=>o.event===label))throw Error('Lost '+label);
 for(const i of x){const m=i.items.find(a=>a.monster),last=Math.max(...i.items.filter(a=>!a.monster).map(a=>a.eta));if(m.eta-last<(hard?.45:.9)||clueAt(m)>=m.reveal||m.reveal>=m.eta||!i.warning)throw Error('Unfair window '+i.event)}
 if(kind==='campaign'&&(!caseTarget||caseTarget>sequence.flatMap(v=>v.items).filter(a=>!a.monster).length))throw Error('Bad target');
 buildNight();if(JSON.stringify(sequence)!==snapshot)throw Error('Nondeterministic');
 n++}return n})()`);
assert.equal(n,800);
if(process.env.TWR_LEGACY_FILE){
 for(const hash of ['#quick-5792','#quick-5792-hard','#full-8761','#daily-20261225-hard']){
  const old=environment(hash,true),current=environment(hash);
  assert.equal(current.run('suspenseVersion'),1);
  assert.equal(current.run('buildNight();JSON.stringify(sequence)'),old.run('buildNight();JSON.stringify(sequence)'));
 }
}
run("kindNight='quick';total=12;seed=5792;hardMode=false;suspenseVersion=2;begin();round=sequence.findIndex(x=>anomalies[x.event]);next()");
assert.equal(run('mode'),'warning');assert.equal(element('actions').hidden,true);
// Actual embedded recordings drive the timing. Capture the audio call and
// prove the warning remains on screen while it speaks.
assert.equal(run("['shadow','still','vanish','headlights'].every(k=>atob(samples['warning-'+k]).length>=8000)"),true);
run("var audibleWarnings=[];var originalSample=sample;sample=(key,...args)=>{if(key.startsWith('warning-'))audibleWarnings.push(key);return originalSample(key,...args)};tickWarning(.66)");
assert.match(run('audibleWarnings[0]'),/^warning-/);
assert.equal(run('mode'),'warning');
e.advanceTime(6000);run('warningTime=warningDuration;draw(performance.now())');
assert.equal(run('mode'),'live');assert.equal(element('actions').hidden,false);
const pics=[];
for(const name of ['shadow','still','vanish','headlights']){
 run(`kindNight='full';total=50;seed=5792;hardMode=false;suspenseVersion=2;buildNight();round=sequence.findIndex(x=>x.event===${JSON.stringify(name)});next();finishWarning();const mtest=actors.find(isAnomaly);elapsed=clueAt(mtest)+.20;advance(.01);background(pics[1]);street();`.replace('const mtest','var mtest'));
 assert.equal(run("!!archiveEntries['anomaly-'+eventName]"),true);
 assert.equal(run("!!archiveEntries['call-'+eventName]"),true);
 if(process.env.TWR_PREVIEW_DIR)fs.writeFileSync(path.join(process.env.TWR_PREVIEW_DIR,name+'.png'),element('art').toBuffer('image/png'));
 run('elapsed=mtest.reveal+.04;advance(.01);background(pics[1]);street()');
 assert.equal(run("!!archiveEntries['body-'+mtest.body]"),true);
 run('elapsed=mtest.eta-.15;advance(.01);lock()');
 assert.equal(run('entries.at(-1).status'),'lock');
}
run("round=sequence.findIndex(x=>anomalies[x.event]);next();finishWarning();elapsed=actors.find(isAnomaly).eta-.05;advance(.1)");
assert.equal(run('mode'),'breach');
assert.match(run('entries.at(-1).clue'),/shadow|slid|stride|disappeared|headlights/i);
run("finish(false);openReview()");
assert.equal(element('review').open,true);
assert.equal(element('reportList').children.some(x=>x.children.some(y=>y.textContent.startsWith('Clue:'))),true);
run("openArchive()");
assert.equal(element('archive').open,true);
assert.equal(element('files').children.some(x=>x.tag==='article'&&x.className===''),true);
run("home();hardMode=false;selectNight('campaign');begin();saved=caseTarget-1;finish(true)");
assert.equal(run('lastReport.casePassed'),false);
run('saved=caseTarget;finish(true);continueCase()');assert.equal(run('caseNight'),2);
assert.equal(JSON.parse(e.storage.get('wrongNumber.caseRun.v1')).night,2);
run('saved=caseTarget;finish(true);continueCase()');assert.equal(run('caseNight'),3);
for(let n=4;n<=7;n++){run('saved=caseTarget;finish(true);continueCase()');assert.equal(run('caseNight'),n)}
run('saved=caseTarget;finish(true)');assert.equal(JSON.parse(e.storage.get('wrongNumber.caseRun.v1')).complete,true);
// A hard run uses independent progress; a stored normal run remains intact.
run("home();hardMode=true;selectNight('campaign');begin()");
assert.equal(JSON.parse(e.storage.get('wrongNumber.caseRun.v1.hard')).night,1);
assert.equal(JSON.parse(e.storage.get('wrongNumber.caseRun.v1')).complete,true);
// Animated facial overlays must never replace the original torso/limb pixels.
const pixels=(look,frame,smile,fixed)=>run(`g.resetTransform();g.clearRect(0,0,w,h);g.save();g.translate(195,650);paintedRunner(${look},${frame},220,350,${fixed},${smile});g.restore();g.getImageData(0,300,390,350).data`)
const difference=(a,b,start=0,end=a.length)=>{let n=0;for(let i=start;i<end;i+=4){if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])n++}return n}
for(let look=0;look<11;look++){
 let previous=null
 for(let frame=0;frame<4;frame++){
  const normal=pixels(look,frame,0,false),smile=pixels(look,frame,1,false),still=pixels(look,frame,0,true)
  const lower=390*140*4
  assert.equal(difference(normal,smile,lower),0,'smile replaced body '+look+'/'+frame)
  assert.equal(difference(normal,still,lower),0,'fixed gaze replaced body '+look+'/'+frame)
  assert.ok(difference(normal,smile,0,lower)>200,'smile invisible '+look+'/'+frame)
  if(previous)assert.ok(difference(previous,smile,lower)>1500,'running stride froze '+look+'/'+frame)
  previous=smile
  if(process.env.TWR_PREVIEW_DIR){pixels(look,frame,1,false);fs.writeFileSync(path.join(process.env.TWR_PREVIEW_DIR,'smile-'+look+'-'+frame+'.png'),element('art').toBuffer('image/png'))}
 }
}
// Six different monster rigs, pre-impact runners, fall/ground artwork and
// the 12-frame cooperative rescue must visibly move rather than only scale.
const renderPixels=(body)=>run(`g.resetTransform();g.clearRect(0,0,w,h);g.save();g.translate(195,650);${body};g.restore();g.getImageData(0,240,390,410).data`)
for(let body=0;body<6;body++){
 let prev=null
 for(const t of [.35,.52,.69,.86]){
  const curr=renderPixels(`creature({body:${body},id:${body}+8},${t},300,650,0)`)
  if(prev)assert.ok(difference(prev,curr)>1200,'monster rig frozen '+body)
  prev=curr
 }
}
for(let body=0;body<11;body++){
 let victim=null
 for(const t of [.02,.15,.29,.43]){
  const curr=renderPixels(`victimPose(${body},-1,0,0,300,${t})`)
  if(victim)assert.ok(difference(victim,curr)>1200,'victim run frozen '+body)
  victim=curr
 }
 let stumble=null
 for(const at of [.04,.16,.26,.36,.48,.62,.75,.88,.97]){
  const curr=renderPixels('tripPose('+body+','+at+',300,1)')
  if(stumble)assert.ok(difference(stumble,curr)>700,'solo stumble froze '+body+'/'+at)
  stumble=curr
 }
 let fallen=null
 for(let pose=0;pose<6;pose++){
  const curr=renderPixels(`victimPose(${body},${pose},0,0,300,0)`)
  if(fallen)assert.ok(difference(fallen,curr)>750,'victim reaction frozen '+body+'/'+pose)
  fallen=curr
 }
}
for(const support of [false,true]){
let lift=null;for(let i=0;i<12;i++){
 const pix=renderPixels(`g.scale(.82,.82);drawAidFrame(${i},${support})`)
 if(lift)assert.ok(difference(lift,pix)>600,'cooperative rescue frame frozen '+i)
 lift=pix
}
}
const poses=new Set()
for(let k=0;k<6;k++){
 const pose=run('emergence('+k+',.4)')
 poses.add(JSON.stringify(pose))
 let last=null
 for(const t of [.05,.26,.405,.58,.74,.92]){
  const now=renderPixels('emergeBody({body:'+k+',id:8,look:2,reveal:2,monster:true,anomaly:"shadow",clueTime:1},'+t+',260,650,0,'+t+',ease('+t+'/.55),260,1,0,true)')
  if(last)assert.ok(difference(last,now)>550,'Frozen transformation '+k+' at '+t)
  last=now
 }
}
assert.equal(poses.size,6)
for(let tick=0;tick<=180;tick++){
 const {gap,seated}=run('peekMotion('+tick+'/100)')
 assert.ok(gap===0||seated===0,'The bolt must clear the keeper')
}
assert.equal(run('peekMotion(.8).gap'),1)
assert.equal(run('peekMotion(1.7).seated'),1)
// Conservative projected face-vs-body checks in two portrait viewports, on
// every generated clue approach. This checks visibility, not only solvable timing.
const sightlineAudit=run(`(()=>{
 let encounters=0,checks=0,overlaps=0
 for(const hard of [false,true])for(let k=1000;k<1200;k++){
  seed=k;kindNight='full';total=50;hardMode=hard;suspenseVersion=3;buildNight()
  for(let i=1;i<=total;i++){
   setEncounter(i,-1)
   if(new Set(actors.map(a=>a.look)).size!==actors.length)throw Error('Duplicate runner '+seed+'/'+i)
   const monsters=actors.filter(a=>a.monster)
   if(new Set(monsters.map(a=>a.body)).size!==monsters.length)throw Error('Duplicate body')
   if(actors.some(a=>a.copyLook!==undefined))throw Error('Voice clue copied appearance')
   for(const a of actors)for(const [ww,hh] of [[390,844],[1280,720]])for(const q of [0,.12]){
    const entry=fitApproachSlot(a,q,hh*(.105+.74*q/(3.4-2.4*q)),ww,hh,a.start,limit)
    if(!(Math.abs(entry.x-ww*.5)<=Math.max(ww,hh)*.052))throw Error('Outside gate '+seed+'/'+i)
   }
   const threats=actors.filter(isAnomaly)
   for(const m of threats){
    encounters++
    const samples=[clueAt(m)+.15,(clueAt(m)+m.reveal)/2,m.reveal-.12]
    for(const [ww,hh] of [[390,844],[540,960]])for(const now of samples){
     if(now<m.start||now>=m.eta)continue
     const active=actors.filter(a=>a.start<=now&&a.eta>now)
     const project=a=>{
      const q=clamp((now-a.start)/(a.eta-a.start)),size=hh*(.105+.74*q/(3.4-2.4*q))
      return {...fitApproachSlot(a,q,size,ww,hh,now,limit),q}
     }
     const target=project(m)
     for(const a of active.filter(a=>a!==m)){
      const other=project(a);checks++
      // Only a character further forward can occlude a face. Allow arms to
      // cross at the edges; the head and its immediate area must remain clear.
      if(other.q>target.q&&Math.abs(other.x-target.x)<other.size*.255+target.size*(['shadow','reflection','still','vanish','headlights'].includes(m.anomaly)?.18:.085))overlaps++
     }
    }
   }
  }
 }
 return {encounters,checks,overlaps}
})()`)
assert.ok(sightlineAudit.encounters>5000)
assert.equal(sightlineAudit.overlaps,0,'foreground masks the face or foot clue zone')
console.log('Portrait sightlines:',sightlineAudit)
// The prior v2 schedule stays byte-for-byte deterministic for shared challenges.
if(process.env.TWR_V2_FILE){
 for(const hash of ['#quick-5792-v2','#full-8761-hard-v2','#daily-20261225-v2','#campaign-7894-hard-c2-v2']){
  const old=environment(hash,false,process.env.TWR_V2_FILE),current=environment(hash);
  assert.equal(current.run('suspenseVersion'),2);
  assert.equal(current.run('buildNight();JSON.stringify(sequence)'),old.run('buildNight();JSON.stringify(sequence)'));
 }
}
// The presentation pass must not silently change previously shared v3 nights.
if(process.env.TWR_V3_FILE){
 for(const hash of ['#quick-5792-v3','#full-8761-hard-v3','#daily-20261225-v3','#campaign-7894-hard-c2-v3']){
  const old=environment(hash,false,process.env.TWR_V3_FILE),current=environment(hash);
  assert.equal(current.run('suspenseVersion'),3);
  assert.equal(current.run('buildNight();JSON.stringify(sequence)'),old.run('buildNight();JSON.stringify(sequence)'));
 }
}
// V3 rendering, proof, freeze-frame replays and deterministic actor arrangements.
run("kindNight='full';total=50;seed=5792;hardMode=false;suspenseVersion=3;begin()");
for(const name of ['shadow','still','vanish','headlights','reflection','headstill','voice','smile']){
 run(`var seek=0;while(!sequence.some(x=>x.items.some(a=>a.anomaly===${JSON.stringify(name)}))&&seek++<80){seed++;buildNight()}
 round=sequence.findIndex(x=>x.items.some(a=>a.anomaly===${JSON.stringify(name)}));if(round<0)throw Error('missing clue');
 next();if(mode==='warning')finishWarning();var mtest=actors.find(a=>a.anomaly===${JSON.stringify(name)});elapsed=clueAt(mtest)+.20;advance(.01);background(pics[1]);street()`);
 assert.equal(run("!!archiveEntries['anomaly-'+mtest.anomaly]"),true);
 if(process.env.TWR_PREVIEW_DIR)fs.writeFileSync(path.join(process.env.TWR_PREVIEW_DIR,'v3-'+name+'.png'),element('art').toBuffer('image/png'));
 const cue=run('clueAt(mtest)'),deadline=run('Math.min(...actors.filter(a=>a.monster).map(a=>a.eta))');
 assert.ok(cue<deadline);
 assert.ok(Math.abs(run('mtest.eta-mtest.reveal')-.40)<.001);
 const frames=run(`(()=>{let seen=new Set();const start=clueAt(mtest)+.18,end=Math.min(mtest.reveal-.025,start+1.0);for(let t=start;t<end;t+=.085){elapsed=t;approach(mtest);seen.add(mtest.visualFrame)}return seen.size})()`);
 assert.ok(frames>=3,'frozen limb animation in '+name);
 run('elapsed=Math.min(...actors.filter(a=>a.monster).map(a=>a.eta))-.26;advance(.01);lock()');
 assert.equal(run('entries.at(-1).status'),'lock');
 assert.equal(run('proof'),true);
 run('stageTime=lockCut+.24;background(pics[1]);street(stageTime)');
 if(process.env.TWR_PREVIEW_DIR)fs.writeFileSync(path.join(process.env.TWR_PREVIEW_DIR,'proof-'+name+'.png'),element('art').toBuffer('image/png'));
}
// Select a disguise and let it breach. The death replay is based on the clue,
// not only the final monster animation.
run("round=sequence.findIndex(x=>x.items.some(isAnomaly));next();if(mode==='warning')finishWarning();elapsed=actors.find(a=>a.monster).eta-.035;advance(.1)");
assert.equal(run('mode'),'breach');
assert.ok(run('death.clueTime!==undefined'));
assert.match(run('entries.at(-1).decision'),/reveal|transformation/i);
run("finish(false);playClip(death);replayTime=1.1;background(pics[1]);clipFrame()");
assert.equal(run('mode'),'replay');
assert.equal(element('msg').textContent,run('death.clue'));
run('afterClip()');
// The same-night retry remains seeded; fresh nights obtain a different seed.
const oldSeed=run('seed');run("newNight()");assert.notEqual(run('seed'),oldSeed);assert.equal(run('suspenseVersion'),3);
// Exercise the real story director, including all seven chapter rules and gear.
const season=environment('#campaign-5151-c1-v3-week')
await season.run('Promise.all(pics.map(i=>i.decode()))')
console.log('Story audit',season.run(`(()=>{
 let count=0,min=[99,99]
 for(hardMode of [false,true])for(caseNight=1;caseNight<=7;caseNight++)for(seed=1010;seed<1110;seed++){
  household=true;guide=caseNight===1&&seed%2===0;family=caseNight===1?0:seed%4
  buildNight()
  if(guide&&sequence.slice(0,5).map(a=>a.lesson).join()!=='1,2,3,4,5')throw Error('No tutorial')
  if(caseNight===5&&family&&sequence[8].items[1].look!==(family&2?2:3))throw Error('Bad copy')
  const waves=sequence.flatMap(x=>x.items)
  if(!chapter()[3].every(key=>waves.some(a=>a.anomaly===key)))throw Error('Missing lesson '+caseNight+'/'+seed)
  if(caseTarget<1||caseTarget>waves.filter(a=>!a.monster).length)throw Error('Unreachable target')
  for(let n=1;n<=total;n++){
   setEncounter(n,-1)
   if(new Set(actors.map(a=>a.look)).size!==actors.length)throw Error('Duplicate look')
   for(const a of actors.filter(a=>a.monster)){
    const margin=a.eta-Math.max(0,...actors.filter(h=>!h.monster).map(h=>h.eta))
    min[+hardMode]=Math.min(min[+hardMode],margin)
    if(margin<(hardMode?.479:.759))throw Error('Late survivor')
    if(isAnomaly(a)&&disguiseBreak(a,a.eta-(hardMode?.59:.76))<.99)throw Error('Late face')
   }
  }
  count++
 }
 caseNight=1;hardMode=false
 for(const [id] of equipment){
  locker.slot=id;begin()
  round=sequence.findIndex(x=>x.items.some(isAnomaly));next()
  if(mode==='warning')finishWarning()
  elapsed=limit-.48;advance(.04);street()
  if(!toolActive(id))throw Error('Gear '+id)
  if(id==='bolt'&&elapsed>=limit-.45)throw Error('No extra time')
  if(id==='barrier'){
   advance(1)
   if(mode!=='gap'||barrierReady||!closed)throw Error('Barrier failure')
   const other=sequence.findIndex((x,i)=>i!==round-1&&x.items.some(isAnomaly))
   round=other;next();if(mode==='warning')finishWarning()
   advance(limit+.02)
   if(mode!=='breach')throw Error('Barrier charged twice')
  }
 }
 return {count,min}
})()`))
// The family encounter uses the same identities that later return.
season.run("series=true;kindNight='campaign';caseNight=1;guide=true;household=true;family=tonight=0;buildNight();round=8;setEncounter(8,-1);rescue(actors[0])")
assert.equal(season.run('tonight'),1)
season.run('rescue(actors[1])')
assert.equal(season.run('tonight'),3)
// Preserve both identities through a split rescue and the exterior attack cut.
season.run(`household=false;guide=false;seed=1000;hardMode=false;series=false;selectNight('quick',true);locker.slot=''
 sequence=[{event:'pair',duration:4.7,items:[
  {look:0,lane:.38,start:.06,eta:3.42,pair:true,fall:0},
  {look:1,lane:-.39,start:0,eta:3.63,pair:true,fall:0},
  {look:2,monster:true,body:4,id:10,start:1,eta:4.7,reveal:4.3,lane:.86,fall:0}
 ]}]
 round=0;next();elapsed=2.05;street();resolve(true);attackFrame(grab,.16)`)
assert.equal(season.run('grab.support'),true)
assert.equal(season.run('new Set(actors.map(a=>a.look)).size'),3)
assert.equal(season.run('grab.runners.map(a=>a.look).join()'),'2,3')
for(const [time,count] of [[3.5,1],[3.8,2]]){
 season.run('round=0;next();advance('+time+');resolve(true)')
 assert.equal(season.run('entries.at(-1).safe'),count)
 assert.match(season.run('entries.at(-1).rescueStory'),count===2?/Both made it/:/separated/)
}
// Broadcast executes the actual wrapper on the same engine in a separate iframe context.
const live=environment('');await live.run('Promise.all(pics.map(i=>i.decode()))');
const parentEls=new Map(),ui=(id)=>{if(!parentEls.has(id))parentEls.set(id,new Element());return parentEls.get(id)};
let socket;
class FakeSocket{constructor(){socket=this;this.readyState=1}close(){this.readyState=3;this.onclose?.()}message(data){this.onmessage?.({data:JSON.stringify(data)})}}
live.sandbox.parent={document:{getElementById:ui,onkeydown:null},location:{hash:'#ssn=test'},bindSound:fn=>fn(undefined,false),startSound(){},showFailure(){throw Error('Live asset failure')}};
live.sandbox.WebSocket=FakeSocket;
const liveCode=script(fs.readFileSync(path.join(root,'live.html'),'utf8'));
live.run(liveCode.slice(liveCode.indexOf('function broadcast(){'),liveCode.indexOf('function showFailure(){'))+'\nbroadcast()');
await new Promise(resolve=>setImmediate(resolve));
assert.equal(live.run('broadcastMode'),true);
assert.equal(live.run('kindNight'), 'campaign');
assert.equal(live.run('suspenseVersion'),3);
assert.equal(live.run('round'),1);
live.run("if(!sequence.some(x=>x.warning))sequence[2].warning=anomalies.shadow.call,sequence[2].warningKey='shadow';round=sequence.findIndex(x=>x.warning);next()");
assert.equal(live.run('mode'),'warning');
const display=live.frame.find(f=>f.name==='display');
assert.ok(display);display(1000);
assert.equal(ui('hook').textContent,'UNKNOWN NUMBER');
assert.match(ui('detail').textContent,/“/);
assert.match(ui('goal').textContent,/TONIGHT:/);
live.run("finishWarning();seed=1000;sequence[0]={familyScene:true,event:'pair',duration:4.38,items:[{look:0,lane:.38,start:.06,eta:3.42,pair:true,fall:0},{look:1,lane:-.39,start:0,eta:3.63,pair:true,fall:0},{look:4,monster:true,body:4,id:10,start:1,eta:4.38,reveal:3.98,lane:.86,fall:0}]};round=0;next();elapsed=2.02");
socket.message({type:'tiktok',chatmessage:'hello',userid:'user0'});display(1000);ui('vote').click();
socket.message({type:'tiktok',chatmessage:'1',userid:'a'});socket.message({type:'tiktok',chatmessage:'1',userid:'a'});socket.message({type:'tiktok',chatmessage:'1',userid:'b'});
display(1000);assert.match(ui('detail').textContent,/2 VOTES/);
assert.equal(ui('badge').textContent,'CHAT VOTE');
assert.equal(ui('hook').textContent,'FATHER & SON')
live.run('advance(.1);street()')
assert.equal(live.run('elapsed'),2.02)
live.advanceTime(10500);display(12000);
assert.equal(ui('badge').textContent,'AUTO PLAY');
assert.equal(live.run('mode'),'gap');
live.run('finish(false)');live.advanceTime(5000);display(17000);
assert.match(ui('round').textContent,/NIGHT 02/);
assert.equal(live.storage.has('wrongNumber.caseFiles.v1'),false);
assert.equal(live.storage.has('wrongNumber.caseRun.v1'),false);
console.log('PASS: 800 v2 schedules; legacy v1/v2 and existing v3 parity; 44 animated smile/fixed-gaze poses; six monster rigs and eleven victim reactions; 24 rescue frames, six transformations and mid-rescue voting; all eight v3 clues rendered; last-second reveal proof and freeze-frame replay; warnings, lock and breach; persistent archive; independent seven-night campaign; livestream voting, goals and automatic restart.');
})().catch(e=>{console.error(e);process.exitCode=1});
