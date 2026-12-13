// 訊息提示：type = 'success' | 'error' | 'info'（錯誤用 role="alert"，其餘用 role="status"）
function setNotice(el, msg, type){
  if(!el) return;
  el.classList.remove('is-error','is-success','is-info');
  if(msg && type) el.classList.add('is-'+type);
  el.setAttribute('role', type==='error' ? 'alert' : 'status');
  el.textContent = msg;
}

// 手機版導覽列
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");
if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(opened));
  });
}

// 遊戲區：選擇關卡、顯示放大預覽、再玩一次與返回關卡。
const gameLevels = {
  lv1: {
    level: "LV.1 入門", shortLevel: "LV.1", title: "數字方塊", image: "assets/game-screens/lv1-number-blocks.webp",
    alt: "九宮格數字方塊，依序點擊數字", intro: "依照數字順序點擊方塊，從簡單的觀察開始，練習專注力與反應速度。",
    steps: ["依序挑戰 2×2、3×3、4×4、5×5 四種尺寸，全部完成才算一次成績。", "數字會隨機排列。", "從數字 1 開始，依序點擊。", "完成 5×5 的最後一個數字即為過關。"],
    note: ""
  },
  lv2: {
    level: "LV.2 進階", shortLevel: "LV.2", title: "數字尋寶", image: "assets/game-screens/lv2-number-circle.webp",
    alt: "圓形排列的 1 至 8 數字按鈕", intro: "在畫面中尋找指定數字，練習視覺搜尋與快速辨識。",
    steps: ["先從內圈開始，依序點擊 1 到 8。", "按完 8 之後，外面會多出一圈 9 到 24。", "繼續依序點擊每個數字。", "完成最後一個數字 24 即為過關。"],
    note: "此圖為 LV2 正式關卡參考畫面；目前先以放大圖片呈現。"
  },
  lv3: {
    level: "LV.3 挑戰", shortLevel: "LV.3", title: "色彩挑戰", image: "assets/game-screens/lv3-color-choice.webp",
    alt: "題目顯示紅色，選擇紅色按鈕的色彩辨識遊戲", intro: "觀察畫面顯示的顏色，選出正確答案，考驗辨色與專注力。",
    steps: ["第 1–10 題：先讀取題目指定的顏色，點擊顏色相同的按鈕。", "第 11–20 題：改成反向題，請選出「不是」該顏色的按鈕。", "兩顆顏色一樣、一顆不一樣時，選那顆不一樣的。", "完成第 20 題即可結束挑戰。"],
    note: "此圖為 LV3 關卡操作參考畫面；目前先以放大圖片呈現。"
  },
  lv4: {
    level: "LV.4 挑戰", shortLevel: "LV.4", title: "數字反應", image: "assets/game-screens/lv4-arithmetic-choice.webp",
    alt: "加法算式與數字選項的數字反應遊戲", intro: "看見題目後快速作答，練習數字辨識與反應速度。",
    steps: ["第 1–10 題：先看清楚算式，從下方選項點出答案。", "第 11–20 題：變成連續加減，例如 3 + 4 − 2。", "答對才會進入下一題。", "完成第 20 題即可查看表現。"],
    note: "此圖為 LV4 關卡操作參考畫面；目前先以放大圖片呈現。"
  },
  lv5: {
    level: "LV.5 進階挑戰", shortLevel: "LV.5", title: "色字挑戰", image: "assets/game-screens/lv5-stroop-color-word.webp",
    alt: "史楚普效應色字挑戰：依照題目顏色提示，選擇字體顏色相符的選項", intro: "看清楚題目指定的顏色，再選出字體顏色相符的選項；不要被選項文字內容干擾。",
    steps: ["第 1–10 題：依題目指定的顏色，選出「字體顏色」相符的選項，不要被字義干擾。", "第 11–20 題：字會印成別的顏色，例如「紅」字印成綠色。", "請選出「字的顏色」（綠色），而不是字的意思（紅色）。", "完成第 20 題即可結束挑戰。"],
    note: "LV5 參考史楚普效應：題目顯示「紅色」時，要選字體顏色為紅色的選項；不要選擇字面寫著「紅」、但字體實際是綠色或藍色的選項。"
  }
};

