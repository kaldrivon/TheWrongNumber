// Run with: node tests/suspense-smoke.cjs (requires playwright and Chromium).
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const orig=process.env.TWR_LEGACY_FILE;
const files=new Map();
const types={'.html':'text/html','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const file=pathname==='/legacy.html'&&orig?orig:path.join(root,pathname==='/'?'index.html':pathname);
 if(!file.startsWith(root)&&file!==orig){res.writeHead(403).end();return}
 try{if(!files.has(file))files.set(file,fs.readFileSync(file));res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'}).end(files.get(file));}
 catch{res.writeHead(404).end()}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 let errors=[];
 function watch(p){p.on('pageerror',e=>errors.push(String(e)));return p}
 async function ready(p,url){await p.goto(origin+url);await p.locator('#start').waitFor({state:'attached'});await p.waitForFunction(()=>!document.getElementById('start').disabled);await p.locator('#wake').click();await p.waitForFunction(()=>!document.getElementById('home').hidden);}
 try{
 // Mobile shelter, case files, equipment, calendar boundaries and warning input.
 const shelter=watch(await browser.newPage({viewport:{width:375,height:812}}))
 await ready(shelter,'/')
 assert.equal(await shelter.evaluate(()=>kindNight),'campaign')
 await shelter.locator('#moreModes').click()
 assert.equal(await shelter.evaluate(()=>guide),true)
 await shelter.locator('#lesson').click()
 assert.equal(await shelter.evaluate(()=>guide),false)
 await shelter.locator('#lesson').click()
 await shelter.evaluate(async()=>{
  await Promise.all(gateArt.map(img=>img.decode()))
  buildNight()
  if(!sequence[7].familyScene||sequence[4].lesson!==5)throw Error('Opening')
 })
 await shelter.locator('#quick').click()
 await shelter.locator('#full').click()
 assert.equal(await shelter.evaluate(()=>total),50)
 await shelter.locator('#full').click()
 assert.equal(await shelter.evaluate(()=>total),12)
 await shelter.evaluate(async()=>{
  streetArt(partyStart);await partyStreet.decode()
  if(streetArt(partyEnd-1)!==partyStreet||streetArt(partyEnd)!==pics[1]||streetArt(partyStart-1)!==pics[1])throw Error('Season cutoff')
  for(const [, ,items] of archiveGroups)for(const [key] of items)discover(key)
  if(Object.keys(archiveEntries).length!==31)throw Error('Archive count')
  locker.rescues=20;storeLocker()
 })
 await shelter.reload()
 await shelter.locator('#wake').click()
 await shelter.locator('#caseFiles').click()
 assert.equal(await shelter.locator('#files article').count(),31)
 assert.equal(await shelter.locator('#files .locked').count(),0)
 assert.equal(await shelter.locator('#files canvas').count(),6)
 assert.equal(await shelter.locator('#files article button').count(),5)
 for(const tape of await shelter.locator('#files article button').all()){
  await tape.click()
  await shelter.waitForFunction(()=>[...playing].some(n=>n.owner===archiveVoiceOwner))
 }
 assert.equal(await shelter.evaluate(()=>[...document.querySelectorAll('#files article')].some(a=>a.scrollWidth>a.clientWidth+1)),false)
 await shelter.locator('#archiveBack').click()
 await shelter.locator('#gear').click()
 await shelter.locator('#tools button').first().click()
 await shelter.locator('#closeLocker').click()
 await shelter.evaluate(()=>{
  if(locker.slot!=='lamp')throw Error('Lamp not equipped')
  seed=5792;kindNight='full';total=50;suspenseVersion=3;begin()
  let nextReady=1
  for(let i=1;i<=total;i++){
   setEncounter(i,-1)
   const m=actors.find(isAnomaly)
   if(!m)continue
   if(m.lit!==(i>=nextReady))throw Error('Recharge')
   if(m.lit)nextReady=i+3
   if((disguiseBreak(m,m.eta-1.02)>.9)!==m.lit)throw Error('Reveal timing')
  }
  selectNight('daily');begin()
  if(nightTool)throw Error('Daily gear')
  locker.slot='tape';selectNight('quick');begin()
  showWarning(anomalies.shadow.call,'shadow')
 })
 await shelter.locator('#rewind').click()
 await shelter.locator('#skipWarning').click()
 assert.equal(await shelter.evaluate(()=>mode),'live')
 await shelter.evaluate(()=>showWarning(anomalies.still.call,'still'))
 await shelter.keyboard.press('Space')
 assert.equal(await shelter.evaluate(()=>mode),'live')
 await shelter.evaluate(()=>{
  if(!hint().includes('TAPE'))throw Error('Tape clue missing')
  if(!sampleBuffer('bolt').duration||!sampleBuffer('forest').duration||!sampleBuffer('rain').duration)throw Error('Sound')
  lock()
  if(![...playing].some(n=>n.buffer===decoded.get('bolt')))throw Error('Bolt missing')
 })
 await shelter.close()

 const page=watch(await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}));
 await ready(page,'/#quick-5792-v2');
 // Actual entry point and mobile menu.
 await page.locator('#caseFiles').click();
 assert.equal(await page.locator('#archive[open]').count(),1);
 assert.match(await page.locator('#files').innerText(),/FILES RECOVERED/);
 await page.locator('#archiveBack').click();
 await page.locator('#start').click();await page.locator('#skip').click();
 assert.equal(await page.locator('#opts button').first().innerText(),'LOCK DOOR');
 // All new scenarios preserve a viable lock window, retain all six old events,
 // and are deterministic for each seed and difficulty.
 const planChecks=await page.evaluate(()=>{
  let n=0;
  for(const kind of ['quick','full','daily','campaign'])for(const hard of [false,true])for(let k=1000;k<1100;k++){
   kindNight=kind;total=kind==='full'?50:12;seed=k;hardMode=hard;suspenseVersion=2;caseNight=1+(k%3);
   buildNight();const original=JSON.stringify(sequence);
   if(sequence.filter(x=>anomalies[x.event]).length!==(total===50?8:2))throw Error('Anomaly count');
   for(const name of ['grin','rush','pair','echo','storm','quiet'])if(!sequence.some(x=>x.event===name))throw Error('Lost original '+name);
   for(const x of sequence.filter(x=>anomalies[x.event])){
    const m=x.items.find(a=>a.monster),last=Math.max(...x.items.filter(a=>!a.monster).map(a=>a.eta));
    if(m.eta-last<(hard?.45:.9)||clueAt(m)>m.reveal||m.reveal>=m.eta||!x.warning)throw Error('Unfair timing');
   }
   buildNight();if(JSON.stringify(sequence)!==original)throw Error('Nondeterministic sequence');
   if(kind==='campaign'&&(!caseTarget||caseTarget>sequence.flatMap(e=>e.items).filter(a=>!a.monster).length))throw Error('Invalid target');
   n++;
  }
  return n;
 });
 assert.equal(planChecks,800);
 // Test the actual warning lifecycle, rendering, unlock and a successful lock / failure clue.
 const state=await page.evaluate(()=>{
  suspenseVersion=2;kindNight='quick';total=12;hardMode=false;seed=5792;begin();
  round=sequence.findIndex(x=>anomalies[x.event]);next();
  return {mode,event:eventName,visible:!$('call').hidden,controls:$('actions').hidden};
 });
 assert.equal(state.mode,'warning');assert.equal(state.visible,true);assert.equal(state.controls,true);
 await page.waitForFunction(()=>mode==='live',null,{timeout:10000});
 const unlocked=await page.evaluate(()=>{
  const m=actors.find(isAnomaly);
  // Draw before reveal and validate the same timing used by gameplay.
  elapsed=clueAt(m)+.12;street();advance(.02);
  elapsed=m.reveal+.01;advance(.01);street();
  return {anomaly:!!archiveEntries['anomaly-'+m.anomaly],body:!!archiveEntries['body-'+m.body],call:!!archiveEntries['call-'+eventName]};
 });
 assert.deepEqual(unlocked,{anomaly:true,body:true,call:true});
 await page.evaluate(()=>{const m=actors.find(isAnomaly);elapsed=m.eta-.15;advance(.01);lock()});
 assert.equal(await page.evaluate(()=>entries.at(-1).status),'lock');
 await page.evaluate(()=>{const i=sequence.findIndex(x=>anomalies[x.event]);round=i;next();finishWarning();const m=actors.find(isAnomaly);elapsed=m.eta-.05;advance(.1)});
 assert.match(await page.evaluate(()=>entries.at(-1).clue),/shadow|slid|stride|disappeared|headlights/i);
 await page.waitForFunction(()=>mode==='end');
 assert.match(await page.locator('#end').innerText(),/IT GOT IN/i);
 await page.locator('#opts button').filter({hasText:'VIEW RESULTS'}).click();
 assert.match(await page.locator('#reportList').innerText(),/Clue:/);
 await page.locator('#reportList button').filter({hasText:'Case files'}).click();
 assert.match(await page.locator('#files').innerText(),/TAPE|SPECIMEN/i);
 // Regression: an unlocked portrait must participate in the card grid, not
 // inherit the fixed positioning of the full-screen gameplay canvas.
 const layout=await page.locator('#files article.specimen').first().evaluate(card=>{
   const photo=card.querySelector('canvas'),text=card.querySelector('div');
   const a=card.getBoundingClientRect(),b=photo.getBoundingClientRect(),c=text.getBoundingClientRect();
   return {position:getComputedStyle(photo).position,photoInside:b.left>=a.left-1&&b.right<=a.right+1&&b.top>=a.top-1&&b.bottom<=a.bottom+1,textWidth:c.width,photoWidth:b.width,textInside:c.left>=b.right-1&&c.right<=a.right+1};
 });
 assert.equal(layout.position,'static');assert.equal(layout.photoInside,true);
 assert.equal(layout.textInside,true);assert.ok(layout.textWidth>layout.photoWidth);
 await page.locator('#archiveBack').click();
 // Campaign progression and actual Continue Case button, including target failure.
 await page.evaluate(()=>{ home();selectNight('campaign');begin();saved=caseTarget-1;lost=0;finish(true) });
 assert.equal(await page.evaluate(()=>lastReport.casePassed),false);
 assert.equal(await page.getByRole('button',{name:'Continue case'}).count(),0);
 await page.evaluate(()=>{saved=caseTarget;finish(true)});
 assert.equal(await page.evaluate(()=>lastReport.casePassed),true);
 await page.getByRole('button',{name:'Continue case'}).click();
 assert.equal(await page.evaluate(()=>caseNight),2);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('wrongNumber.caseRun.v1')).night),2);
 await page.evaluate(()=>{saved=caseTarget;finish(true)});
 await page.getByRole('button',{name:'Continue case'}).click();
 assert.equal(await page.evaluate(()=>caseNight),3);
 for(let n=4;n<=7;n++){
  await page.evaluate(()=>{saved=caseTarget;finish(true)})
  await page.getByRole('button',{name:'Continue case'}).click()
  assert.equal(await page.evaluate(()=>caseNight),n)
 }
 await page.evaluate(()=>{saved=caseTarget;finish(true)});
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('wrongNumber.caseRun.v1')).complete),true);
 await page.evaluate(()=>{home()})
 await page.locator('#endless').click()
 await page.evaluate(()=>{
  if(endless!==1)throw Error('Endless locked')
  round=total;stageTime=5;closed=false;proof=false;grab=null;mode='gap'
 })
 await page.waitForFunction(()=>endless===2&&round===1)
 await page.evaluate(()=>{
  localStorage.setItem('wrongNumber.caseRun.v1',JSON.stringify({night:3,complete:true,seed:21457,hard:false}))
  localStorage.setItem('wrongNumber.shelter.v1',JSON.stringify({rescues:100,slot:'hood'}))
 })
 await ready(page,'/')
 assert.equal(await page.evaluate(()=>caseNight),4)
 await page.locator('#gear').click()
 await page.locator('#tools button').last().click()
 await page.locator('#closeLocker').click()
 await page.evaluate(()=>begin())
 assert.deepEqual(await page.evaluate(()=>[caseNight,nightTool,locker.spent,readCaseProgress(false).night]),[4,'barrier',19,4])
 // Versioned legacy challenge parity compared with the actual previous release.
 if(orig){
  const legacy=watch(await browser.newPage());
  await ready(legacy,'/legacy.html#quick-5792-hard');
  await page.goto(origin+'/#quick-5792-hard');await page.waitForFunction(()=>typeof buildNight==='function');
  const before=await legacy.evaluate(()=>{buildNight();return JSON.stringify(sequence)});
  const after=await page.evaluate(()=>{buildNight();return JSON.stringify(sequence)});
  assert.equal(before,after,'Legacy shared night changed');
  await legacy.close();
 }
 await page.close();
 // Live entry point at vertical OBS dimensions. Simulate an actual chat connection
 // with a browser-local WebSocket double; never connect to a real social stream.
 const stream=watch(await browser.newPage({viewport:{width:540,height:960}}));
 await stream.addInitScript(()=>{
  class FakeWebSocket {
   constructor(url){this.url=url;this.readyState=0;window.__socket=this;setTimeout(()=>{this.readyState=1;this.onopen?.()},10)}
   close(){this.readyState=3;this.onclose?.()}
   message(data){this.onmessage?.({data:JSON.stringify(data)})}
  }
  window.WebSocket=FakeWebSocket;
 });
 await stream.goto(origin+'/live.html#ssn=test-room');
 await stream.waitForFunction(()=>document.querySelector('#round').textContent.includes('NIGHT 01'),null,{timeout:20000});
 assert.match(await stream.locator('#goal').innerText(),/TONIGHT:/);
 const frame=stream.frames().find(f=>f.url().includes('index.html'));
 await frame.waitForFunction(()=>typeof warningTime==='number');
 assert.equal(await frame.evaluate(()=>broadcastMode),true);
 assert.equal(await frame.evaluate(()=>suspenseVersion),3);
 await frame.evaluate(()=>{if(!sequence.some(x=>x.warning))sequence[2].warning=anomalies.shadow.call,sequence[2].warningKey='shadow';const index=sequence.findIndex(x=>x.warning);round=index;next()});
 await stream.waitForFunction(()=>document.querySelector('#hook').textContent==='UNKNOWN NUMBER');
 assert.match(await stream.locator('#detail').innerText(),/“/);
 await frame.evaluate(()=>{finishWarning();window.__socket.message({type:'tiktok',chatmessage:'hello',userid:'seed'})});
 await stream.waitForFunction(()=>!document.querySelector('#vote').disabled&&!document.querySelector('#options').hidden);
 await stream.locator('#vote').click();
 await stream.waitForFunction(()=>document.querySelector('#badge').textContent==='CHAT VOTE');
 await frame.evaluate(()=>{for(const userid of ['a','a','b'])window.__socket.message({type:'tiktok',chatmessage:'1',userid})});
 await stream.waitForFunction(()=>document.querySelector('#detail').textContent.includes('2 VOTES'));
 await stream.waitForFunction(()=>document.querySelector('#badge').textContent==='AUTO PLAY',null,{timeout:15000});
 // Restart / no persistent game files from live.
 await frame.evaluate(()=>finish(false));
 await stream.waitForFunction(()=>document.querySelector('#round').textContent.includes('NIGHT 02'),null,{timeout:10000});
 assert.equal(await frame.evaluate(()=>Object.keys(archiveEntries).length),0);
 assert.equal(await frame.evaluate(()=>localStorage.getItem('wrongNumber.caseFiles.v1')),null);
 assert.equal(await frame.evaluate(()=>caseNight),1)
 await frame.evaluate(()=>{saved=Math.max(caseTarget,5);finish(true)})
 await frame.waitForFunction(()=>caseNight===2&&mode!=='end',null,{timeout:12000})
 assert.equal(await frame.evaluate(()=>nightTool),'lamp')
 assert.equal(await frame.evaluate(()=>localStorage.getItem(lockerKey)),null)
 await stream.close();
 assert.deepEqual(errors,[]);
 console.log('PASS: 800 deterministic plans, legacy replay parity, alert/lock/breach, archive, seven-night progression, livestream warning/voting/restart and no persisted live state.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
