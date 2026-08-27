(()=>{
  'use strict';
  if(window.DPRO_TUTORIAL?.version==='SODAN-TUTORIAL-V1.1') return;

  const STORAGE_KEY='dpro_tutorial_sodan_v1_1';
  const TOTAL=10;
  const GUIDE_URL='guide-center.html';
  const BASE_STYLE_ID='dpro-tutorial-style';
  const PAGE=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  const isDemo=()=>new URLSearchParams(location.search).get('demo')==='1';
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const now=()=>new Date().toISOString();

  const STEPS=[
    {n:1,page:'demo-guide.html',selector:'#primaryDemoLink',fallback:'#screenGrid',title:'代表デモの入口',body:'まず代表デモの入口を確認します。「まず体験する」から本人・家族の初回相談へ進みます。',requires:'navigate',next:'index.html?demo=1'},
    {n:2,page:'index.html',selector:'input[name="requesterType"]',title:'相談される方',body:'誰からの相談かを選びます。本人・家族・関係機関など、実際の相談者に合わせます。',requires:'requester'},
    {n:3,page:'index.html',selector:'#supportType',title:'相談対象',body:'相談対象を選びます。成人の計画相談、障害児支援、まず相談したい、の入口をここで分けます。',requires:'support'},
    {n:4,page:'index.html',selector:'#slot1',title:'第1希望の面談日時',body:'第1希望の面談日時を確認します。希望日時は30分単位です。Tutorialでは送信しません。',requires:'read'},
    {n:5,page:'index.html',selector:'a.portal-link[href="member.html"]',title:'本人・家族ポータルへの入口',body:'すでに利用中の本人・家族は、この入口から面談・書類・モニタリング確認へ進みます。',requires:'navigate',next:'member.html?demo=1'},
    {n:6,page:'member.html',selector:'button[data-demo-user="U_DEMO_SODAN_CLIENT_001"]',fallback:'#demoPanel',title:'本人・家族ポータル',body:'デモ利用者を選び、本人・家族ポータルの表示範囲を確認します。実在情報は入力しません。',requires:'portal'},
    {n:7,page:'member.html',selector:'#documentsList',fallback:'#monitoringBox',title:'提出書類とモニタリング',body:'提出書類と次回モニタリングはここで確認します。First10ではファイル提出は行いません。',requires:'read',next:'owner-ipad.html?demo=1'},
    {n:8,page:'owner-ipad.html',selector:'#adminCode',fallback:'#todayView',title:'iPad管理「今日」',body:'iPad管理は「今日」を起点に、新しい相談、本日の予定、期限アラートを確認します。デモ管理コード1234で入れます。',requires:'ipad',next:'owner.html?demo=1'},
    {n:9,page:'owner.html',selector:'button[data-section="plans"]',fallback:'#section-plans',title:'管理PC「計画・提出」',body:'管理PCでは「計画・提出」で、計画案から正式計画・提出までの進行を確認します。First10では編集・確定操作はしません。',requires:'plans'},
    {n:10,page:'owner.html',selector:'button[data-section="monitorings"]',fallback:'#section-monitorings',title:'管理PC「モニタリング」',body:'最後に「モニタリング」で予定・期限・記録・計画見直しの流れを確認します。ここまででFirst10完了です。',requires:'monitorings'}
  ];

  const canonical=(n)=>{
    const s=STEPS[n-1];
    if(!s) return 'demo-guide.html';
    if(s.page==='demo-guide.html') return 'demo-guide.html';
    return s.page+'?demo=1';
  };

  function defaultState(){
    return {version:1,active:false,currentStep:1,completedSteps:[],skipped:false,lastPage:PAGE,cardPosition:{desktop:null,mobile:null},pausedAt:null,finishedAt:null};
  }
  function loadState(){
    try{
      const x=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
      if(!x||x.version!==1) return defaultState();
      return {...defaultState(),...x,currentStep:Math.min(TOTAL,Math.max(1,Number(x.currentStep)||1)),completedSteps:Array.isArray(x.completedSteps)?x.completedSteps.filter(n=>Number.isInteger(n)&&n>=1&&n<=TOTAL):[]};
    }catch{return defaultState();}
  }
  let state=loadState();
  function save(){state.lastPage=PAGE;try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{}}
  function markComplete(n){if(!state.completedSteps.includes(n))state.completedSteps.push(n);save();}
  function viewportClass(){return innerWidth<=760?'mobile':'desktop';}

  function injectStyle(){
    if(document.getElementById(BASE_STYLE_ID))return;
    const st=document.createElement('style');st.id=BASE_STYLE_ID;st.textContent=`
      .dpro-guide-launcher{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483200;min-height:44px;border:1px solid #8db5ba;border-radius:999px;background:#fff;color:#123f55;padding:9px 14px;font:800 13px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans JP",sans-serif;box-shadow:0 8px 24px rgba(11,52,65,.18);cursor:pointer;max-width:calc(100vw - 24px)}
      .dpro-guide-launcher:focus-visible,.dpro-guide-menu button:focus-visible,.dpro-guide-menu a:focus-visible,.dpro-tutorial-card button:focus-visible,.dpro-tutorial-drag-handle:focus-visible{outline:3px solid #0e7490;outline-offset:2px}
      .dpro-guide-menu{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:64px;z-index:2147483250;width:min(310px,calc(100vw - 24px));padding:12px;border:1px solid #bfd3d6;border-radius:14px;background:#fff;color:#14252b;box-shadow:0 16px 42px rgba(11,52,65,.22);font:500 13px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans JP",sans-serif;overflow-wrap:anywhere}
      .dpro-guide-menu[hidden]{display:none!important}.dpro-guide-menu strong{display:block;margin:0 0 8px;font-size:15px}.dpro-guide-menu .dpro-guide-actions{display:grid;gap:7px}.dpro-guide-menu button,.dpro-guide-menu a{min-height:42px;border:1px solid #a8c2c6;border-radius:10px;background:#fff;color:#123f55;padding:9px 11px;text-align:left;text-decoration:none;font:inherit;font-weight:800;cursor:pointer}.dpro-guide-menu button.primary{border-color:#176b68;background:#176b68;color:#fff}.dpro-guide-menu small{display:block;margin-top:8px;color:#607176}
      .dpro-tutorial-highlight{position:fixed;z-index:2147483300;pointer-events:none;border:3px solid #0e7490;border-radius:10px;box-shadow:0 0 0 5px rgba(14,116,144,.18),0 0 0 9999px rgba(8,32,40,.05);transition:left .12s ease,top .12s ease,width .12s ease,height .12s ease}
      .dpro-tutorial-highlight[hidden]{display:none!important}
      .dpro-tutorial-card{position:fixed;z-index:2147483400;width:min(360px,calc(100vw - 24px));max-width:calc(100vw - 24px);max-height:min(560px,calc(100vh - 24px));overflow:auto;border:1px solid #9ebdc1;border-radius:16px;background:#fff;color:#14252b;box-shadow:0 18px 55px rgba(7,42,54,.30);font:500 14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans JP",sans-serif;overflow-wrap:anywhere;word-break:normal;overscroll-behavior:contain}
      .dpro-tutorial-card[hidden]{display:none!important}.dpro-tutorial-inner{padding:46px 16px 14px}.dpro-tutorial-kicker{font-size:11px;font-weight:900;letter-spacing:.08em;color:#176b68}.dpro-tutorial-card h2{font-size:18px;line-height:1.35;margin:4px 0 7px;color:#123f55}.dpro-tutorial-card p{margin:0}.dpro-tutorial-note{margin-top:9px;padding:9px 10px;border-radius:9px;background:#f1f7f7;color:#506a71;font-size:12px}.dpro-tutorial-progress{margin:11px 0 0;height:6px;border-radius:999px;background:#e4edef;overflow:hidden}.dpro-tutorial-progress>span{display:block;height:100%;background:#176b68}.dpro-tutorial-status{min-height:19px;margin-top:8px;color:#5e7176;font-size:12px}.dpro-tutorial-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}.dpro-tutorial-actions button{flex:1 1 auto;min-width:72px;min-height:42px;border:1px solid #a8c2c6;border-radius:10px;background:#fff;color:#123f55;padding:8px 10px;font:inherit;font-weight:800;font-size:12px;cursor:pointer}.dpro-tutorial-actions .primary{border-color:#176b68;background:#176b68;color:#fff}.dpro-tutorial-actions button:disabled{opacity:.48;cursor:not-allowed}.dpro-tutorial-drag-handle{position:absolute;left:0;top:0;right:0;min-height:38px;display:flex;align-items:center;justify-content:center;gap:7px;padding:8px 12px;border-bottom:1px solid #d7e3e5;border-radius:16px 16px 0 0;background:#eef6f6;color:#315b66;font-size:11px;font-weight:900;letter-spacing:.03em;cursor:grab;user-select:none;touch-action:none}.dpro-tutorial-drag-handle[data-dragging="true"]{cursor:grabbing}
      .dpro-tutorial-finish-links{display:grid;gap:8px;margin-top:12px}.dpro-tutorial-finish-links a{display:block;min-height:42px;border-radius:10px;padding:10px 12px;text-decoration:none;font-weight:800}.dpro-tutorial-finish-links .guide{background:#176b68;color:#fff}.dpro-tutorial-finish-links .demo{border:1px solid #a8c2c6;color:#123f55;background:#fff}
      @media(max-width:420px){.dpro-guide-launcher{font-size:12px}.dpro-tutorial-card{width:calc(100vw - 24px)}.dpro-tutorial-inner{padding-left:14px;padding-right:14px}.dpro-tutorial-actions button{min-width:64px}}
    `;document.head.appendChild(st);
  }

  let launcher,menu,card,highlight,heading,statusEl,nextBtn,backBtn,skipBtn,closeBtn,handle;
  let target=null,observer=null,completionTimer=null,resizeRaf=0;
  let drag=null;

  function ensureUI(){
    injectStyle();
    if(launcher)return;
    launcher=document.createElement('button');launcher.type='button';launcher.className='dpro-guide-launcher';launcher.textContent='？ ガイド';launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','dpro-guide-menu');
    menu=document.createElement('div');menu.id='dpro-guide-menu';menu.className='dpro-guide-menu';menu.hidden=true;menu.innerHTML=`<strong>DPRO SODAN ガイド</strong><div class="dpro-guide-actions"><button type="button" class="primary" data-dpro-tutorial-resume></button><button type="button" data-dpro-tutorial-replay>First10を最初から再生</button><a href="${GUIDE_URL}">Guide Centerを開く</a></div><small>実在する個人情報は入力しないでください。Tutorialは業務データを自動更新しません。</small>`;
    card=document.createElement('section');card.className='dpro-tutorial-card';card.hidden=true;card.setAttribute('role','region');card.setAttribute('aria-label','First10 チュートリアル');card.innerHTML=`<div class="dpro-tutorial-inner"><div class="dpro-tutorial-kicker"></div><h2 tabindex="-1"></h2><p class="dpro-tutorial-body"></p><div class="dpro-tutorial-note">対象を確認し、必要な操作はご自身で行ってください。Tutorialが送信・保存・承認・アップロードを実行することはありません。</div><div class="dpro-tutorial-progress"><span></span></div><div class="dpro-tutorial-status" role="status" aria-live="polite"></div><div class="dpro-tutorial-actions"><button type="button" data-back>戻る</button><button type="button" class="primary" data-next>次へ</button><button type="button" data-skip>スキップ</button><button type="button" data-close>閉じる</button></div><div class="dpro-tutorial-finish-links" hidden><a class="guide" href="${GUIDE_URL}">Guide Centerを開く</a><a class="demo" href="demo-guide.html">画面一覧へ戻る</a></div></div><div class="dpro-tutorial-drag-handle" tabindex="0" role="group" aria-label="チュートリアルカード移動。矢印キーでも移動できます">↕ カードを移動</div>`;
    highlight=document.createElement('div');highlight.className='dpro-tutorial-highlight';highlight.hidden=true;highlight.setAttribute('aria-hidden','true');
    document.body.append(highlight,card,menu,launcher);
    heading=$('h2',card);statusEl=$('.dpro-tutorial-status',card);nextBtn=$('[data-next]',card);backBtn=$('[data-back]',card);skipBtn=$('[data-skip]',card);closeBtn=$('[data-close]',card);handle=$('.dpro-tutorial-drag-handle',card);
    launcher.addEventListener('click',()=>toggleMenu());
    $('[data-dpro-tutorial-resume]',menu).addEventListener('click',()=>resume());
    $('[data-dpro-tutorial-replay]',menu).addEventListener('click',()=>replay());
    backBtn.addEventListener('click',goBack);nextBtn.addEventListener('click',goNext);skipBtn.addEventListener('click',skip);closeBtn.addEventListener('click',pause);
    setupDrag();
    document.addEventListener('keydown',onDocumentKey,true);
    window.addEventListener('resize',scheduleMeasure,{passive:true});
    window.addEventListener('orientationchange',scheduleMeasure,{passive:true});
    window.visualViewport?.addEventListener('resize',scheduleMeasure,{passive:true});
    window.visualViewport?.addEventListener('scroll',scheduleMeasure,{passive:true});
    document.addEventListener('scroll',scheduleMeasure,true);
    updateMenu();
  }

  function updateMenu(){
    if(!menu)return;
    const b=$('[data-dpro-tutorial-resume]',menu);
    if(state.finishedAt){b.textContent='First10をもう一度見る';}
    else if(state.pausedAt||state.currentStep>1){b.textContent=`First10を再開（${state.currentStep}/10）`;}
    else b.textContent='First10を開始';
  }
  function toggleMenu(force){
    const open=force===undefined?menu.hidden:!!force;
    menu.hidden=!open;launcher.setAttribute('aria-expanded',String(open));
    if(open){updateMenu();const f=$('button,a',menu);requestAnimationFrame(()=>f?.focus());}
  }

  function current(){return STEPS[state.currentStep-1];}
  function pageMatches(step){return PAGE===step.page;}
  function resolveTarget(step){return $(step.selector)|| (step.fallback?$(step.fallback):null);}
  function isVisible(el){if(!el)return false;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0;}
  function activeTyping(){const a=document.activeElement;return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));}

  function resume(){
    toggleMenu(false);
    if(state.finishedAt){replay();return;}
    state.active=true;state.skipped=false;state.pausedAt=null;save();
    const step=current();
    if(!pageMatches(step)){location.href=canonical(step.n);return;}
    showStep(true);
  }
  function replay(){
    state=defaultState();state.active=true;save();toggleMenu(false);
    if(PAGE!=='demo-guide.html'){location.href='demo-guide.html';return;}
    showStep(true);
  }
  function pause(){
    state.active=false;state.pausedAt=now();save();hideCard();updateMenu();launcher.focus({preventScroll:true});
  }
  function skip(){state.active=false;state.skipped=true;state.pausedAt=now();save();hideCard();updateMenu();launcher.focus({preventScroll:true});}
  function finish(){
    markComplete(10);state.active=false;state.finishedAt=now();state.pausedAt=null;save();
    clearObservers();highlight.hidden=true;target=null;
    $('.dpro-tutorial-kicker',card).textContent='FIRST10 COMPLETE';heading.textContent='First10 完了';$('.dpro-tutorial-body',card).textContent='相談受付から本人・家族ポータル、iPad管理、計画・提出、モニタリングまでの代表導線を確認しました。';$('.dpro-tutorial-progress>span',card).style.width='100%';statusEl.textContent='業務データはTutorialから変更していません。';$('.dpro-tutorial-actions',card).hidden=true;$('.dpro-tutorial-finish-links',card).hidden=false;card.hidden=false;placeCard(null,true);heading.focus({preventScroll:true});updateMenu();
  }
  function hideCard(){clearObservers();if(card)card.hidden=true;if(highlight)highlight.hidden=true;target=null;}

  function goBack(){
    if(state.currentStep<=1)return;
    state.currentStep-=1;state.finishedAt=null;state.active=true;save();
    const s=current();if(!pageMatches(s)){location.href=canonical(s.n);return;}showStep(true);
  }
  function goNext(){
    const s=current();
    if(s.n===10){if(nextBtn.disabled)return;finish();return;}
    if(nextBtn.disabled)return;
    markComplete(s.n);
    state.currentStep=s.n+1;state.active=true;state.pausedAt=null;save();
    const n=current();
    if(!pageMatches(n)){location.href=canonical(n.n);return;}
    showStep(true);
  }

  function setupCompletion(step){
    clearObservers(false);
    let completed=false;
    const set=(ok,msg)=>{completed=!!ok;nextBtn.disabled=!completed;statusEl.textContent=msg|| (completed?'確認できました。次へ進めます。':'対象の操作を確認してください。');if(completed)markComplete(step.n);};
    if(step.requires==='read'){set(true,'確認後、「次へ」で進めます。');return;}
    if(step.requires==='navigate'){
      nextBtn.disabled=true;statusEl.textContent='強調された既存のリンクを開くと次へ進みます。';
      const handler=()=>{markComplete(step.n);state.currentStep=step.n+1;state.active=true;state.pausedAt=null;save();};
      target?.addEventListener('click',handler,{once:true});return;
    }
    if(step.requires==='requester'){
      const check=()=>set(!!$('input[name="requesterType"]:checked'),'相談者区分を選ぶと次へ進めます。');
      $$('input[name="requesterType"]').forEach(x=>x.addEventListener('change',check));check();return;
    }
    if(step.requires==='support'){
      const el=$('#supportType');const check=()=>set(!!el?.value,'相談対象を選ぶと次へ進めます。');el?.addEventListener('change',check);check();return;
    }
    if(step.requires==='portal'){
      const check=()=>set(isVisible($('#portalPanel')),'デモ利用者を選び、ポータルが表示されると次へ進めます。');
      observer=new MutationObserver(check);const p=$('#portalPanel');if(p)observer.observe(p,{attributes:true,attributeFilter:['class','hidden','style']});target?.addEventListener('click',()=>{completionTimer=setTimeout(check,300)});check();return;
    }
    if(step.requires==='ipad'){
      const check=()=>set(isVisible($('#appView'))&&isVisible($('#todayView')),'既存画面でログインし、「今日」が表示されると次へ進めます。');
      observer=new MutationObserver(check);const p=$('#appView');if(p)observer.observe(p,{attributes:true,attributeFilter:['class','hidden','style'],subtree:true});completionTimer=setInterval(check,500);check();return;
    }
    if(step.requires==='plans'){
      const check=()=>set($('#section-plans')?.classList.contains('active'),'「計画・提出」を開くと次へ進めます。');
      target?.addEventListener('click',()=>setTimeout(check,0));observer=new MutationObserver(check);const p=$('#section-plans');if(p)observer.observe(p,{attributes:true,attributeFilter:['class']});check();return;
    }
    if(step.requires==='monitorings'){
      const check=()=>set($('#section-monitorings')?.classList.contains('active'),'「モニタリング」を開くと完了できます。');
      target?.addEventListener('click',()=>setTimeout(check,0));observer=new MutationObserver(check);const p=$('#section-monitorings');if(p)observer.observe(p,{attributes:true,attributeFilter:['class']});check();return;
    }
    set(true,'確認後、次へ進めます。');
  }

  function clearObservers(clearTimer=true){if(observer){observer.disconnect();observer=null;}if(clearTimer&&completionTimer){clearInterval(completionTimer);clearTimeout(completionTimer);completionTimer=null;}}

  function showStep(focus=true){
    ensureUI();
    const step=current();
    if(!pageMatches(step)){if(state.active)location.href=canonical(step.n);return;}
    clearObservers();
    target=resolveTarget(step);
    card.hidden=false;$('.dpro-tutorial-actions',card).hidden=false;$('.dpro-tutorial-finish-links',card).hidden=true;
    $('.dpro-tutorial-kicker',card).textContent=`FIRST10 / STEP ${String(step.n).padStart(2,'0')} OF 10`;
    heading.textContent=step.title;$('.dpro-tutorial-body',card).textContent=step.body;$('.dpro-tutorial-progress>span',card).style.width=`${step.n*10}%`;
    backBtn.disabled=step.n===1;nextBtn.textContent=step.n===10?'完了':'次へ';nextBtn.disabled=false;
    if(target){
      if(!activeTyping()) safeScrollTarget(target);
      placeHighlight();placeCard(target,false);
    }else{
      highlight.hidden=true;statusEl.textContent='この画面では対象がまだ表示されていません。必要なら画面を操作してから確認してください。';nextBtn.disabled=false;placeCard(null,false);
    }
    setupCompletion(step);
    if(focus) requestAnimationFrame(()=>heading.focus({preventScroll:true}));
  }

  function safeScrollTarget(el){
    const r=el.getBoundingClientRect();const vh=window.visualViewport?.height||innerHeight;
    if(r.bottom<70||r.top>vh-70){try{el.scrollIntoView({block:'center',inline:'nearest',behavior:'smooth'});}catch{el.scrollIntoView();}}
  }
  function vv(){const v=window.visualViewport;return {left:v?.offsetLeft||0,top:v?.offsetTop||0,width:v?.width||innerWidth,height:v?.height||innerHeight};}
  function clampPos(x,y,w,h){const v=vv(),g=10;return {x:Math.min(Math.max(x,v.left+g),v.left+v.width-w-g),y:Math.min(Math.max(y,v.top+g),v.top+v.height-h-g)};}
  function placeCard(el,forceDefault){
    if(!card||card.hidden)return;
    const v=vv(),g=12;card.style.left='0px';card.style.top='0px';const cr=card.getBoundingClientRect(),w=Math.min(cr.width,v.width-24),h=Math.min(cr.height,v.height-24);
    const saved=state.cardPosition?.[viewportClass()];
    if(saved&&!forceDefault){const p=clampPos(saved.x,saved.y,w,h);setCardPos(p.x,p.y,false);return;}
    if(!el){const p=clampPos(v.left+v.width-w-g,v.top+g,w,h);setCardPos(p.x,p.y,false);return;}
    const r=el.getBoundingClientRect();const candidates=[{x:r.right+g,y:r.top},{x:r.left-w-g,y:r.top},{x:r.left,y:r.bottom+g},{x:r.left,y:r.top-h-g}];
    const fit=candidates.find(p=>p.x>=v.left+g&&p.y>=v.top+g&&p.x+w<=v.left+v.width-g&&p.y+h<=v.top+v.height-g);const p=clampPos(fit?.x??(v.left+v.width-w-g),fit?.y??(v.top+g),w,h);setCardPos(p.x,p.y,false);
  }
  function setCardPos(x,y,persist=true){card.style.left=`${Math.round(x)}px`;card.style.top=`${Math.round(y)}px`;if(persist){state.cardPosition=state.cardPosition||{desktop:null,mobile:null};state.cardPosition[viewportClass()]={x:Math.round(x),y:Math.round(y)};save();}}
  function placeHighlight(){if(!target||!isVisible(target)){highlight.hidden=true;return;}const r=target.getBoundingClientRect(),pad=5;highlight.hidden=false;highlight.style.left=`${Math.max(0,r.left-pad)}px`;highlight.style.top=`${Math.max(0,r.top-pad)}px`;highlight.style.width=`${Math.max(1,r.width+pad*2)}px`;highlight.style.height=`${Math.max(1,r.height+pad*2)}px`;}
  function scheduleMeasure(){cancelAnimationFrame(resizeRaf);resizeRaf=requestAnimationFrame(()=>{if(card&&!card.hidden){if(target)placeHighlight();const r=card.getBoundingClientRect(),p=clampPos(r.left,r.top,r.width,r.height);setCardPos(p.x,p.y,false);}});}

  function setupDrag(){
    handle.addEventListener('pointerdown',e=>{if(e.button!==undefined&&e.button!==0)return;const r=card.getBoundingClientRect();drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,left:r.left,top:r.top,moved:false};try{handle.setPointerCapture(e.pointerId);}catch{}handle.dataset.dragging='false';e.preventDefault();});
    handle.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;if(!drag.moved&&Math.hypot(dx,dy)<4)return;drag.moved=true;handle.dataset.dragging='true';const r=card.getBoundingClientRect(),p=clampPos(drag.left+dx,drag.top+dy,r.width,r.height);setCardPos(p.x,p.y,true);e.preventDefault();});
    const end=e=>{if(!drag||drag.id!==e.pointerId)return;try{handle.releasePointerCapture(e.pointerId);}catch{}handle.dataset.dragging='false';drag=null;};handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
    handle.addEventListener('keydown',e=>{const step=e.shiftKey?28:12;let dx=0,dy=0;if(e.key==='ArrowLeft')dx=-step;else if(e.key==='ArrowRight')dx=step;else if(e.key==='ArrowUp')dy=-step;else if(e.key==='ArrowDown')dy=step;else if(e.key==='Home'){state.cardPosition[viewportClass()]=null;save();placeCard(target,true);e.preventDefault();return;}else return;const r=card.getBoundingClientRect(),p=clampPos(r.left+dx,r.top+dy,r.width,r.height);setCardPos(p.x,p.y,true);e.preventDefault();});
  }

  function onDocumentKey(e){
    if(e.key!=='Escape'||card?.hidden)return;
    if(e.defaultPrevented)return;
    const modal=e.target?.closest?.('[role="dialog"],.modal:not(.hidden)');if(modal)return;
    e.preventDefault();pause();
  }

  function expose(){
    window.DPRO_TUTORIAL={version:'SODAN-TUTORIAL-V1.1',start:()=>{state=defaultState();state.active=true;save();if(PAGE!=='demo-guide.html')location.href='demo-guide.html';else showStep(true);},resume,replay,pause,openGuide:()=>{location.href=GUIDE_URL;},getState:()=>JSON.parse(JSON.stringify(state)),steps:STEPS.map(x=>({n:x.n,page:x.page,selector:x.selector}))};
  }

  function init(){
    ensureUI();expose();
    const step=current();
    if(state.active){
      if(pageMatches(step)) setTimeout(()=>{if(!activeTyping())showStep(false);},350);
      else updateMenu();
    }
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
