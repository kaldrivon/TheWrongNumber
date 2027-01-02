const vm=require('vm'),fs=require('fs');
const chatMode=process.argv.includes('--chat'),hostMode=process.argv.includes('--host');const code=fs.readFileSync(require('path').join(__dirname,'..','live-crown.html'),'utf8').match(/<script>([\s\S]+)<\/script>/)[1];
let now=0;let map=new Map(),uid=0,timers=[],intervalFn;const errors=[];
class Element{
 constructor(id=''){this.id=id;this.dataset={};this.style={setProperty(){}};this.values=new Set();this.classList={add:(...x)=>x.forEach(a=>this.values.add(a)),remove:(...x)=>x.forEach(a=>this.values.delete(a)),toggle:(x,b)=>b?this.values.add(x):this.values.delete(x),contains:x=>this.values.has(x)};this.children=[];this.disabled=false;this.paused=true;this._html='';this.textContent='';}
 set innerHTML(s){this._html=s;for(const m of s.matchAll(/id="([^"]+)"/g))if(!map.has(m[1]))map.set(m[1],new Element(m[1]));}
 get innerHTML(){return this._html}
 append(e){this.children.push(e);if(e.id)map.set(e.id,e)}
 remove(){map.delete(this.id)}
 addEventListener(){}setAttribute(){}getContext(){return null}
 play(){this.paused=false;return Promise.resolve()} pause(){this.paused=true}
 querySelectorAll(sel){if(sel.includes('data-choice'))return [];if(sel.includes('data-act')){return [...this._html.matchAll(/<button([^>]*data-act="(\d+)"[^>]*)>([\s\S]*?)<\/button>/g)].map(m=>{let e=new Element();e.dataset={act:m[2]}; e.disabled=/\bdisabled\b/.test(m[1]);e.textContent=m[3].replace(/<[^>]*>/g,'');return e}).filter(e=>!sel.includes(':not(:disabled)')||!e.disabled)}return []}
}
for(const id of ['game','scene','hud','dialogue','art','notification'])map.set(id,new Element(id));
const doc={documentElement:new Element(),body:new Element(),getElementById:id=>map.get(id)||null,createElement:()=>new Element(),querySelectorAll:()=>[],addEventListener(){}};
const ctx={document:doc,window:{addEventListener(){}},location:{search:'?test=1&speed=8&vote=8'+(hostMode?'&host=1':process.argv.includes('--idle')||chatMode?'':'&demo=1'),hash:chatMode||hostMode?'#ssn=fixture':'',hostname:'localhost'},performance:{now:()=>now},URLSearchParams,WebSocket:class{constructor(){this.readyState=1}close(){this.readyState=3}},Image:class{decode(){return Promise.resolve()}},console:{error:(...x)=>errors.push(x.join(' ')),log:console.log},setTimeout:(fn,t)=>{timers.push({fn,at:now+t,id:++uid});return uid},clearTimeout:id=>{timers=timers.filter(x=>x.id!==id)},setInterval:fn=>{intervalFn=fn},requestAnimationFrame:()=>++uid,cancelAnimationFrame:()=>{},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},Date,Math};
vm.createContext(ctx);vm.runInContext(code,ctx);
function advanceTime(){now+=1500;const due=timers.filter(t=>t.at<=now);timers=timers.filter(t=>t.at>now);due.forEach(x=>x.fn());}
(async()=>{
 await Promise.resolve();await Promise.resolve();await Promise.resolve();await Promise.resolve();
 const test=ctx.window.crownTest;
 if(hostMode){
  // The host mode must not pretend to receive votes, and must not progress without a real choice.
  const seekPrompt=()=>{for(let i=0;i<500;i++){advanceTime();let d=test.inspect();if(d.poll)return d;if(d.view==='tournament')test.hostArrow();test.fast()}throw Error('Host prompt never arrived')};
  let d=seekPrompt();if(!d.poll.waitingHost||d.poll.counts.some(Boolean))throw Error('Expected a genuine idle host prompt');
  const first=d.poll.labels[d.poll.defaultIndex];const m=d.month;now+=120000;test.tick();
  if(!test.inspect().poll?.waitingHost||test.inspect().month!==m)throw Error('Host prompt timed out');
  test.hostChoice(d.poll.defaultIndex);if(!test.inspect().caption.startsWith('The host decrees: '+first))throw Error('Host choice not acknowledged');
  d=seekPrompt();if(!d.poll.waitingHost)throw Error('Expected a second host prompt');
  test.receive({type:'tiktok',userid:'viewer1',chatmessage:'1'});test.receive({type:'tiktok',userid:'viewer1',chatmessage:'2'});
  if(test.inspect().poll.waitingHost||test.inspect().poll.counts[0]!==1||test.inspect().poll.counts.slice(1).some(Boolean))throw Error('Live chat did not activate or duplicate vote accepted');
  test.fast();if(!test.inspect().caption.startsWith('The people decree: '))throw Error('Real vote did not determine outcome');
  d=seekPrompt();if(d.poll.waitingHost)throw Error('Active chat should offer a timed audience vote');
  now+=9000;test.tick();if(!test.inspect().poll?.waitingHost)throw Error('A zero-ballot vote must wait for a host decision, not autoplay');
  test.hostChoice(test.inspect().poll.defaultIndex);
  // Simulate an active host over several complete campaigns, while chat drops inactive.
  now+=95000;let openings=new Set(),hostChoices=0;
  for(let i=0;i<30000&&test.inspect().finished<12;i++){advanceTime();d=test.inspect();if(d.state?.opening)openings.add(d.state.opening);if(d.poll?.waitingHost){test.hostChoice(d.poll.defaultIndex);hostChoices++}else if(d.view==='tournament')test.hostArrow();test.fast()}
  d=test.inspect();console.log('Host wait and real audience vote verified:',{hostChoices,reigns:d.finished,openings:openings.size,acceptedVotes:d.totalVotes,errors});
  if(d.finished<12||openings.size<2||hostChoices<20||d.totalVotes!==1||errors.length)process.exit(1);return;
 }
 if(chatMode){if(test.inspect().chatActive)throw Error('Idle chat should not be active');test.receive({type:'tiktok',userid:'reader',chatmessage:'Hello!'});if(!test.inspect().chatActive)throw Error('Chat did not activate');now+=91000;if(test.inspect().chatActive)throw Error('Chat activity failed to expire');test.receive({type:'tiktok',userid:'reader',chatmessage:'Hello again!'});console.log('Chat inactivity, activation and 90-second expiry verified.');}
 let counts={},labels=new Set(),record=[],voted=false,previous=0,events=0,winner=null,confirmed=false;
 for(let i=0;i<40000;i++){
  advanceTime();if(chatMode&&i%20===0)test.receive({type:'tiktok',userid:'reader',chatmessage:'Hello!'});let d=test.inspect();
  if(d.poll&&!voted){const r=test.receive;r({data:{type:'tiktok',userid:'a',chatmessage:'2'}});r({data:{type:'tiktok',userid:'a',chatmessage:'1'}});r({content:{type:'tiktok',userid:'b',chatmessage:'2'}});r({type:'youtube',userid:'c',chatmessage:'1'});let v=test.inspect().poll;if(v.counts[1]!==2||v.counts[0]!==0)throw Error(JSON.stringify(v));console.log('vote fixture',v);winner=v.labels[1];voted=true}
  if(d.poll&&voted&&process.argv.includes('--random-votes')&&!winner){test.receive({type:'tiktok',userid:'RandomChat',chatmessage:String(1+Math.floor(Math.random()*d.poll.counts.length))})} if(d.poll){labels.add(d.poll.labels.join(' / '));if(d.view==='event')events++}
  test.fast();d=test.inspect();if(winner&&d.caption.includes('The people decree: '+winner)){confirmed=true;winner=null}counts[d.view]=(counts[d.view]||0)+1;
  if(d.finished>previous){record.push({reign:d.reign,profile:d.state.profile,won:d.wins>(record.at(-1)?.total||0),total:d.wins,lands:Object.values(d.state.owners).filter(x=>x==='you').length,claim:d.state.legit,battles:d.state.won,oaths:d.state.oaths.filter(x=>x.status==='honored').length});previous=d.finished}
  if(d.finished>=60)break;
 }
 console.log('scenes',counts,'poll types',labels.size,'event polls',events,'errors',errors.slice(0,8));
 console.log('result',record.length,'reigns',record.at(-1)?.total,'crowns',record.slice(0,12));
 if(errors.length||record.length<60||(process.argv.includes('--idle')?(voted||events||labels.size):(events===0||!voted||!confirmed)))process.exit(1);
})();