const levelButtons = document.querySelectorAll(".level-card[data-level]");
const detailImage = document.getElementById("detail-image");
const detailImageNote = document.getElementById("image-note");
const detailLevel = document.getElementById("detail-level");
const detailTitle = document.getElementById("detail-title");
const detailIntro = document.getElementById("detail-intro");
const instructionList = document.getElementById("instruction-list");
const gameScreen = document.getElementById("game-screen");
const screenTitle = document.getElementById("screen-title");
const screenLevel = document.getElementById("screen-level");
let selectedLevel = "lv1";

function renderLevel(levelKey) {
  const game = gameLevels[levelKey];
  if (!game) return;
  selectedLevel = levelKey;
  levelButtons.forEach((button) => {
    const active = button.dataset.level === levelKey;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  detailImage.src = game.image;
  detailImage.alt = game.alt;
  detailImageNote.textContent = `${game.shortLevel} 關卡畫面`;
  detailLevel.textContent = game.level;
  detailTitle.textContent = `${game.title}遊戲說明`;
  detailIntro.textContent = game.intro;
  instructionList.replaceChildren(...game.steps.map((step) => {
    const li = document.createElement("li"); li.textContent = step; return li;
  }));
  screenTitle.textContent = `${game.title}｜遊戲畫面`;
  screenLevel.textContent = game.shortLevel;
}

levelButtons.forEach((button) => button.addEventListener("click", () => {
  renderLevel(button.dataset.level);
  gameScreen.hidden = true;
  document.getElementById("game-detail")?.scrollIntoView({ behavior: "smooth", block: "start" });
}));

// 開始、再玩一次、返回關卡：由 game.js 處理。

// 本階段仍為靜態展示；尚未串接會員、成績資料庫與真正的答題邏輯。


// 訪客模式：靜態展示版以 sessionStorage 記錄本次瀏覽的訪客狀態。
document.querySelectorAll("[data-guest-entry]").forEach((link) => {
  link.addEventListener("click", () => {
    try { sessionStorage.setItem("linganGuestMode", "true"); } catch (error) {}
  });
});

// FAQ 詢問表單：目前僅保存在使用者本機瀏覽器，尚未連接客服後端。
const faqForm = document.getElementById("faq-form");
if (faqForm) {
  faqForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(faqForm);
    const entry = { name: formData.get("name"), email: formData.get("email"), question: formData.get("question"), createdAt: new Date().toISOString() };
    try {
      const entries = JSON.parse(localStorage.getItem("linganFaqQuestions") || "[]");
      entries.push(entry);
      localStorage.setItem("linganFaqQuestions", JSON.stringify(entries));
      setNotice(document.getElementById("faq-form-notice"), "問題已保存在這台裝置的瀏覽器中。網站目前尚未連接客服信箱，因此不會自動寄出。", "success");
      faqForm.reset();
    } catch (error) {
      setNotice(document.getElementById("faq-form-notice"), "目前瀏覽器無法儲存問題，請稍後再試。", "error");
    }
  });
}


