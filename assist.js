/* CA assistant (28 Dec 2026): the live AI helper in the new app. One file: button, panel, styles, languages.
   Reads and answers come from the Edge Function ca-assist. A fix is a card with two ready answers; on Yes the app saves with
   the person's own sign-in through the same Apps Script functions as the normal screens (gas() in v3.html). */
(function(){
"use strict";
const C3=window.CA3||{}, SRV=C3.s||"play"; /* v3.html says which site this is: play or live */
const URL_=(C3.fnBase||"https://wjmxczrwkmgvyjapwkqc.supabase.co/functions/v1/").replace(/\/*$/,"/")+"ca-assist", K="ca3.assist"+(SRV==="play"?"":"."+SRV), NAME="Ask";
if(typeof session!=="function"||typeof ticket!=="function"||typeof gas!=="function") return; /* not inside v3 */
const h=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const t3=(en,ms,zh)=>`${h(en)}<span class="t3">${h(ms)} · ${h(zh)}</span>`;
const uid=()=>crypto.randomUUID?crypto.randomUUID():"10000000-1000-4000-8000-100000000000".replace(/[018]/g,c=>(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16));
const css=document.createElement("style"); css.textContent=`
#caB{position:fixed;right:max(14px,calc(50vw - 266px));bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:14;min-height:0;height:52px;padding:0 18px 0 14px;border-radius:26px;gap:8px;flex-wrap:nowrap;font-size:16px;box-shadow:0 8px 20px -8px rgba(43,27,30,.5)}
@media(min-width:900px){#caB{right:max(24px,calc(50vw - 640px))}}
#caB svg{width:24px;height:24px;flex:none}#caB i{position:absolute;top:-6px;right:-4px;min-width:23px;height:23px;padding:0 6px;border-radius:12px;background:var(--gold);color:#3a2408;font:700 13px/23px var(--body);text-align:center}
#caB.sm{width:52px;padding:0}#caB.sm span{display:none}
body.caPad main{padding-bottom:calc(160px + env(safe-area-inset-bottom,0px))}
#caP{position:fixed;inset:0;z-index:50;background:var(--ground);display:flex;flex-direction:column;height:100dvh}
#caP[hidden]{display:none}
#caP .top{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px;border-bottom:1px solid var(--line);background:var(--paper)}
#caP .top,#caP .bar,#caP .log>*{width:100%}#caP .in{max-width:560px;margin:0 auto;width:100%}
#caP .top .in{display:flex;align-items:center;gap:8px}#caP h2{flex:1;margin:0;font:700 24px/1.05 var(--display)}
#caP .top button{min-height:44px;padding:0 14px;font-size:14px;box-shadow:none}
#caP .log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:14px 16px}
#caP .me,#caP .ai{max-width:88%;width:fit-content!important;padding:10px 14px;border-radius:18px;margin:0 0 10px;overflow-wrap:anywhere}
#caP .me{background:var(--accent);color:#fff;margin-left:auto;border-bottom-right-radius:6px;white-space:pre-wrap}
#caP .ai{background:var(--paper);border:1.5px solid var(--cline);border-bottom-left-radius:6px}
#caP .ai p{margin:0 0 8px}#caP .ai p:last-child{margin:0}#caP .ai ol,#caP .ai ul{margin:0 0 8px;padding-left:22px}#caP .ai li{margin:3px 0}
#caP .wait{color:var(--muted);font-size:14px;margin:0 0 10px;display:flex;align-items:center;gap:8px}
#caP .wait::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--accent);animation:caw 1s infinite alternate}@keyframes caw{to{opacity:.25}}
@media (prefers-reduced-motion:reduce){#caP .wait::before{animation:none}}
#caP .fix{border-color:var(--gold-sh);box-shadow:0 3px 0 var(--gold)}#caP .fix h3{font:700 20px/1.15 var(--display);letter-spacing:0;text-transform:none;color:var(--ink);margin:0 0 6px}
#caP .fix .bt{display:grid;gap:10px;margin-top:12px}#caP .fix button{width:100%}
#caP .pb{display:flex;align-items:center;gap:10px;width:100%;text-align:left;justify-content:flex-start;background:var(--warn-bg);color:#5a3a06;border-radius:14px;box-shadow:none;font-weight:500;font-size:15px;line-height:1.35;padding:11px 12px;margin:8px 0;flex-wrap:nowrap}
#caP .pb.bad{background:var(--bad-bg);color:#5e140c}#caP .pb span{flex:1;min-width:0}#caP .pb b .t3{text-align:right}#caP .pb span .t3{text-align:left}#caP .pb b{flex:none;font-size:14px;text-decoration:underline;text-underline-offset:3px}
#caP div.pb button{min-height:44px;padding:0 12px;font-size:14px;flex:none}
#caP .qs{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}#caP .qs button{min-height:44px;font-size:14px;font-weight:500;padding:6px 14px;box-shadow:none}
#caP .bar{background:var(--paper);border-top:1px solid var(--line);padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px))}
#caP .bar .in{display:flex;gap:8px;align-items:flex-end}
#caP textarea{flex:1;min-width:0;font:16px/1.35 var(--body);min-height:50px;max-height:130px;padding:13px 14px;border:1.5px solid var(--line);border-radius:14px;background:var(--ground);color:var(--ink);resize:none}
#caP button:focus-visible,#caP textarea:focus-visible,#caB:focus-visible{outline:3px solid var(--gold-sh);outline-offset:2px}`;
document.head.appendChild(css);

const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="currentColor"/><circle cx="7.5" cy="10.5" r="1.4" fill="#7b1c2b"/><circle cx="12" cy="10.5" r="1.4" fill="#7b1c2b"/><circle cx="16.5" cy="10.5" r="1.4" fill="#7b1c2b"/></svg>';
let B=null,P=null,ST=null,stAt=0,busy=false,chat=null,items=[],who="",startErr="";
const LOG=()=>P.querySelector(".log .in"), scroll=()=>{const l=P.querySelector(".log"); l.scrollTop=l.scrollHeight;};
/* the open chat is kept on this phone for this person, for 12 hours */
const keep=()=>{try{sessionStorage.setItem(K,JSON.stringify({who,chat,at:Date.now(),items:items.slice(-40)}))}catch(e){}};
function recall(){ const s=session()||{}; who=String(s.name||""); try{const v=JSON.parse(sessionStorage.getItem(K)||"null"); if(v&&v.who===who&&Date.now()-v.at<12*3600e3){chat=v.chat;items=v.items||[];return;}}catch(e){} chat=uid(); items=[]; }

/* give up on an answer that takes too long, so the person is never left waiting */
const soonOr=(p,ms,stop)=>{let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>{no(new Error("slow"));if(stop)stop();},ms);})]).finally(()=>clearTimeout(t));};
async function post(fn,a,again){
  const t=await soonOr(ticket(!!again),45000), ac=new AbortController(), r=await soonOr(fetch(URL_,{method:"POST",signal:ac.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({s:SRV,fn,a:a||{},t})}),25000,()=>ac.abort());
  if((r.headers.get("content-type")||"").includes("ndjson")) return r;
  const j=await r.json(); if(!j.ok){ if(/sign in/i.test(j.error||"")&&!again) return post(fn,a,true); throw new Error(j.error||"Error"); } return j.data;
}
const say=e=>e&&e.message==="signin"?"Please sign in first. · Sila log masuk dahulu. · 请先登录。":e&&e.message==="slow"?"The assistant is slow right now. Nothing was saved. Try again, or use the normal screens. · Pembantu lambat sekarang. Tiada apa disimpan. Cuba lagi. · 助手现在很慢，没有保存任何内容。请再试一次。":/fetch|network|load failed/i.test(e&&e.message||"")?"No internet right now. · Tiada internet sekarang. · 现在没有网络。":(e&&e.message)||"Please try again.";

