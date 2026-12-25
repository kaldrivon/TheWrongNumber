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
function environment(hash='',legacy=false){
 const map=new Map(),storage=new Map(),body=new Element(),head=new Element(),frame=[];
 const element=id=>{if(!map.has(id))map.set(id,id==='art'?createCanvas(390,844):new Element());return map.get(id)};
 const document={body,head,hidden:false,addEventListener(){},getElementById:element,createElement:tag=>tag==='canvas'?createCanvas(1,1):new Element(tag)};
 let now=1;
 const sandbox={document,Image,innerWidth:390,innerHeight:844,devicePixelRatio:1,location:{hash,href:'http://localhost/'+hash},URLSearchParams,matchMedia:()=>({matches:false}),performance:{now:()=>now},requestAnimationFrame:fn=>frame.push(fn),clearTimeout(){},setTimeout(){return 1},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},navigator:{},atob,console,Buffer,prompt(){},Math,Date};
 sandbox.window=sandbox;const ctx=vm.createContext(sandbox),run=code=>vm.runInContext(code,ctx);
 const file=legacy?process.env.TWR_LEGACY_FILE:path.join(root,'index.html');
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
assert.match(run('entries.at(-1).clue'),/shadow|slid|disappeared|headlights/i);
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
run('saved=caseTarget;finish(true)');assert.equal(JSON.parse(e.storage.get('wrongNumber.caseRun.v1')).complete,true);
// A hard run uses independent progress; a stored normal run remains intact.
run("home();hardMode=true;selectNight('campaign')");
assert.equal(JSON.parse(e.storage.get('wrongNumber.caseRun.v1.hard')).night,1);
assert.equal(JSON.parse(e.storage.get('wrongNumber.caseRun.v1')).complete,true);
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
assert.equal(live.run('kindNight'), 'quick');
assert.equal(live.run('suspenseVersion'),2);
assert.equal(live.run('round'),1);
live.run("round=sequence.findIndex(x=>anomalies[x.event]);next()");
assert.equal(live.run('mode'),'warning');
const display=live.frame.find(f=>f.name==='display');
assert.ok(display);display(1000);
assert.equal(ui('hook').textContent,'UNKNOWN NUMBER');
assert.match(ui('detail').textContent,/“/);
assert.match(ui('goal').textContent,/TONIGHT:/);
live.run('finishWarning()');
socket.message({type:'tiktok',chatmessage:'hello',userid:'user0'});display(1000);ui('vote').click();
socket.message({type:'tiktok',chatmessage:'1',userid:'a'});socket.message({type:'tiktok',chatmessage:'1',userid:'a'});socket.message({type:'tiktok',chatmessage:'1',userid:'b'});
display(1000);assert.match(ui('detail').textContent,/2 VOTES/);
assert.equal(ui('badge').textContent,'CHAT VOTE');
live.advanceTime(10500);display(12000);
assert.equal(ui('badge').textContent,'AUTO PLAY');
assert.equal(live.run('mode'),'gap');
live.run('finish(false)');live.advanceTime(5000);display(17000);
assert.match(ui('round').textContent,/NIGHT 02/);
assert.equal(live.storage.has('wrongNumber.caseFiles.v1'),false);
assert.equal(live.storage.has('wrongNumber.caseRun.v1'),false);
console.log('PASS: 800 deterministic schedules; four legacy seed/difficulty snapshots; actual canvas scenes; warnings, clues, lock and breach; persistent archive; independent three-night campaign; injected livestream wrapper with deduplicated mock chat voting, goal display and automatic restart.');
})().catch(e=>{console.error(e);process.exitCode=1});