// 示範登入狀態：會員可查看成績；訪客只可遊玩與瀏覽公開頁面。
(function authDemo(){
  const roleKey='linganRole';
  const role=(()=>{try{return sessionStorage.getItem(roleKey)||'visitor';}catch(e){return 'visitor';}})();
  document.querySelectorAll('[data-member-only]').forEach(el=>{el.hidden=role!=='member';});
  document.querySelectorAll('.nav-links [data-member-only="records"]').forEach(el=>el.remove());   // 導覽列不放「成績紀錄」，會員從右上角按鈕進入
  const authArea=document.querySelector('[data-auth-area]');
  if(authArea && role==='member'){
    authArea.innerHTML='<a class="time-label" href="#time-info" data-time-trigger>◷ 使用時間 00:00</a><span class="member-greeting">你好，會員</span><a class="btn btn-small btn-outline" href="records.html">成績紀錄</a><button class="btn btn-small btn-yellow" type="button" data-logout>登出</button>';
  }
  if(authArea && role==='guest'){
    authArea.innerHTML='<a class="time-label" href="#time-info" data-time-trigger>◷ 使用時間 00:00</a><span class="member-greeting">你好，訪客</span><a class="btn btn-small btn-yellow" href="login.html">會員登入</a><button class="btn btn-small btn-outline" type="button" data-logout>登出</button>';
  }
  document.querySelectorAll('[data-logout]').forEach(btn=>btn.addEventListener('click',()=>{try{sessionStorage.removeItem(roleKey);}catch(e){} location.href='index.html';}));
  document.querySelectorAll('[data-guest-entry]').forEach(link=>link.addEventListener('click',()=>{try{sessionStorage.setItem(roleKey,'guest');}catch(e){}}));
  const loginForm=document.getElementById('login-form');
  if(loginForm){
    const notice=document.getElementById('login-notice');
    if(new URLSearchParams(location.search).has('needMember')) setNotice(notice,'成績紀錄僅提供會員查看，請先登入會員帳號。','info');
    loginForm.addEventListener('submit',e=>{
      e.preventDefault();
      const u=document.getElementById('login-username').value.trim();
      const pw=document.getElementById('login-password').value;
      if(u==='123'&&pw==='123'){
        try{sessionStorage.setItem(roleKey,'member');sessionStorage.removeItem('linganGuestMode');}catch(err){}
        setNotice(notice,'登入成功！即將前往首頁。','success');
        const nx=new URLSearchParams(location.search).get('next'); setTimeout(()=>location.href=(nx&&/^[\w-]+\.html$/.test(nx))?nx:'index.html',450);
      }else{setNotice(notice,'帳號或密碼不正確，請使用測試帳號 123 / 123。','error'); document.getElementById('login-password').focus();}
    });
  }
})();

// 頭像選擇與本機預覽（展示版，不上傳到伺服器）。
(function avatarDemo(){
  const preview=document.getElementById('avatar-preview');
  if(!preview)return;
  document.querySelectorAll('input[name="avatar"]').forEach(r=>r.addEventListener('change',()=>{if(r.checked)preview.src=r.value;}));
  document.getElementById('avatar-upload')?.addEventListener('change',e=>{
    const file=e.target.files?.[0]; if(file){preview.src=URL.createObjectURL(file);document.querySelectorAll('input[name="avatar"]').forEach(r=>r.checked=false);}
  });
  document.getElementById('register-form')?.addEventListener('submit',e=>{
    e.preventDefault(); const f=e.currentTarget; const data=new FormData(f); const pass=data.get('password');
    const regNotice=document.getElementById('register-notice');
    if(!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(String(pass||''))){setNotice(regNotice,'密碼需要至少 8 碼，而且要同時包含數字與英文字母。','error'); f.elements['password']?.focus(); return;}
    if(pass!==data.get('confirmPassword')){setNotice(regNotice,'兩次輸入的密碼不一致，請重新確認。','error'); f.elements['confirmPassword']?.focus(); return;}
    setNotice(regNotice,'註冊資料已完成示範驗證。正式會員資料尚未連接資料庫。','success');
  });
})();

