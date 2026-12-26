// The direct line between phone and big screen (WebRTC, home network only, no outside helper servers).
// Online the two find each other over a short-lived channel of the DanceCoach database service (Supabase Realtime).
// Nothing is stored there, and videos never pass through it. The key is meant to be public. In the draft serve.js does this job.
const SITE='https://dancecoach.fameapp.cloud',RT='wss://wqozvgporkfffrpkakhb.supabase.co/realtime/v1/websocket?vsn=1.0.0&apikey=sb_publishable_CJzwb5oBUL3SbX8uxWI9sQ_fpN3uXM1';
const AZ='ABCDEFGHJKMNPQRSTUVWXYZ23456789',rnd=n=>crypto.getRandomValues(new Uint8Array(n)),rooms=new Map();
const newCode=()=>{let s='';while(s.length<8)for(const b of rnd(16))if(b<248&&s.length<8)s+=AZ[b%31];return s};
const fail=why=>Object.assign(new Error(why),{why});
// One side of a meeting. The code names the channel; the screen takes only the first phone that knocks.
function room(code,side){
  return new Promise((ready,no)=>{const ws=new WebSocket(RT),topic='realtime:bigscreen-'+code;let n=0,beat,up=false;
    const push=(event,payload,t=topic)=>{if(ws.readyState===1)ws.send(JSON.stringify({topic:t,event,payload,ref:String(++n)}))};
    const r={code,side,key:side==='phone'?newCode()+newCode():null,q:[],wait:null,gone:false,say:m=>push('broadcast',{type:'broadcast',event:'m',payload:{...m,from:side}}),
      wake(){const w=r.wait;r.wait=null;w?.()},close(){if(r.gone)return;r.gone=true;clearInterval(beat);setTimeout(()=>ws.close(),200);r.wake()}};
    const late=setTimeout(()=>{ws.close();no(fail('failed'))},8000);
    ws.onopen=()=>push('phx_join',{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}});
    ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.topic!==topic)return;
      if(m.event==='phx_reply'&&!up){clearTimeout(late);if(m.payload?.status!=='ok')return no(fail('failed'));up=true;beat=setInterval(()=>push('heartbeat',{},'phoenix'),25000);return ready(r)}
      const d=m.event==='broadcast'&&m.payload?.payload;if(!d||d.from===side)return;
      if(side==='screen'&&d.t==='hello'&&typeof d.key==='string'){if(!r.key)r.key=d.key;if(d.key===r.key)r.say({t:'ok',key:d.key});return}
      if(d.key!==r.key)return;
      if(d.t==='ok'){r.ok?.();return}if(d.t==='msg'&&r.q.length<8)r.q.push(d.msg);if(d.t==='end')r.close();r.wake()};
    ws.onclose=()=>{clearTimeout(late);if(!up)no(fail('failed'));r.close()}});
}
const online=async(a,b)=>{
  if(a==='new'){const r=await room(newCode(),'screen');rooms.set(r.code,r);return{id:r.code,key:'screen',code:r.code,life:3*60e3,phone:null}}
  if(a==='join'){const r=await room(b.code,'phone');const met=await new Promise(ok=>{let k=0;const go=()=>r.say({t:'hello',key:r.key}),t=setInterval(()=>++k>5?done(false):go(),1000),done=v=>{clearInterval(t);r.ok=null;ok(v)};r.ok=()=>done(true);go()});
    if(!met){r.close();throw fail('code')}rooms.set(r.code,r);return{id:r.code,key:'phone'}}
  const r=rooms.get(b.id);if(!r)throw fail('ended');
  if(a==='send'){r.say({t:'msg',key:r.key,msg:b.msg});return{}}
  if(a==='poll'){if(!r.q.length&&!r.gone){r.wake();await new Promise(ok=>{const t=setTimeout(ok,15000);r.wait=()=>{clearTimeout(t);ok()}})}if(r.gone&&!r.q.length)throw fail('ended');return{msgs:r.q.splice(0)}}
  if(a==='end'){if(r.key)r.say({t:'end',key:r.key});rooms.delete(b.id);r.close();return{}}
  throw fail('failed');
};
const post=async(a,b={})=>{if(String(globalThis.BIG||location.href).startsWith(SITE))return online(a,b);const r=await fetch((globalThis.BIG||'')+'/pair/'+a,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.why||'failed'),{why:j.why||'failed'});return j};
const settled=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=setTimeout(ok,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})});
export {post};
export async function connect(me,phone,{open,msg,closed,live}){
  const pc=new RTCPeerConnection({iceServers:[]});let ch,done=false,up=false,away;
  const end=(tell=true)=>{if(done)return;done=true;clearTimeout(away);if(tell&&ch?.readyState==='open')try{ch.send('{"k":"bye"}')}catch{}setTimeout(()=>pc.close(),150);post('end',me).catch(()=>{});closed?.(up)};
  const use=c=>{ch=c;c.binaryType='arraybuffer';c.bufferedAmountLowThreshold=1<<20;c.onopen=()=>{up=true;setTimeout(()=>post('end',me).catch(()=>{}),3000);open(api)};c.onmessage=e=>{if(typeof e.data==='string'){const m=JSON.parse(e.data);if(m.k==='bye')return end(false);if(m.k==='sdp')return void turn(m.d).catch(console.error);msg(m)}else msg(null,e.data)};c.onclose=()=>end(false)};
  pc.onconnectionstatechange=()=>{clearTimeout(away);const s=pc.connectionState;if(s==='failed'||s==='closed')end(false);if(s==='disconnected')away=setTimeout(()=>end(false),6000)};
  // The camera joins the open line later; offer and answer travel over the line itself, not over the server.
  let sender;const turn=async d=>{await pc.setRemoteDescription(d);if(!phone){await pc.setLocalDescription(await pc.createAnswer());ch.send(JSON.stringify({k:'sdp',d:pc.localDescription}))}};
  pc.ontrack=e=>live?.(new MediaStream([e.track]));
  const api={end,async live(track){if(done)return;if(sender)return sender.replaceTrack(track);if(!track)return;sender=pc.addTransceiver(track,{direction:'sendonly'}).sender;await pc.setLocalDescription(await pc.createOffer());ch.send(JSON.stringify({k:'sdp',d:pc.localDescription}))},send:m=>{if(ch?.readyState==='open')ch.send(JSON.stringify(m))},
    async file(blob,seen,stop){for(let i=0;i<blob.size;i+=65536){if(done||stop?.())return false;if(ch.bufferedAmount>4<<20)await new Promise(ok=>{const t=setInterval(()=>{if(done||ch.bufferedAmount<=1<<20){clearInterval(t);ok()}},20)});if(done)return false;ch.send(await blob.slice(i,i+65536).arrayBuffer());seen?.(Math.min(1,(i+65536)/blob.size))}return true}};
  const fit=async d=>{await pc.setLocalDescription(d);await settled(pc);await post('send',{...me,msg:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})};
  if(phone){use(pc.createDataChannel('fame',{ordered:true}));await fit(await pc.createOffer())}else pc.ondatachannel=e=>use(e.channel);
  (async()=>{while(!done&&!up){let r;try{r=await post('poll',me)}catch(e){if(!up)end(false);return}
    for(const m of r.msgs){await pc.setRemoteDescription(m);if(!phone)await fit(await pc.createAnswer())}}})();
  if(phone)setTimeout(()=>{if(!up)end(false)},20000);
  return api;
}