/* plain text → safe HTML: **bold**, [link](#screen), numbered and dashed lines */
const OK_GO=/^#(prep|recipes(\/[pc]\/[A-Za-z0-9-]{1,20}(\/[\d.]*)?)?|delivery|hq|bills|outlets(\/[a-z]{2,6}(\/\d{4}-\d\d-\d\d)?)?|job\/(opening\/(eq|display|deliveries)|closing\/(eq|count)))$/;
const inl=s=>h(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\[([^\]]+)\]\((#[^)\s]+)\)/g,(m,a,b)=>OK_GO.test(b)?`<a href="${b}" data-go="1">${a}</a>`:a);
function md(s){ let out="",list=""; const end=()=>{if(list){out+=`</${list}>`;list="";}};
  for(const ln of String(s).split("\n")){ const o=/^\s*(\d+)[.)]\s+(.*)/.exec(ln), u=/^\s*[-•]\s+(.*)/.exec(ln);
    if(o||u){ const k=o?"ol":"ul"; if(list!==k){end();out+=o?`<ol start="${+o[1]}">`:"<ul>";list=k;} out+=`<li>${inl(o?o[2]:u[1])}</li>`; } else if(ln.trim()){ end(); out+=`<p>${inl(ln)}</p>`; } }
  end(); return out; }

function hello(){
  const p=(ST&&ST.problems)||[], qs=ST&&ST.office?["What needs me today?","Are last week's bills done?","Which orders are not delivered?"]:["What is not done yet today?","Kenapa kena buat banyak hari ini?","送货单怎么改？"];
  return `<div class="card"><h2>${t3("What is the problem?","Apa masalahnya?","有什么问题？")}</h2>
    <div class="sub">Ask in English, Malay or Chinese. I check the app's live data and help you fix it.</div>
    ${startErr?`<p class="err">${h(startErr)}</p>`:!ST?'<div class="skel"></div><div class="skel"></div>':p.length?`<h3>Open now · Belum selesai · 未完成</h3>${p.map((x,i)=>x.caseId?`<div class="pb bad"><span>${h(x.text)}</span><button type="button" data-solve="${h(x.caseId)}">${t3("Solved","Selesai","已解决")}</button></div>`:`<button type="button" class="pb ${x.bad?"bad":""}" data-p="${i}"><span>${h(x.text)}${x.tr?`<span class="t3">${h(x.tr)}</span>`:""}</span><b>${t3("Fix","Baiki","解决")}</b></button>`).join("")}`:`<p>${t3("Nothing is waiting.","Tiada yang tertunggak.","没有待处理的事。")}</p>`}
    <div class="qs">${qs.map(q=>`<button type="button" class="ghost" data-q="${h(q)}">${h(q)}</button>`).join("")}</div></div>`;
}
const TR=[[/^Mark delivered/,"Tanda sudah hantar · 标记已送达"],[/^Save colour check/,"Simpan semakan warna · 保存颜色核对"],[/^Send .* to Bukku/,"Hantar ke Bukku · 发送到 Bukku"],[/bill now$/,"Buat bil sekarang · 现在开账单"]];
function cardHtml(x,i){ const c=x.c, done=x.st;
  return `<div class="card fix"><h3>${h(c.title)}</h3>${(TR.find(r=>r[0].test(c.title))||[])[1]?`<div class="sub">${h(TR.find(r=>r[0].test(c.title))[1])}</div>`:""}${c.lines.map(l=>`<div class="sub">${h(l)}</div>`).join("")}
    ${done==="saving"?`<p class="wait" style="margin:12px 0 0">Saving…</p>`:done?`<p style="margin:12px 0 0"><span class="pill ${done==="done"?"ok":done==="no"?"":"bad"}">${done==="done"?"Saved · Disimpan · 已保存":done==="no"?"Not saved · Tidak disimpan · 未保存":"Did not save · Gagal · 保存失败"}</span>${x.msg?` ${h(x.msg)}`:""}</p>`
    :`<div class="bt"><button type="button" data-y="${i}">${t3(c.yes,"Ya","是")}</button><button type="button" class="ghost" data-n="${i}">${t3(c.no,"Tidak","不是")}</button></div>`}</div>`; }
function draw(){ if(!P)return;
  LOG().innerHTML=hello()+items.map((x,i)=>x.k==="q"?`<div class="me">${h(x.t)}</div>`:x.k==="a"?(x.t?`<div class="ai">${md(x.t)}</div>`:""):x.k==="e"?`<div class="ai"><p class="err" style="margin:0">${h(x.t)}</p>${x.q&&i===items.length-1?`<p style="margin:10px 0 0"><button type="button" class="ghost" data-q="${h(x.q)}">${t3("Try again","Cuba lagi","再试一次")}</button></p>`:""}</div>`:x.k==="w"?`<div class="wait">${h(x.t)}</div>`:cardHtml(x,i)).join("");
  P.querySelector("#caS").disabled=busy; P.querySelector("#caN").hidden=!items.length; }

async function start(force){ if(!force&&ST&&Date.now()-stAt<120000) return; const me=who;
  try{ const d=await post("start"); if(me!==who) return; ST=d; stAt=Date.now(); startErr=""; }catch(e){ if(!ST) startErr=say(e); }
  badge(); if(P&&!P.hidden&&!busy){ const l=P.querySelector(".log"), y=l.scrollTop; draw(); l.scrollTop=y; } }
function badge(){ if(!B)return; const n=ST?ST.problems.filter(x=>x.bad).length:0, i=B.querySelector("i"); i.hidden=!n; i.textContent=n; B.setAttribute("aria-label","Ask the assistant"+(n?`, ${n} urgent`:"")); }

async function send(q){ q=String(q||"").trim(); if(!q||busy) return; busy=true;
  items.push({k:"q",t:q}); const w={k:"w",t:"Looking…"}; items.push(w); let cur=null; draw(); scroll();
  const paint=()=>{draw();scroll();};
  try{ const r=await post("chat",{q,chat,screen:location.hash||"#prep"}); if(!r.body) throw new Error("Please try again.");
    const rd=r.body.getReader(), dec=new TextDecoder(); let buf="",ended=false;
    const line=s=>{ if(!s.trim()) return; const x=JSON.parse(s), wi=()=>items.indexOf(w);
      if(x.d){ if(!cur){ if(!x.d.trim()) return; cur={k:"a",t:""}; items.splice(wi(),0,cur); } cur.t+=x.d; w.t=""; }
      else if(x.s){ w.t=x.s; }
      else if(x.card){ items.splice(wi(),0,{k:"c",c:x.card}); cur=null; }
      else if(x.error) throw new Error(x.error); else if(x.end) ended=true; };
    for(;;){ const {done,value}=await soonOr(rd.read(),75000,()=>rd.cancel().catch(()=>{})); buf+=dec.decode(value||new Uint8Array(),{stream:!done}); let i; while((i=buf.indexOf("\n"))>=0){ line(buf.slice(0,i)); buf=buf.slice(i+1); } paintSoon(paint); if(done) break; }
    if(!ended) throw new Error("The answer was cut off. Please ask again.");
  }catch(e){ items.push({k:"e",t:say(e),q}); }
  const i=items.indexOf(w); if(i>=0) items.splice(i,1); busy=false; keep(); draw(); scroll();
}
let pt=0; function paintSoon(f){ if(pt) return; pt=requestAnimationFrame(()=>{pt=0; if(busy) f();}); }

/* a tap on a card. The server gives the exact save only once; the save itself uses this person's own sign-in. */
async function tap(i,yes){ const x=items[i]; if(!x||x.st||busy) return;
  if(!yes){ x.st="no"; keep(); draw(); post("confirm",{id:x.c.id,no:true}).catch(()=>{}); return; }
  busy=true; x.st="saving"; draw(); let taken=false;
  try{ const s=session(); if(!s) throw new Error("signin"); const d=await post("confirm",{id:x.c.id}); taken=true;
    const r=await soonOr(gas(d.fn,[s.t,...d.args]),90000); x.st="done"; x.msg=(r&&r.msg)||""; }
  catch(e){ x.st="failed"; x.msg=taken&&/^slow$|fetch|network|load failed|JSON|no signal|too long/i.test(e.message||"")?"No answer from the server. Check the screen before you try again. · Tiada jawapan. Semak skrin dahulu sebelum cuba lagi. · 服务器没有回应，再试之前请先查看页面。":say(e); }
  if(taken) await post("result",{id:x.c.id,ok:x.st==="done",msg:x.msg}).catch(()=>{});
  busy=false; keep(); draw(); scroll();
  if(x.st==="done"){ refresh(); start(true); if(/colour check/i.test(x.c.title)) send("The colour check is saved. What is next for this order?"); }
}
/* show the new state on the screen behind, but never wipe a form someone is filling in */
function refresh(){ try{ if(typeof route==="function"&&/^#?(prep|delivery|bills|outlets)?($|\/)/.test(location.hash)&&!document.querySelector("#main input,#main select,#main textarea")) route(); }catch(e){} }

function build(){ P=document.createElement("div"); P.id="caP"; P.hidden=true; P.setAttribute("role","dialog"); P.setAttribute("aria-modal","true"); P.setAttribute("aria-label","Assistant");
  P.innerHTML=`<div class="top"><div class="in"><h2>Assistant</h2><button type="button" class="ghost" id="caN" hidden>${t3("New chat","Baru","新对话")}</button><button type="button" class="ghost" id="caX">${t3("Close","Tutup","关闭")}</button></div></div>
    <div class="log" aria-live="polite"><div class="in"></div></div>
    <form class="bar"><div class="in"><textarea id="caT" rows="1" maxlength="1500" aria-label="Type your question" placeholder="Type · Taip · 输入"></textarea><button id="caS">${t3("Send","Hantar","发送")}</button></div></form>`;
  document.body.appendChild(P);
  const T=P.querySelector("#caT"), go=()=>{ const v=T.value; if(!v.trim()||busy) return; T.value=""; T.style.height=""; send(v); };
  T.oninput=()=>{T.style.height="auto";T.style.height=Math.min(130,T.scrollHeight+3)+"px";};
  T.onkeydown=e=>{ if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&matchMedia("(hover:hover)").matches){e.preventDefault();go();} };
  P.querySelector("form").onsubmit=e=>{e.preventDefault();go();};
  P.querySelector("#caX").onclick=()=>hide(); P.querySelector("#caN").onclick=()=>{ if(busy) return; chat=uid(); items=[]; keep(); draw(); start(true); };
  P.addEventListener("keydown",e=>{ if(e.key==="Escape") hide(); });
  P.addEventListener("click",async e=>{ const b=e.target.closest("[data-p],[data-q],[data-y],[data-n],[data-solve],[data-go]"); if(!b) return; const d=b.dataset;
    if(d.go){ hide(true); return; }
    if(d.p!=null) return send(ST.problems[+d.p].ask); if(d.q) return send(d.q); if(d.y!=null) return tap(+d.y,true); if(d.n!=null) return tap(+d.n,false);
    if(d.solve){ b.disabled=true; try{ await post("solve",{id:d.solve}); await start(true); }catch(x){ b.disabled=false; b.textContent="Try again"; } } });
}
/* the phone's Back button closes the panel instead of leaving the screen */
function show(){ if(!P) build(); if(!P.hidden) return; if((session()||{}).name!==who||!chat){ ST=null; recall(); } P.hidden=false; document.body.style.overflow="hidden"; draw(); if(items.length) scroll(); start(); history.pushState({ca:1},""); if(matchMedia("(hover:hover)").matches) P.querySelector("#caT").focus(); else P.querySelector("#caX").focus(); }
function shut(){ if(!P||P.hidden) return; P.hidden=true; document.body.style.overflow=""; if(B&&!B.hidden) B.focus(); }
function hide(link){ if(!P||P.hidden) return; shut(); if(!link&&history.state&&history.state.ca) history.back(); }
addEventListener("popstate",()=>shut());

function look(){ const s=session(), on=!!(s&&s.t)&&!document.querySelector("#main #pin"), form=/^#job\//.test(location.hash);
  if(!B){ B=document.createElement("button"); B.type="button"; B.id="caB"; B.innerHTML=`${ICON}<span>${NAME}</span><i hidden></i>`; B.onclick=show; document.body.appendChild(B); }
  if(!s&&P&&!P.hidden) shut(); if(!s){ ST=null; chat=null; who=""; items=[]; }
  B.hidden=!on; B.style.display=on?"":"none"; B.classList.toggle("sm",form); document.body.classList.toggle("caPad",on);
  if(on&&!chat) recall(); if(on) start(); }
let lt=0; const soon=()=>{clearTimeout(lt);lt=setTimeout(look,150);};
new MutationObserver(soon).observe(document.querySelector("#main"),{childList:true}); addEventListener("hashchange",soon); look();
})();