// 留言板：像 Facebook 一樣可以按讚（愛心）、回覆；資料暫存在這台瀏覽器（展示版，尚未連到伺服器）。
(function messageBoard(){
  const list=document.getElementById('comment-list'); if(!list) return;
  const KEY='linganMessageBoard';
  const roleNow=()=>{try{return sessionStorage.getItem('linganRole')||'visitor';}catch(e){return 'visitor';}};
  const loggedIn=()=>roleNow()==='member'||roleNow()==='guest';      // 會員或訪客登入後才能留言、回覆
  const me=()=>({name: roleNow()==='member' ? '會員' : '訪客', avatar:'assets/avatars/grandma.png'});
  const seed=()=>[
    {id:'c1',name:'陽光阿嬤',avatar:'assets/avatars/grandma.png',time:'今天 09:30',text:'今天挑戰了數字方塊，這次比昨天更快了！',likes:12,liked:false,replies:[
      {id:'c1r1',name:'天天練習',avatar:'assets/avatars/grandpa-light.png',time:'今天 09:45',text:'太棒了，繼續加油！',likes:3,liked:false,to:''}]},
    {id:'c2',name:'活力玩家',avatar:'assets/avatars/grandma.png',time:'今天 09:10',text:'色彩挑戰很好玩，玩完覺得精神都來了。',likes:8,liked:false,replies:[]},
    {id:'c3',name:'天天練習',avatar:'assets/avatars/grandpa-light.png',time:'昨天 16:20',text:'每天花一點時間練習，慢慢就有進步了！',likes:6,liked:false,replies:[]}
  ];
  let data=null;
  try{ data=JSON.parse(localStorage.getItem(KEY)); }catch(e){}
  if(!Array.isArray(data)) data=seed();
  const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(data)); }catch(e){} };
  const uid=()=>'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  const find=id=>{ for(const c of data){ if(c.id===id) return {item:c,parent:null}; for(const r of c.replies||[]) if(r.id===id) return {item:r,parent:c}; } return null; };

  function el(tag,cls,text){ const n=document.createElement(tag); if(cls) n.className=cls; if(text!==undefined) n.textContent=text; return n; }

  function build(item,isReply){
    const row=el('div','comment'+(isReply?' is-reply':'')); row.dataset.id=item.id;
    const av=el('div','avatar'); const img=document.createElement('img'); img.src=item.avatar||me().avatar; img.alt=item.name; av.append(img);
    const body=el('div','comment-body');
    const head=document.createElement('b'); head.append(item.name+' '); head.append(el('small','',item.time)); body.append(head);
    const p=el('p'); if(item.to){ p.append(el('span','mention','@'+item.to)); p.append(' '); } p.append(item.text); body.append(p);

    const acts=el('div','msg-actions');
    const like=el('button','like-btn'+(item.liked?' is-liked':'')); like.type='button'; like.dataset.act='like';
    like.setAttribute('aria-pressed',String(!!item.liked)); like.setAttribute('aria-label',item.liked?'收回愛心':'給愛心');
    like.innerHTML=HEART; like.append(el('span','like-count',String(item.likes)));
    const reply=el('button','reply-btn','回覆'); reply.type='button'; reply.dataset.act='reply';
    acts.append(like,reply); body.append(acts);
    body.append(el('div','reply-slot'));
    if(!isReply){
      const wrap=el('div','replies'); (item.replies||[]).forEach(r=>wrap.append(build(r,true)));
      if(!(item.replies||[]).length) wrap.hidden=true; body.append(wrap);
    }
    row.append(av,body); return row;
  }
  function render(){ list.replaceChildren(...data.map(c=>build(c,false))); }

  function openReply(row){
    const slot=row.querySelector(':scope > .comment-body > .reply-slot'); if(!slot) return;
    if(slot.childElementCount){ slot.replaceChildren(); return; }
    if(!loggedIn()){ slot.append(loginPrompt('登入後才能回覆')); return; }
    const found=find(row.dataset.id); if(!found) return;
    const form=el('div','reply-form');
    const ta=document.createElement('textarea'); ta.rows=2; ta.placeholder='回覆 '+found.item.name+'…'; ta.setAttribute('aria-label','回覆內容');
    const bar=el('div','reply-form-actions');
    const cancel=el('button','btn btn-small btn-outline','取消'); cancel.type='button';
    const send=el('button','btn btn-small btn-pink','送出回覆'); send.type='button';
    bar.append(cancel,send); form.append(ta,bar); slot.append(form); ta.focus();
    cancel.addEventListener('click',()=>slot.replaceChildren());
    const submit=()=>{
      const text=ta.value.trim(); if(!text){ ta.focus(); return; }
      const top=found.parent||found.item;                       // 回覆的回覆也放在同一則留言底下，並加上 @名字
      top.replies=top.replies||[];
      top.replies.push({id:uid(),name:me().name,avatar:me().avatar,time:'剛剛',text,likes:0,liked:false,to:found.parent?found.item.name:''});
      save(); render();
    };
    send.addEventListener('click',submit);
    ta.addEventListener('keydown',e=>{ if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)) submit(); });
  }

  list.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-act]'); if(!btn) return;
    const row=btn.closest('.comment'); if(!row) return;
    if(btn.dataset.act==='like'){
      const f=find(row.dataset.id); if(!f) return;
      f.item.liked=!f.item.liked; f.item.likes=Math.max(0,f.item.likes+(f.item.liked?1:-1)); save();
      btn.classList.toggle('is-liked',f.item.liked); btn.setAttribute('aria-pressed',String(f.item.liked));
      btn.setAttribute('aria-label',f.item.liked?'收回愛心':'給愛心');
      btn.querySelector('.like-count').textContent=String(f.item.likes);
      btn.classList.remove('pop'); void btn.offsetWidth; if(f.item.liked) btn.classList.add('pop');
    } else if(btn.dataset.act==='reply'){ openReply(row); }
  });

  // 登入提示：會員登入（回到留言板）／訪客登入（直接在這一頁開通）
  function guestLogin(){ try{ sessionStorage.setItem('linganRole','guest'); }catch(e){} location.reload(); }   // 重新載入，讓右上角也顯示「你好，訪客」
  function loginPrompt(text){
    const box=el('div','login-prompt'); box.append(el('span','','🔒 '+text));
    const m=el('a','btn btn-small btn-pink','會員登入'); m.href='login.html?next=message.html';
    const g=el('button','btn btn-small btn-outline','訪客登入'); g.type='button'; g.addEventListener('click',guestLogin);
    box.append(m,g); return box;
  }
  const send=document.getElementById('send-message'), input=document.getElementById('message-input'), notice=document.getElementById('message-notice'), gate=document.getElementById('message-gate');
  const okPlaceholder=input?(input.dataset.okPlaceholder||input.placeholder):'';
  function applyGate(){
    const ok=loggedIn();
    if(gate){ gate.hidden=ok; }
    if(input){ input.disabled=!ok; input.placeholder=ok?okPlaceholder:'請先登入，才能留言'; }
    if(send){ send.disabled=!ok; }
    if(ok&&notice&&notice.dataset.gate){ setNotice(notice,''); delete notice.dataset.gate; }
  }
  document.getElementById('gate-guest')?.addEventListener('click',guestLogin);
  if(send&&input) send.addEventListener('click',()=>{
    if(!loggedIn()){ if(notice){ setNotice(notice,'請先登入（會員或訪客），才能留言。','error'); notice.dataset.gate='1'; } return; }
    const text=input.value.trim();
    if(!text){ if(notice) setNotice(notice,'請先輸入想分享的內容。','error'); return; }
    data.unshift({id:uid(),name:me().name,avatar:me().avatar,time:'剛剛',text,likes:0,liked:false,replies:[]});
    save(); render(); input.value=''; if(notice) setNotice(notice,'留言已送出！（展示版：只會保存在這台裝置的瀏覽器）','success');
  });
  applyGate();
  addEventListener('pageshow',applyGate);      // 按「上一頁」回來時，也重新檢查登入狀態
  render();
})();

// 右下角「?」按鈕：捲到最下面時停在頁尾上方，不會蓋住頁尾的商標與文字。
(function helpFloatAvoidFooter(){
  const btn=document.querySelector('.help-float'), footer=document.querySelector('.site-footer'); if(!btn||!footer) return;
  btn.style.bottom='';                                  // 先清掉舊的行內設定，才能讀到 CSS 原本的 bottom
  const base=parseFloat(getComputedStyle(btn).bottom)||24;
  const update=()=>{
    const overlap=Math.max(0,window.innerHeight-footer.getBoundingClientRect().top);
    btn.style.bottom=(base+overlap)+'px';
  };
  addEventListener('scroll',update,{passive:true}); addEventListener('resize',update); update();
})();

// 首頁可拖曳旋轉的 3D 方塊；方向鍵也可操作。
(function cubeRotation(){
 document.querySelectorAll('.cube-stage').forEach(stage=>{
  const cube=stage.querySelector('.cube-3d'); if(!cube)return;
  let rx=-22,ry=-28,drag=false,sx=0,sy=0,startX=rx,startY=ry;
  const paint=()=>cube.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`; paint();
  stage.addEventListener('pointerdown',e=>{drag=true;sx=e.clientX;sy=e.clientY;startX=rx;startY=ry;stage.setPointerCapture(e.pointerId);});
  stage.addEventListener('pointermove',e=>{if(!drag)return;ry=startY+(e.clientX-sx)*.75;rx=startX-(e.clientY-sy)*.75;paint();});
  stage.addEventListener('pointerup',()=>drag=false);stage.addEventListener('pointercancel',()=>drag=false);
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')ry-=12;else if(e.key==='ArrowRight')ry+=12;else if(e.key==='ArrowUp')rx-=12;else if(e.key==='ArrowDown')rx+=12;else return;e.preventDefault();paint();});
 });
})();

// 使用時間：從這次開啟網站開始，每秒跳動；換頁也會接續計時（關閉分頁後重新計算）。
(function usageTimer(){
 let start=Date.now();
 try{ const saved=Number(sessionStorage.getItem('linganSessionStart')); if(saved>0) start=saved; else sessionStorage.setItem('linganSessionStart',String(start)); }catch(e){}
 const labels=document.querySelectorAll('[data-time-trigger]'); if(!labels.length) return;
 const pad=n=>String(n).padStart(2,'0');
 const parts=()=>{ const s=Math.max(0,Math.floor((Date.now()-start)/1000)); return {h:Math.floor(s/3600),m:Math.floor(s%3600/60),s:s%60}; };
 const text=()=>{ const t=parts(); return t.h?`${t.h}:${pad(t.m)}:${pad(t.s)}`:`${pad(t.m)}:${pad(t.s)}`; };
 labels.forEach(l=>{ l.innerHTML='◷ <span class="tl-text">使用時間 </span><span class="tl-time"></span>'; });
 const paint=()=>labels.forEach(l=>{ const s=l.querySelector('.tl-time'); if(s) s.textContent=text(); });
 paint(); setInterval(paint,1000);
 labels.forEach(link=>link.addEventListener('click',e=>{
  e.preventDefault(); const t=parts();
  showTimeNotice(link,`這次已使用 ${t.h?t.h+' 小時 ':''}${t.m} 分 ${t.s} 秒。建議每次休息一下，讓眼睛放鬆。`);
 }));
 // 頁內提示（取代會擋住畫面的 alert）：有「知道了」按鈕，也可按 Esc 或點旁邊關閉
 function showTimeNotice(trigger,msg){
  let box=document.getElementById('time-popover');
  if(!box){
   box=document.createElement('div'); box.id='time-popover'; box.className='time-popover'; box.setAttribute('role','dialog'); box.setAttribute('aria-label','使用時間提醒');
   box.innerHTML='<p></p><button class="btn btn-small btn-outline" type="button">知道了</button>';
   (document.querySelector('.site-header')||document.body).appendChild(box);
   const close=()=>{ box.hidden=true; if(box._trigger) box._trigger.focus(); };
   box.querySelector('button').addEventListener('click',close);
   document.addEventListener('keydown',ev=>{ if(ev.key==='Escape' && !box.hidden) close(); });
   document.addEventListener('click',ev=>{ if(!box.hidden && !box.contains(ev.target) && !ev.target.closest('[data-time-trigger]')) box.hidden=true; });
  }
  box._trigger=trigger; box.querySelector('p').textContent=msg; box.hidden=false; box.querySelector('button').focus();
 }
})();

/* （反應排行與首頁小排行的連動，見檔案最後面） */


// 忘記密碼（展示版：只檢查欄位，尚未連接寄信功能）
(function forgotDemo(){
 const f=document.getElementById('forgot-form'); if(!f) return; const n=document.getElementById('forgot-notice');
 f.addEventListener('submit',e=>{
  e.preventDefault();
  const u=document.getElementById('forgot-username').value.trim(), m=document.getElementById('forgot-email').value.trim();
  if(!u||!m){ setNotice(n,'請把帳號和電子郵件都填寫完整。','error'); return; }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)){ setNotice(n,'電子郵件的格式好像不太對，請再檢查一次。','error'); return; }
  setNotice(n,'已收到！如果帳號與電子郵件相符，我們會寄出重設密碼的信件。（展示版：尚未連接寄信功能）','success');
 });
})();

// 常見問題：從別的頁面點「某個問題」進來時，直接把那個問題的答案捲到畫面正中間並標示
(function faqJump(){
 if(!document.querySelector('.faq-row[id]')) return;
 const go=(smooth)=>{
  let id=''; try{ id=decodeURIComponent(location.hash.slice(1)); }catch(e){}
  const t=id&&document.getElementById(id); if(!t||!t.classList.contains('faq-row')) return;
  t.scrollIntoView({behavior:smooth?'smooth':'auto',block:'center'});
  t.classList.remove('is-target'); void t.offsetWidth; t.classList.add('is-target');
  setTimeout(()=>t.classList.remove('is-target'),2800);
 };
 addEventListener('hashchange',()=>go(true));
 addEventListener('load',()=>setTimeout(()=>go(false),60));
})();


// ===== 反應排行：與遊戲成績連動 =====
// 其他玩家為示意資料。anchors = [名次, 反應時間(ms)]，用來估算「你的排名」；fast = 「超快」的門檻（與遊戲區的評級相同）。
(function rankingLink(){
 const LB={
  lv1:{fast:1144,top:[['快樂阿嬤',612],['活力玩家',655],['我是阿北',703]],anchors:[[1,612],[3,703],[10,820],[30,980],[100,1250],[300,1700],[500,2100]]},
  lv2:{fast:1100,top:[['陽光小花',690],['快樂阿嬤',735],['天天練習',790]],anchors:[[1,690],[3,790],[10,930],[30,1120],[100,1450],[300,1950],[500,2400]]},
  lv3:{fast:725, top:[['快樂阿嬤',410],['活力玩家',445],['我是阿北',480]],anchors:[[1,410],[3,480],[10,560],[30,660],[100,850],[300,1150],[500,1450]]},
  lv4:{fast:2150,top:[['樂活叔叔',1180],['快樂阿嬤',1260],['陽光小花',1340]],anchors:[[1,1180],[3,1340],[10,1600],[30,1950],[100,2500],[300,3300],[500,4000]]},
  lv5:{fast:1100,top:[['天天練習',640],['快樂阿嬤',690],['活力玩家',745]],anchors:[[1,640],[3,745],[10,880],[30,1060],[100,1400],[300,1900],[500,2400]]}
 };
 const MED=['🥇','🥈','🥉'];
 const rate=(k,ms)=>{const f=LB[k].fast; return ms<=f?'超快':ms<=f*1.4?'很快':ms<=f*2?'穩定':'持續進步';};
 function rankOf(k,ms){
  const t=LB[k].top, faster=t.filter(x=>x[1]<ms).length;
  if(faster<3) return faster+1;
  const a=LB[k].anchors; if(ms>=a[a.length-1][1]) return a[a.length-1][0]+'+';
  for(let i=1;i<a.length;i++){ if(ms<=a[i][1]){ const [r0,t0]=a[i-1],[r1,t1]=a[i]; return Math.max(4,Math.round(r0+(ms-t0)/(t1-t0)*(r1-r0))); } }
  return 500;
 }
 let last={}; try{ last=JSON.parse(localStorage.getItem('linganLastResult')||'{}'); }catch(e){}
 // 前三名（若你的成績比第 3 名快，就會插進榜上）
 function topRows(k,me){
  const rows=LB[k].top.map(x=>({name:x[0],ms:x[1]}));
  if(me){ rows.push({name:'你',ms:me,me:true}); rows.sort((p,q)=>p.ms-q.ms||(p.me?1:-1)); rows.length=3; }
  return rows;
 }
 function td(text){ const c=document.createElement('td'); c.textContent=text; return c; }
 function paintTable(tbody,k,me){
  tbody.replaceChildren(...topRows(k,me).map((r,i)=>{
   const tr=document.createElement('tr'); if(r.me) tr.className='is-me';
   const lv=rate(k,r.ms), rt=td(lv); rt.className='rate'+(lv==='超快'?' fast':'');
   tr.append(td(MED[i]),td(r.name),td(r.ms+'ms'),rt); return tr;
  }));
 }
 // 反應排行頁
 document.querySelectorAll('.lb-board[data-game]').forEach(b=>{
  const k=b.dataset.game; if(!LB[k]) return;
  const r=last[k], me=r?Math.round(r.avg):null;
  const rk=b.querySelector('.lb-my-rank'), tm=b.querySelector('.lb-my-time'), tb=b.querySelector('tbody');
  if(rk) rk.textContent=me?'NO.'+rankOf(k,me):'—';
  if(tm) tm.textContent=me?me+'ms':'—';
  if(tb) paintTable(tb,k,me);
 });
 // 遊戲區下方的「反應排行榜」：顯示目前選的關卡，玩完會立刻更新
 const GNAME={lv1:'數字方塊',lv2:'數字尋寶',lv3:'色彩挑戰',lv4:'數字反應',lv5:'色字挑戰'};
 function paintGamesRanking(k){
  const root=document.getElementById('game-ranking'); if(!root||!LB[k]) return;
  let lastNow={}; try{ lastNow=JSON.parse(localStorage.getItem('linganLastResult')||'{}'); }catch(e){}
  const r=lastNow[k], me=r?Math.round(r.avg):null; root.dataset.game=k;
  const h=root.querySelector('.ranking-title h2'); if(h) h.textContent='反應排行榜｜'+GNAME[k];
  const rk=root.querySelector('.gr-rank'), tm=root.querySelector('.gr-time'), tb=root.querySelector('tbody'), more=root.querySelector('.ranking-more');
  if(rk) rk.textContent=me?'NO.'+rankOf(k,me):'—';
  if(tm) tm.textContent=me?me+'ms':'—';
  if(tb) paintTable(tb,k,me);
  if(more) more.href='ranking.html#lb-'+k.slice(2);
 }
 window.linganPaintRanking=paintGamesRanking;
 paintGamesRanking((document.querySelector('.level-card.is-active')||{dataset:{level:'lv1'}}).dataset.level);
 // 首頁「今日反應小排行」（色彩挑戰）
 document.querySelectorAll('.score-preview[data-game]').forEach(s=>{
  const k=s.dataset.game; if(!LB[k]) return;
  const r=last[k], me=r?Math.round(r.avg):null;
  const rk=s.querySelector('.sp-rank'), tm=s.querySelector('.sp-time'), table=s.querySelector('.score-table');
  if(rk) rk.textContent=me?'NO.'+rankOf(k,me):'—';
  if(tm) tm.innerHTML=me?me+'<span>ms</span>':'—';
  if(table){
   table.querySelectorAll(':scope > div:not(.score-head)').forEach(x=>x.remove());
   topRows(k,me).forEach((r2,i)=>{
    const d=document.createElement('div'); if(i===0) d.className='is-champion'; if(r2.me) d.classList.add('is-me');
    const lv=rate(k,r2.ms), em=document.createElement('em'); em.textContent=lv;
    [MED[i],r2.name,r2.ms+'ms'].forEach(t=>{ const sp=document.createElement('span'); sp.textContent=t; d.append(sp); });
    d.append(em); table.append(d);
   });
  }
 });
})();

// ===== 文章發布日期：只要改這裡，熱門文章、看更多、首頁卡片與文章內頁的日期就會一起變 =====
// 檔名請與實際的 html 檔名一致；日期格式 年-月-日。
const ARTICLE_DATES={
 'articles.html':'2026-10-10',
 'articles-hot-2.html':'2026-12-08',
 'articles-hot-3.html':'2026-12-08',
 'articles-hot-4.html':'2026-12-08',
 'articles-hot-5.html':'2026-12-08',
 'articles-hot-6.html':'2026-12-08'
};
(function articleDates(){
 const keyOf=(u)=>{ try{ return decodeURIComponent(String(u).split('#')[0].split('?')[0].split('/').pop()); }catch(e){ return ''; } };
 const parts=(iso)=>{ const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(iso||''); return m?{y:m[1],m:m[2].padStart(2,'0'),d:m[3].padStart(2,'0')}:null; };
 // 清單裡的日期（熱門文章側欄、看更多列表、首頁相關文章卡片）
 document.querySelectorAll('a[href]').forEach(a=>{
  const p=parts(ARTICLE_DATES[keyOf(a.getAttribute('href'))]); if(!p) return;
  a.querySelectorAll('time').forEach(t=>{ t.textContent=p.m+'/'+p.d; t.setAttribute('datetime',p.y+'-'+p.m+'-'+p.d); });
 });
 // 文章內頁自己的「發布日期」
 const self=parts(ARTICLE_DATES[keyOf(location.pathname)]);
 if(self) document.querySelectorAll('.article-date').forEach(el=>{
  const node=[...el.childNodes].find(n=>n.nodeType===3&&/\d{4}\/\d{1,2}\/\d{1,2}/.test(n.nodeValue));
  if(node) node.nodeValue=node.nodeValue.replace(/\d{4}\/\d{1,2}\/\d{1,2}/,self.y+'/'+self.m+'/'+self.d);
 });
})();
