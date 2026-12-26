/* ============================================================
   UI — interface & interaction for ХРОНИКИ ПАВШЕГО КОРОЛЕВСТВА
   ============================================================ */
(function () {
  'use strict';
  const D = window.GR_DATA, GR = window.GR, S = ()=>GR.state.current, P = ()=>GR.state.current?GR.state.current.player:null;
  const ICON = GR.icon;
  const ui = GR.ui = {};
  const $ = (id)=>document.getElementById(id);
  const esc = (s)=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const LOC_IMG = {village:'village',city:'fortress',keep:'fortress',forest:'forest',swamp:'forest',fortress:'fortress',camp:'forest',dungeon:'dungeon',ruins:'ruins',inn:'village'};
  const img = (n)=>'assets/img/'+(n||'village')+'.jpg';
  const portraitImg = (key)=>{const map={hero:'hero',noble:'noble',elder:'portrait_elder',guard:'portrait_guard'};return map[key]?('assets/img/'+map[key]+'.jpg'):null;};
  const npcPortrait=(n)=>{if(!n)return null;if(portraitImg(n.portrait))return portraitImg(n.portrait);if(/oldwoman|priest|healer|dryad|witch|steward|innkeeper|courier/.test(n.icon||''))return portraitImg('elder');if(/guard|knight|captain|gladiator|warden|merc|bandit|rogue|spy|assassin/.test(n.icon||''))return portraitImg('guard');return /maiden|noblewoman|priestess|witch/.test(n.icon||'')?portraitImg('noble'):portraitImg('hero');};
  const APPEARANCES=['Светловолосый','Смуглый','Закалённый','Худощавый','Воинственный','Бледный'];
  const appearanceName=(value)=>APPEARANCES[Number(value)]||APPEARANCES[0];

  const TAB_LABEL = {character:'Герой',world:'Мир',inventory:'Рюкзак',quests:'Задания',skills:'Навыки',trade:'Торговля',journal:'Журнал',settings:'Настройки'};
  const LOC_POS = {oakhollow:[50,84],wayfarer:[37,69],greywatch:[19,42],thornwood:[60,30],darkwood:[58,64],mistmarsh:[79,53],banditcamp:[82,20],ironhold:[29,17],mines:[21,31],temple:[87,69],ruins:[50,11]};

  const ACHIEVEMENTS = [
    {id:'first_blood',name:'Первая кровь',desc:'Одолей первого врага.'},
    {id:'lvl5',name:'Закалённый',desc:'Достигни 5 уровня.'},
    {id:'lvl10',name:'Ветеран',desc:'Достигни 10 уровня.'},
    {id:'rich',name:'Состоятельный',desc:'Накопи 10 золотых.'},
    {id:'romance',name:'Сердечная тайна',desc:'Начни роман.'},
    {id:'main1',name:'Искра',desc:'Заверши первую главу.'},
    {id:'main5',name:'Корона или покой',desc:'Заверши историю.'},
    {id:'collector',name:'Собиратель',desc:'Найди 5 видов врагов.'},
    {id:'merchant',name:'Торговец',desc:'Продай товар на 500 монет.'}
  ];

  let activeTab = 'character';
  let creating = false;
  let invCat = 'all';

  /* ---------- top bar ---------- */
  function refreshTop(){
    const p=P();if(!p)return;
    $('v-hp').textContent=Math.round(p.hp)+'/'+p.hpMax;
    $('v-st').textContent=Math.round(p.stamina)+'/'+p.staminaMax;
    $('v-en').textContent=Math.round(p.energy)+'/'+p.energyMax;
    $('clock-t').textContent='Д'+p.time.day+' · '+String(p.time.hour).padStart(2,'0')+':00';
    document.querySelectorAll('#tabs .tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===activeTab));
    // quest badge
    const qb=document.querySelector('#tabs .tab[data-tab="quests"] .badge');
    const open=Object.values(p.questLog).filter(q=>!q.done).length;
    if(qb){qb.textContent=open;qb.classList.toggle('show',open>0);}
  }

  /* ---------- toast / modal ---------- */
  let toastT=null;
  ui.toast=function(msg,ms=2200){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),ms);};
  ui.modal=function(html,opts={}){
    const m=$('modal');m.innerHTML='<div class="box">'+html+'</div>';m.classList.add('active');
    if(opts.closable!==false){m.onclick=(e)=>{if(e.target===m)ui.closeModal();};}
    return m;
  };
  ui.closeModal=function(){$('modal').classList.remove('active');$('modal').innerHTML='';};

  /* ---------- generic helpers ---------- */
  function bar(cls,cur,max,label){
    const pct=Math.max(0,Math.min(100,(cur/max)*100));
    return `<div class="bar-label"><span>${label}</span><span>${Math.round(cur)}/${Math.round(max)}</span></div><div class="bar ${cls}"><i style="width:${pct}%"></i></div>`;
  }
  function rarityClass(r){return 'r-'+r;}
  function relLabel(v){if(v>=60)return ['Союзник',3];if(v>=30)return ['Друг',2];if(v>=5)return ['Доброжелателен',1];if(v>-5)return ['Нейтрален',0];if(v>-30)return ['Недруг',-1];if(v>-60)return ['Враг',-2];return ['Смертельный враг',-3];}

  /* ================= CREATION ================= */
  ui.showCreation=function(){
    creating=true;
    const view=$('view');activeTab='';
    let sel={};
    function prevStats(){
      if(!sel.origin||!sel.cls)return null;
      const o=D.ORIGINS[sel.origin],c=D.CLASSES[sel.cls];const s={};
      Object.keys(D.STATS).forEach(k=>s[k]=1);
      Object.keys(o.mods).forEach(k=>s[k]=GR.core.clamp(s[k]+o.mods[k],1,GR.const.statCap));
      Object.keys(c.mods).forEach(k=>s[k]=GR.core.clamp(s[k]+c.mods[k],1,GR.const.statCap));
      return s;
    }
    function render(){
      const ps=prevStats();
      const statRows=ps?Object.keys(D.STATS).map(k=>`<div class="statline"><div class="nm">${ICON(D.STATS[k].icon)}<span>${D.STATS[k].name}</span></div><div class="val">${ps[k]}</div></div>`).join(''):'';
      const origins=Object.values(D.ORIGINS).map(o=>`<button class="chip ${sel.origin===o.id?'on':''}" data-act="origin" data-id="${o.id}">${ICON(o.icon)}<span>${o.name}</span><small>${o.desc}</small></button>`).join('');
      const classes=Object.values(D.CLASSES).map(c=>`<button class="chip ${sel.cls===c.id?'on':''}" data-act="cls" data-id="${c.id}">${ICON(c.icon)}<span>${c.name}</span><small>${c.desc}</small></button>`).join('');
      const apps=APPEARANCES;
      const app=apps.map((a,i)=>`<button class="chip ${sel.app==i?'on':''}" data-act="app" data-id="${i}" style="min-width:28%">${a}</button>`).join('');
      view.innerHTML=`<div class="screen active fade-in">
        <div class="panel glow center">
          <img src="${img('title')}" style="width:100%;height:130px;object-fit:cover;border-radius:8px" onerror="this.style.display='none'">
          <h2 style="margin-top:8px">Создай своего героя</h2>
          <div class="sub">Королевство пало. Твоя история только начинается.</div>
        </div>
        <div class="panel">
          <div class="field"><label>Имя героя</label><input id="create-name" type="text" maxlength="18" placeholder="Введите имя" value="${esc(sel.name||'')}"></div>
          <div class="field"><label>Пол</label><div class="chips">
            <button class="chip ${sel.gender!=='ж'?'on':''}" data-act="gender" data-id="м">Мужчина</button>
            <button class="chip ${sel.gender==='ж'?'on':''}" data-act="gender" data-id="ж">Женщина</button></div></div>
          <div class="field"><label>Внешность</label><div class="chips">${app}</div></div>
        </div>
        <div class="panel"><div class="section-title">Происхождение</div><div class="chips">${origins}</div>
          ${sel.origin?`<div class="tip-pop" style="margin-top:8px">${D.ORIGINS[sel.origin].start}</div>`:''}</div>
        <div class="panel"><div class="section-title">Род занятий</div><div class="chips">${classes}</div></div>
        ${ps?`<div class="panel"><div class="section-title">Стартовые характеристики</div>${statRows}</div>`:''}
        <button class="btn primary block wide" data-act="start" ${sel.origin&&sel.cls?'':'disabled'}>Начать путь</button>
        <div style="height:12px"></div>
      </div>`;
      refreshTop();
    }
    ui._renderCreation=render;ui._creationSel=sel;
    sel.gender='м';
    render();
  };
  ui.creationPick=function(k,v){const sel=ui._creationSel,input=$('create-name');if(input)sel.name=input.value;sel[k]=v;ui._renderCreation();};

  /* ================= TABS ================= */
  ui.setTab=function(tab){if(creating)return;activeTab=tab;$('view').innerHTML=renderScreen(tab);refreshTop();$('view').scrollTop=0;};
  function renderScreen(tab){
    switch(tab){
      case 'character':return renderCharacter();
      case 'world':return renderWorld();
      case 'inventory':return renderInventory();
      case 'quests':return renderQuests();
      case 'skills':return renderSkills();
      case 'trade':return renderTrade();
      case 'journal':return renderJournal();
      case 'settings':return renderSettings();
    }
    return '';
  }
  ui.refresh=function(){if(creating)return;const v=$('view');if(activeTab)v.innerHTML=renderScreen(activeTab);refreshTop();};

  /* ---------- CHARACTER ---------- */
  function renderCharacter(){
    const p=P();const loc=D.LOCATIONS[p.loc];
    const face=portraitImg('hero');
    const stats=Object.keys(D.STATS).map(k=>{
      const tot=GR.state.totalStat(p,k),eq=tot-(Number(p.stats[k])||0);
      const mod = eq? `<span class="mod ${eq>0?'pos':'neg'}">${eq>0?'+':''}${eq}</span>`:'';
      return `<div class="statline"><div class="nm">${ICON(D.STATS[k].icon)}<span>${D.STATS[k].name}</span>${mod}</div><div class="val">${tot}</div></div>`;
    }).join('');
    const alloc=p.points.stat>0?`<button class="btn gold sm" data-act="allocinfo">Свободно очков: ${p.points.stat}</button>`:`<span class="muted tiny">Очки характеристик: 0</span>`;
    const paper=paperdoll(p);
    const rel=topRelations(p),socialNames=[...(p.companions||[]).map(id=>'Спутник: '+(D.NPCS[id]?D.NPCS[id].name:id)),...(p.alliances||[]).map(id=>'Союз: '+(D.NPCS[id]?D.NPCS[id].name:id))];
    return `<div class="screen active fade-in">
      <div class="panel glow">
        <div class="row">
          <div style="width:84px;height:84px;border-radius:10px;overflow:hidden;border:1px solid var(--line2);flex:0 0 auto;background:#000">
            ${face?`<img src="${face}" style="width:100%;height:100%;object-fit:cover;filter:saturate(.9)">`:ICON('hero')}
          </div>
          <div style="flex:1">
            <div style="font-family:var(--serif);font-size:20px;color:var(--gold-bright)">${esc(p.name)}</div>
            <div class="muted tiny">${D.ORIGINS[p.originId].name} · ${D.CLASSES[p.classId].name} · ${p.gender==='ж'?'жен.':'муж.'}</div>
            <div class="muted tiny">${appearanceName(p.appearance)}</div>
            <div class="muted tiny">${D.LOCATIONS[p.loc].name}</div>
            <div style="margin-top:4px">${bar('xp',p.xp,p.xpNext,'Уровень '+p.level)}</div>
          </div>
        </div>
      </div>
      <div class="panel">${bar('hp',p.hp,p.hpMax,'Здоровье')}${bar('st',p.stamina,p.staminaMax,'Запас сил')}${bar('en',p.energy,p.energyMax,'Энергия')}${bar('hun',p.hunger,100,'Сытость')}${bar('thi',p.thirst,100,'Вода')}</div>
      <div class="panel">
        <div class="section-title">Характеристики ${alloc}</div>
        ${stats}
      </div>
      <div class="panel">
        <div class="section-title">Снаряжение</div>
        <div class="row" style="align-items:flex-start;gap:14px">
          ${paper}
          <div style="flex:1;min-width:0">
            ${equipSummary(p)}
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="section-title">Положение в мире</div>
        <div class="kv"><span class="k">Репутация</span><span class="v ${p.rep>=0?'rar-unusual':'rar-mythic'}">${p.rep>0?'+':''}${p.rep}</span></div>
        <div class="kv"><span class="k">Слава</span><span class="v">${p.fame}</span></div>
        <div class="kv"><span class="k">Карма</span><span class="v ${p.karma>=0?'rar-unusual':'rar-mythic'}">${p.karma>0?'+':''}${p.karma}</span></div>
        <div class="kv"><span class="k">Золото / Серебро / Медь</span><span class="v gold-text">${GR.money.fmt(p.gold)}</span></div>
      </div>
      ${rel?`<div class="panel"><div class="section-title">Отношения</div>${rel}</div>`:''}
      ${socialNames.length?`<div class="panel"><div class="section-title">Спутники и союзы</div>${socialNames.map(x=>`<div class="kv"><span class="k">${esc(x)}</span><span class="v muted">рядом</span></div>`).join('')}</div>`:''}
    </div>`;
  }
  function totalEq(p,k){let v=0;for(const s in p.equipped){const id=p.equipped[s];if(id&&D.ITEMS[id]&&D.ITEMS[id].stats&&D.ITEMS[id].stats[k])v+=D.ITEMS[id].stats[k];}return v;}
  function paperdoll(p){
    const slots=[['head','pd-head'],['neck','pd-neck'],['body','pd-body'],['lhand','pd-lhand'],['rhand','pd-rhand'],['glove','pd-glove'],['ring','pd-ring'],['belt','pd-belt'],['boot','pd-boot']];
    return `<div class="paperdoll">`+slots.map(([s,c])=>{const it=p.equipped[s];const filled=!!it;
      return `<div class="pd-slot ${c} ${filled?'filled':''}" data-act="${filled?'unequip':'none'}" data-slot="${s}">${filled?ICON(D.ITEMS[it].icon):`<span class="lbl">${slotLabel(s)}</span>`}</div>`;
    }).join('')+`</div>`;
  }
  function slotLabel(s){return {head:'Голова',neck:'Шея',body:'Тело',lhand:'Левая',rhand:'Правая',glove:'Перчатки',ring:'Кольцо',belt:'Пояс',boot:'Сапоги'}[s];}
  function catName(c){return {weapon:'Оружие',chest:'Доспех',helm:'Шлем',glove:'Перчатки',boot:'Сапоги',belt:'Пояс',shield:'Щит',amulet:'Амулет',ring:'Кольцо',consumable:'Расходуемое',material:'Ресурс'}[c]||c;}
  function equipSummary(p){
    const e=['head','body','glove','boot','belt','neck','ring','lhand','rhand'].map(s=>{const id=p.equipped[s];if(!id)return '';const it=D.ITEMS[id];
      return `<div class="kv"><span class="k">${slotLabel(s)}</span><span class="v ${rarityClass(it.rarity)}">${it.name}</span></div>`;}).join('');
    return e||'<div class="muted tiny">Ничего не надето.</div>';
  }
  function topRelations(p){
    const arr=Object.keys(p.relations).map(id=>({id,v:p.relations[id]})).sort((a,b)=>b.v-a.v).slice(0,4);
    if(!arr.length)return '';
    return arr.map(r=>{const [lbl,lv]=relLabel(r.v);const w=Math.min(50,Math.abs(r.v)/2);
      return `<div class="row" style="margin:4px 0"><span style="width:90px" class="tiny">${D.NPCS[r.id]?D.NPCS[r.id].name:r.id}</span><div class="rel-bar flex1"><i class="${r.v>=0?'rel-pos':'rel-neg'}" style="width:${w}%"></i></div><span class="tiny muted">${lbl}</span></div>`;}).join('');
  }

  /* ---------- WORLD ---------- */
  function renderWorld(){
    const p=P();const loc=D.LOCATIONS[p.loc];const W=GR.state.current.world;
    const L=LOC_POS[p.loc];
    const nodes=Object.keys(D.LOCATIONS).map(id=>{const lp=LOC_POS[id];const isCur=id===p.loc;
      const reachable=loc.links&&loc.links[id];
      return `<div class="node ${isCur?'cur':''} ${reachable?'':'locked'}" style="left:${lp[0]}%;top:${lp[1]}%" data-act="${reachable?'travel':''}" data-loc="${id}">
        ${ICON(D.LOCATIONS[id].icon)}<span class="tip">${D.LOCATIONS[id].name}${reachable?' · '+loc.links[id]+'д':''}</span></div>`;}).join('');
    const roads=Object.keys(loc.links||{}).map(id=>{const a=LOC_POS[p.loc],b=LOC_POS[id];const dx=b[0]-a[0],dy=b[1]-a[1];const len=Math.hypot(dx,dy);const ang=Math.atan2(dy,dx)*180/Math.PI;
      return `<div class="road" style="left:${a[0]}%;top:${a[1]}%;width:${len}%;transform:rotate(${ang}deg)"></div>`;}).join('');
    const worldLoc=W.locations[loc]||{},controller=worldLoc.controller||loc.controlling,fac=D.FACTIONS[controller],law=worldLoc.law==null?loc.law:worldLoc.law,danger=worldLoc.danger==null?loc.danger:worldLoc.danger;
    const services=(loc.services||[]).map(s=>`<button class="btn sm" data-act="service" data-svc="${s}">${svcLabel(s)}</button>`).join(' ');
    const npcs=(loc.npcs||[]).map(id=>{const n=D.NPCS[id],rel=GR.rel.get(p,id),face=npcPortrait(n);return `<div class="card" data-act="dialog" data-npc="${id}">
      <div class="row"><div style="width:42px;height:42px;border-radius:8px;overflow:hidden;background:#000;flex:0 0 auto">${face?`<img src="${face}" style="width:100%;height:100%;object-fit:cover">`:ICON(n.icon)}</div>
      <div style="flex:1;min-width:0"><div class="row"><span style="font-family:var(--serif);color:var(--gold-bright)">${n.name}</span><span class="right muted tiny">${relLabel(rel)[0]}</span></div>
      <div class="muted tiny">${n.title}</div></div><svg class="ti" viewBox="0 0 24 24" style="width:18px"><path fill="currentColor" d="M9 6l6 6-6 6"/></svg></div></div>`;}).join('');
    const dynQuests=W.dynamicQuests.map(id=>{const q=p.questLog[id],def=GR.quest.def(p,id);if(!q||q.done||!def)return '';const target=def.steps[0]&&def.steps[0].target;return `<div class="qitem"><div class="qt">${esc(def.name)}</div><div class="qd">${esc(def.desc)}</div>${target&&D.LOCATIONS[target]?`<div class="muted tiny">Иди в: ${D.LOCATIONS[target].name}</div>`:''}</div>`;}).join('');
    return `<div class="screen active fade-in">
      <div class="panel glow" style="padding:0;overflow:hidden">
        <img src="${img(LOC_IMG[loc.type]||'village')}" style="width:100%;height:120px;object-fit:cover;filter:saturate(.85) brightness(.8)">
        <div style="padding:10px 12px">
          <div style="font-family:var(--serif);font-size:18px;color:var(--gold-bright)">${loc.name}</div>
          <div class="muted tiny">${loc.region} · ${fac?fac.name:''}</div>
          <div class="tiny" style="margin-top:4px">Закон: ${law}/5 · Опасность: ${danger}/5</div>
          <div class="muted" style="font-size:12px;margin-top:6px">${loc.desc}</div>
        </div>
      </div>
      <div class="panel">
        <div class="section-title">Карта мира</div>
        <div class="map">${roads}${nodes}
          <div class="region-tag" style="left:8%;top:14%">Скалы</div>
          <div class="region-tag" style="left:50%;top:6%">Сердце Королевства</div>
          <div class="region-tag" style="left:6%;top:60%">Тракт</div>
          <div class="region-tag" style="left:70%;top:46%">Топи</div>
        </div>
        <button class="btn primary block wide" data-act="explore">Исследовать окрестности</button>
      </div>
      <div class="panel">
        <div class="section-title">Услуги</div>
        <div class="row" style="flex-wrap:wrap;gap:7px">${services||'<span class="muted tiny">Нет услуг.</span>'}</div>
      </div>
      ${dynQuests?`<div class="panel"><div class="section-title">Слухи и контракты</div>${dynQuests}</div>`:''}
      <div class="panel">
        <div class="section-title">Обитатели</div>
        ${npcs||'<div class="muted tiny">Пусто.</div>'}
      </div>
    </div>`;
  }
  function svcLabel(s){return {rest:'Отдых',heal:'Лечение',shop:'Лавка',trade:'Торговля',craft:'Ремесло',train:'Обучение',tavern:'Таверна',arena:'Арена',bank:'Банк',gather:'Сбор',camp:'Лагерь',blackmarket:'Чёрный рынок',contracts:'Контракты',delivery:'Доставки',herbs:'Травы',repair:'Починка',alchemy:'Алхимия',info:'Слухи',companion:'Спутник'}[s]||s;}

  /* ---------- INVENTORY ---------- */
  function renderInventory(){
    const p=P();
    const inv=p.inventory.slice().filter(s=>D.ITEMS[s.id]&&(invCat==='all'||D.ITEMS[s.id].cat===invCat)).sort((a,b)=>{const A=D.ITEMS[a.id],B=D.ITEMS[b.id];return (A.cat===B.cat?0:(A.cat<'material'?-1:1));});
    const grid=inv.map(s=>{const it=D.ITEMS[s.id];const currentDur=s.dur==null?it.durMax:s.dur;const dur=it.durMax?Math.round(currentDur/it.durMax*100):0;
      return `<div class="slot has ${rarityClass(it.rarity)}" data-act="item" data-uid="${s.uid}" ${tipAttr(s)}>
        ${ICON(it.icon)}<span class="qty">${s.qty>1?s.qty:''}</span>
        ${it.durMax?`<div class="dur"><i style="width:${dur}%;background:${dur<30?'var(--bad)':dur<60?'var(--warn)':'var(--good)'}"></i></div>`:''}
      </div>`;}).join('');
    const empty=`<div class="slot empty"><svg viewBox="0 0 24 24" style="width:40%;opacity:.4"><path fill="currentColor" d="M6 7h12l2 4v9H4v-9z"/></svg></div>`;
    const cats=['all','weapon','chest','helm','glove','boot','belt','shield','amulet','ring','consumable','material'];
    return `<div class="screen active fade-in">
      <div class="panel glow row between"><div><div class="section-title" style="margin:0">Рюкзак</div><div class="muted tiny">${inv.length} предметов · вес ${GR.state.carryWeight(p)}/${GR.state.carryCapacity(p)}${p.encumbered?' · тяжёлый рюкзак':''}</div></div><div class="gold-text" style="font-family:var(--serif)">${GR.money.fmt(p.gold)}</div></div>
      <div class="seg" style="margin-bottom:10px">${cats.map(c=>`<button class="${invCat===c?'on':''}" data-act="invcat" data-c="${c}">${c==='all'?'Всё':({weapon:'Оружие',chest:'Доспех',helm:'Шлемы',glove:'Перч.',boot:'Сапоги',belt:'Пояса',shield:'Щиты',amulet:'Амулеты',ring:'Кольца',consumable:'Зелья',material:'Ресурсы'}[c])}</button>`).join('')}</div>
      <div class="invgrid">${grid||empty}</div>
      <div style="height:10px"></div>
      <div class="panel"><div class="section-title">Снаряжение</div>${equipSummary(p)}</div>
    </div>`;
  }
  function tipAttr(s){const it=D.ITEMS[s.id];return `data-tip="${esc(it.name)}|${it.rarity}|${it.desc||''}"`;}

  /* ---------- QUESTS ---------- */
  function renderQuests(){
    const p=P();
    const active=Object.values(p.questLog).filter(q=>!q.done).map(q=>questCard(q,p));
    const done=p.completed.map(id=>{const q=GR.quest.def(p,id)||D.QUESTS[id];if(!q)return '';return `<div class="qitem"><div class="qt" style="color:var(--muted)">${esc(q.name)}</div><div class="muted tiny">Завершено</div></div>`;}).join('');
    const avail=availableHere(p);
    return `<div class="screen active fade-in">
      <div class="panel glow"><div class="section-title">Активные задания (${active.length})</div>${active.join('')||'<div class="muted tiny">Нет активных заданий. Поговорите с обитателями мира.</div>'}</div>
      ${avail?`<div class="panel"><div class="section-title">Доступно здесь</div>${avail}</div>`:''}
      ${done?`<div class="panel"><div class="section-title">Журнал свершений</div>${done}</div>`:''}
    </div>`;
  }
  function questCard(q,p){
    const def=GR.quest.def(p,q.id)||D.QUESTS[q.id];if(!def)return '';const main=def.type==='main';
    const steps=def.steps.map((st,si)=>{const pr=q.progress[si]||0;const need=st.need||1;const done=pr>=need;
      return `<div class="obj ${done?'done':''}"><span class="chk">${done?'✓':''}</span>${esc(st.text)}${need>1?` (${Math.min(pr,need)}/${need})`:''}</div>`;}).join('');
    return `<div class="qitem ${main?'main':''}"><div class="qt">${main?('Гл. '+def.chapter+': '):''}${esc(def.name)}</div><div class="qd">${esc(def.desc)}</div>${steps}<div class="muted tiny" style="margin-top:5px">Награда: ${GR.quest.rewardText(def)}</div></div>`;
  }
  function availableHere(p){
    const loc=p.loc;const npcs=D.LOCATIONS[loc].npcs||[];
    let out='';
    npcs.forEach(id=>{const qs=GR.quest.available(p,id);if(qs.length)out+=`<div class="card" data-act="dialog" data-npc="${id}"><div class="row"><span style="font-family:var(--serif);color:var(--gold-bright)">${D.NPCS[id].name}</span><span class="right tagpill">${qs.length} зад.</span></div><div class="muted tiny">${qs.map(q=>q.name).join(', ')}</div></div>`;});
    return out;
  }

  /* ---------- SKILLS ---------- */
  function renderSkills(){
    const p=P();
    const trees={combat:[],survival:[],social:[],craft:[],magic:[]};
    Object.values(D.SKILLS).forEach(s=>trees[s.tree].push(s));
    const body=Object.keys(trees).map(t=>{
      const items=trees[t].map(s=>{const rank=p.skills[s.id]||0;const max=s.max;
        const dots=Array.from({length:max},(_,i)=>`<span style="width:9px;height:9px;border-radius:50%;display:inline-block;background:${i<rank?'var(--gold)':'#3a2f25'};margin-right:3px"></span>`).join('');
        const can=p.points.skill>0&&rank<max;
        return `<div class="card ${can?'sel':''}" data-act="${can?'skill':''}" data-sk="${s.id}">
          <div class="row between"><span style="font-family:var(--serif);color:var(--gold-bright)">${s.name}</span><span class="tiny muted">${s.type==='active'?'актив.':'пасс.'}</span></div>
          <div class="muted tiny" style="margin:3px 0">${s.desc}</div>
          <div class="row between"><span>${dots}</span>${can?`<button class="btn gold tiny">+ (${p.points.skill})</button>`:`<span class="tiny ${rank===max?'rar-legendary':''}">${rank===max?'макс':rank+'/'+max}</span>`}</div>
        </div>`;}).join('');
      return `<div class="panel"><div class="section-title">${treeName(t)}</div>${items}</div>`;
    }).join('');
    return `<div class="screen active fade-in"><div class="panel glow row between"><div><div class="section-title" style="margin:0">Навыки</div><div class="muted tiny">Очки навыков: ${p.points.skill}</div></div><div class="muted tiny">Ур. ${p.level}</div></div>${body}</div>`;
  }
  function treeName(t){return {combat:'Бой',survival:'Выживание',social:'Общество',craft:'Ремесло',magic:'Магия'}[t];}

  /* ---------- TRADE ---------- */
  function renderTrade(){
    const p=P();const loc=D.LOCATIONS[p.loc],worldLoc=GR.state.current.world.locations[p.loc]||{},priceMult=Number(worldLoc.priceMult)||loc.priceMult||1;
    const shop=(loc.shop||[]).map(id=>{const it=D.ITEMS[id];if(!it)return '';const price=GR.economy.buyPrice(p,id,p.loc);
      return `<div class="card"><div class="row"><div class="slot has ${rarityClass(it.rarity)}" style="width:40px;height:40px;flex:0 0 auto">${ICON(it.icon)}</div>
        <div style="flex:1;min-width:0"><div class="${rarityClass(it.rarity)}" style="font-size:13px">${it.name}</div><div class="muted tiny">${shortStats(it)}</div></div>
        <button class="btn gold tiny" data-act="buy" data-item="${id}">${GR.money.fmtStr({c:price})}</button></div></div>`;}).join('');
    const haggle=p.haggle&&p.haggle.active&&p.haggle.loc===p.loc&&p.haggle.day===p.time.day;
    const haggleBtn=haggle?`<button class="btn sm" disabled>Торг активен ✓</button>`:`<button class="btn sm" data-act="haggle">Поторговаться</button>`;
    const rec=Object.keys(GR.economy.RECIPES).map(rid=>{const r=GR.economy.RECIPES[rid],skill=p.skills[r.skill]||0;const can=skill>0&&Object.keys(r.in).every(k=>GR.state.countItem(p,k)>=r.in[k])&&(!r.cost||GR.money.canAfford(p,r.cost));
      return `<div class="card"><div class="row between"><span>${r.name}</span><button class="btn sm ${can?'gold':'ghost'}" data-act="craft" data-r="${rid}" ${can?'':'disabled'}>Создать</button></div>
        <div class="muted tiny">Нужно: ${Object.keys(r.in).map(k=>D.ITEMS[k].name+'×'+r.in[k]).join(', ')}${r.cost?`, стоимость ${GR.money.fmtStr(r.cost)}`:''} · навык ${D.SKILLS[r.skill]?D.SKILLS[r.skill].name:r.skill} ${skill?'('+skill+')':'(не изучен)'}</div></div>`;}).join('');
    const rep=repairList(p);const aug=augList(p);
    return `<div class="screen active fade-in">
      <div class="panel glow row between"><div><div class="section-title" style="margin:0">Торговля — ${loc.name}</div><div class="muted tiny">Цены ×${Number(priceMult).toFixed(2)}</div></div>${haggleBtn}</div>
      <div class="panel"><div class="section-title">Лавка (покупка)</div>${shop||'<div class="muted tiny">Здесь не торгуют.</div>'}</div>
      <div class="panel"><div class="section-title">Твой товар (продажа)</div>${sellList(p)}</div>
      <div class="panel"><div class="section-title">Ремесло</div>${rec||'<div class="muted tiny">Нет рецептов.</div>'}</div>
      ${rep?`<div class="panel"><div class="section-title">Починка</div>${rep}</div>`:''}
      ${aug?`<div class="panel"><div class="section-title">Улучшение</div>${aug}</div>`:''}
      <div class="panel"><div class="section-title">Казна</div><div class="gold-text" style="font-family:var(--serif);font-size:18px">${GR.money.fmt(p.gold)}</div></div>
    </div>`;
  }
  function shortStats(it){const parts=[];if(it.dmg)parts.push('урон '+it.dmg);if(it.def)parts.push('броня '+it.def);if(it.crit)parts.push('крит '+it.crit+'%');Object.keys(it.stats||{}).forEach(k=>parts.push(D.STATS[k].short+'+'+it.stats[k]));return parts.join(' · ')||'—';}
  function sellList(p){const sell=p.inventory.filter(s=>{const it=D.ITEMS[s.id];return it.cat==='consumable'||it.cat==='material'||(it.slot&&it.rarity!=='mythic');});
    if(!sell.length)return '<div class="muted tiny">Нечего продавать.</div>';
    return sell.map(s=>{const it=D.ITEMS[s.id];const price=GR.economy.sellPrice(p,it.id,p.loc);
      return `<div class="card"><div class="row"><div class="slot has ${rarityClass(it.rarity)}" style="width:40px;height:40px;flex:0 0 auto">${ICON(it.icon)}</div>
        <div style="flex:1;min-width:0"><div class="${rarityClass(it.rarity)}" style="font-size:13px">${it.name}${s.qty>1?' ×'+s.qty:''}</div><div class="muted tiny">${shortStats(it)}</div></div>
        <button class="btn tiny" data-act="sell" data-uid="${s.uid}">${GR.money.fmtStr({c:price})}</button></div></div>`;}).join('');}
  function repairList(p){
    const arr=p.inventory.filter(s=>{const it=D.ITEMS[s.id];return it&&it.durMax&&(s.dur==null?it.durMax:s.dur)<it.durMax;}).map(s=>({uid:s.uid,id:s.id,dur:s.dur}));
    ['head','body','glove','boot','belt','neck','ring','lhand','rhand'].forEach(slot=>{const e=GR.state.getEquipEntry(p,slot),it=e&&D.ITEMS[e.id];if(it&&it.durMax&&e.dur<it.durMax)arr.push({uid:e.uid,id:e.id,dur:e.dur});});
    if(!arr.length)return '';
    return arr.map(s=>{const it=D.ITEMS[s.id],current=s.dur==null?it.durMax:s.dur,cost=Math.max(0,Math.round((it.durMax-current)*it.cost*.05*(1-(p.skills.repair||0)*.25)));return `<div class="card"><div class="row between"><span>${it.name} (${Math.round(current)}/${it.durMax})</span><button class="btn sm" data-act="repair" data-uid="${s.uid}">${GR.money.fmtStr({c:cost})}</button></div></div>`;}).join('');
  }
  function augList(p){
    const arr=p.inventory.filter(s=>{const it=D.ITEMS[s.id];return it&&((it.slot&&it.cat!=='consumable')||it.cat==='weapon'||it.cat==='shield');}).map(s=>({uid:s.uid,id:s.id,bonus:s.bonus||{}}));
    ['head','body','glove','boot','belt','neck','ring','lhand','rhand'].forEach(slot=>{const e=GR.state.getEquipEntry(p,slot),it=e&&D.ITEMS[e.id];if(it&&it.slot)arr.push({uid:e.uid,id:e.id,bonus:e.bonus||{}});});
    if(!arr.length)return '';
    return arr.map(s=>{const it=D.ITEMS[s.id],level=s.bonus.level||0,max=2+(p.skills.craft_mastery||0);return `<div class="card"><div class="row between"><span>${it.name} ${level?`(+${level})`:''}</span><button class="btn sm ghost" data-act="augment" data-uid="${s.uid}" ${level>=max?'disabled':''}>${level>=max?'Максимум':'Улучшить'}</button></div><div class="muted tiny">Нужно: руда×2${it.rarity!=='common'?' , янтарь×1':''} · уровень ${level}/${max}</div></div>`;}).join('');
  }

  /* ---------- JOURNAL ---------- */
  function renderJournal(){
    const p=P();const W=GR.state.current.world;
    const events=W.events.map(e=>`<div class="kv"><span class="k">День ${e.day}</span><span class="v" style="text-align:right;max-width:75%">${esc(e.text)}</span></div>`).join('')||'<div class="muted tiny">Мир пока молчит.</div>';
    const best=Object.keys(p.bestiary).map(id=>{const b=p.bestiary[id];const wk=Object.keys(b.weak||{}).join(', ');
      return `<div class="card"><div class="row"><div class="slot has" style="width:42px;height:42px;flex:0 0 auto">${ICON(b.icon)}</div><div style="flex:1"><div style="font-family:var(--serif);color:var(--gold-bright)">${b.name}</div><div class="muted tiny">Убито: ${b.kills} · ур.${b.lvl}</div><div class="tiny rar-mythic">Слабость: ${wk||'—'}</div></div></div></div>`;}).join('');
    const ach=ACHIEVEMENTS.map(a=>{const got=p.achievements[a.id];return `<div class="kv"><span class="k">${got?'✓ ':'○ '}${a.name}</span><span class="v muted">${a.desc}</span></div>`;}).join('');
    const st=p.stats_total;
    return `<div class="screen active fade-in">
      <div class="panel glow"><div class="section-title">Хроники мира</div>${events}</div>
      <div class="panel"><div class="section-title">Бестиарий (${Object.keys(p.bestiary).length})</div>${best||'<div class="muted tiny">Врагов пока не встречено.</div>'}</div>
      <div class="panel"><div class="section-title">Достижения</div>${ach}</div>
      <div class="panel"><div class="section-title">Статистика</div>
        <div class="kv"><span class="k">Убито врагов</span><span class="v">${st.kills}</span></div>
        <div class="kv"><span class="k">Сражений</span><span class="v">${st.battles}</span></div>
        <div class="kv"><span class="k">Смертей</span><span class="v">${st.deaths}</span></div>
        <div class="kv"><span class="k">Завершено заданий</span><span class="v">${st.quests}</span></div>
        <div class="kv"><span class="k">Заработано монет</span><span class="v">${GR.money.fmtStr({c:st.goldEarned})}</span></div>
      </div>
    </div>`;
  }

  /* ---------- SETTINGS ---------- */
  function renderSettings(){
    const p=P();
    return `<div class="screen active fade-in">
      <div class="panel glow"><div class="section-title">Сохранение</div>
        <button class="btn primary block wide" data-act="save">Сохранить игру</button>
        <div style="height:7px"></div>
        <button class="btn block wide" data-act="export">Экспорт (резервная копия)</button>
        <div style="height:7px"></div>
        <button class="btn block wide" data-act="import">Импорт копии</button>
        <div style="height:7px"></div>
        <button class="btn ghost block wide" data-act="fullscreen">На весь экран</button>
      </div>
      <div class="panel"><div class="section-title">Инструменты разработчика</div>
        <button class="btn block wide" data-act="balance">Прогнать авто-тесты баланса</button>
      </div>
      <div class="panel"><div class="section-title">Описание</div>
        <div class="muted" style="font-size:12px">«Хроники Павшего Королевства» — мрачная средневековая RPG. Королевство пало, но искра наследия жива. Путешествуйте, сражайтесь, торгуйте и вершите судьбу мира. PWA: работает офлайн, сохраняет прогресс автоматически.</div>
      </div>
      <div class="panel"><div class="section-title danger" style="color:var(--bad)">Опасная зона</div>
        <button class="btn danger block wide" data-act="reset">Начать заново (удалить сохранение)</button>
      </div>
    </div>`;
  }

  /* ================= ACTIONS ================= */
  function autosave(){if(S())GR.save.save('auto',S(),()=>{});}
  function after(){const p=P();if(!p)return;GR.state.recompute(p);if(GR.quest&&GR.quest.refresh)GR.quest.refresh(p);checkAchievements();autosave();ui.refresh();}

  ui.act=function(a,el){
    const p=P();
    switch(a){
      case 'tab':ui.setTab(el.dataset.tab);break;
      case 'start':{
        const name=$('create-name').value.trim();
        const sel=ui._creationSel;
        if(!name){ui.toast('Введите имя героя');return;}
        const S0=GR.state.newGame({name,gender:sel.gender,appearance:sel.app,origin:sel.origin,cls:sel.cls});
        GR.state.current=S0;autosave();creating=false;activeTab='character';ui.setTab('character');
        ui.toast('Добро пожаловать, '+name+'!');
        break;}
      case 'origin':ui.creationPick('origin',el.dataset.id);break;
      case 'cls':ui.creationPick('cls',el.dataset.id);break;
      case 'gender':ui.creationPick('gender',el.dataset.id);break;
      case 'app':ui.creationPick('app',parseInt(el.dataset.id));break;
      case 'allocinfo':{
        ui.modal(`<h2>Распределение</h2><p class="muted">Свободно очков: <b class="gold-text">${p.points.stat}</b>. Нажимайте на характеристику в разделе «Герой», чтобы потратить очко.</p>
          <div>${Object.keys(D.STATS).map(k=>`<button class="btn block wide" data-act="alloc" data-stat="${k}" ${p.points.stat>0?'':'disabled'}>${D.STATS[k].name} (${GR.state.totalStat(p,k)}) +1</button><div style="height:6px"></div>`).join('')}</div>
          <button class="btn ghost block wide" data-act="closemodal">Закрыть</button>`);
        break;}
      case 'alloc':{if(p.points.stat<=0)break;const k=el.dataset.stat;if(p.stats[k]<GR.const.statCap){p.stats[k]++;p.points.stat--;after();}break;}
      case 'unequip':{GR.state.unequip(p,el.dataset.slot);after();break;}
      case 'item':openItem(el.dataset.uid);break;
      case 'invcat':invCat=el.dataset.c;ui.refresh();break;
      case 'travel':doTravel(el.dataset.loc);break;
      case 'explore':doExplore();break;
      case 'service':doService(el.dataset.svc);break;
      case 'dialog':openDialog(el.dataset.npc);break;
      case 'acceptq':acceptQuest(el.dataset.q);break;
      case 'qchoice':resolveChoice(el.dataset.q,el.dataset.c);break;
      case 'payq':{const r=GR.quest.pay(p,el.dataset.q);ui.toast(r.msg);if(r.ok){ui.closeModal();after();}break;}
      case 'exchange':{const from=el.dataset.from,to=el.dataset.to,amount=parseInt(el.dataset.amount)||1,rates={c:1,s:100,g:10000},cost={[from]:amount},reward={[to]:amount*rates[from]/rates[to]};if(!GR.money.sub(p,cost)){ui.toast('Не хватает монет.');break;}GR.money.add(p,reward);ui.toast('Обмен выполнен: '+GR.money.fmtStr(reward));after();break;}
      case 'buy':{const r=GR.economy.buy(p,el.dataset.item,1,p.loc);ui.toast(r.msg);after();break;}
      case 'sell':{const stack=p.inventory.find(s=>s.uid===el.dataset.uid);if(!stack){ui.toast('Предмет уже отсутствует.');break;}const r=GR.economy.sell(p,stack.id,1,p.loc,stack.uid);ui.toast(r.msg);after();break;}
      case 'usecombat':{const c=GR.combat.cur;const stack=p.inventory.find(s=>s.uid===el.dataset.uid);if(!c||c.over||!stack){ui.toast('Предмет недоступен.');ui.closeModal();break;}const used=GR.combat.playerUseItem(stack.id,c._sel||0,stack.uid);ui.closeModal();if(!used)ui.toast('Сейчас этот предмет не нужен.');break;}
      case 'haggle':doHaggle();break;
      case 'craft':{const r=GR.economy.craft(p,el.dataset.r);ui.toast(r.msg);after();break;}
      case 'repair':{const r=GR.economy.repair(p,el.dataset.uid);ui.toast(r.msg);after();break;}
      case 'augment':{const r=GR.economy.augment(p,el.dataset.uid);ui.toast(r.msg);after();break;}
      case 'skill':allocSkill(el.dataset.sk);break;
      case 'closemodal':ui.closeModal();break;
      case 'save':GR.save.save('auto',S(),()=>ui.toast('Сохранено.'));break;
      case 'export':{const code=GR.save.exportSave(S());ui.modal(`<h2>Экспорт</h2><p class="muted tiny">Скопируйте код и сохраните его. Импортируйте позже через Настройки.</p><textarea style="width:100%;height:160px;background:#0e0b07;color:var(--ink);border:1px solid var(--line2);border-radius:8px;padding:8px;font-size:11px" readonly onclick="this.select()">${esc(code)}</textarea><button class="btn gold block wide" data-act="closemodal" onclick="navigator.clipboard&&navigator.clipboard.writeText(this.previousElementSibling.value)">Копировать</button>`);break;}
      case 'import':{ui.modal(`<h2>Импорт</h2><textarea id="imp" style="width:100%;height:160px;background:#0e0b07;color:var(--ink);border:1px solid var(--line2);border-radius:8px;padding:8px;font-size:11px"></textarea><button class="btn gold block wide" data-act="doimport">Загрузить</button><button class="btn ghost block wide" data-act="closemodal">Отмена</button>`);break;}
      case 'doimport':{const v=$('imp').value.trim();const st=GR.save.importSave(v);if(st){GR.state.current=st;autosave();ui.closeModal();ui.refresh();ui.toast('Копия загружена.');}else ui.toast('Неверный код.');break;}
      case 'fullscreen':{try{if(!document.fullscreenElement){if(!document.documentElement.requestFullscreen){ui.toast('Полноэкранный режим не поддерживается браузером.');break;}const result=document.documentElement.requestFullscreen();if(result&&result.catch)result.catch(()=>ui.toast('Браузер отклонил полноэкранный режим.'));}else{const result=document.exitFullscreen();if(result&&result.catch)result.catch(()=>{});}}catch(e){ui.toast('Полноэкранный режим недоступен.');}break;}
      case 'balance':{const r=GR.balance.run();ui.modal('<h2>Авто-тесты баланса</h2>'+r.out.map(o=>`<div class="kv"><span class="k ${o.ok?'rar-unusual':'rar-mythic'}">${o.ok?'✓':'✗'}</span><span class="v">${esc(o.t)}</span></div>`).join('')+`<button class="btn gold block wide" data-act="closemodal">Закрыть</button>`);break;}
      case 'reset':{ui.modal('<h2>Начать заново?</h2><p class="muted">Текущее сохранение будет удалено безвозвратно.</p><button class="btn danger block wide" data-act="doreset">Да, удалить</button><button class="btn ghost block wide" data-act="closemodal">Отмена</button>');break;}
      case 'doreset':{GR.save.remove('auto',()=>{GR.state.current=null;GR.combat.cur=null;ui.closeModal();creating=true;ui.showCreation();});break;}
      case 'continue':continueGame();break;
      case 'combat':combatAction(el.dataset.cact,el);break;
      case 'cselect':GR.combat.cur._sel=parseInt(el.dataset.i);renderCombat(GR.combat.cur);break;
    }
  };

  /* ---------- item detail ---------- */
  function openItem(uid){
    const p=P();const s=p.inventory.find(x=>x.uid===uid);if(!s)return;const it=D.ITEMS[s.id];
    const st=Object.keys(it.stats||{}).map(k=>D.STATS[k].name+' +'+it.stats[k]).join(', ')||'—';
    const canEq=!!it.slot, canUse=!!it.use, isMat=it.cat==='material';
    ui.modal(`<div class="row" style="gap:10px"><div class="slot has ${rarityClass(it.rarity)}" style="width:56px;height:56px;flex:0 0 auto">${ICON(it.icon)}</div>
      <div><div class="${rarityClass(it.rarity)}" style="font-family:var(--serif);font-size:17px">${it.name}</div>
      <div class="muted tiny">${D.RAR[it.rarity].name} · ${catName(it.cat)} · ур.${it.lvl}</div></div></div>
      <div class="divider"></div>
      <div class="kv"><span class="k">Характеристики</span><span class="v tt-stat">${st}</span></div>
      ${it.dmg?`<div class="kv"><span class="k">Урон</span><span class="v">${it.dmg}</span></div>`:''}
      ${it.def?`<div class="kv"><span class="k">Броня</span><span class="v">${it.def}</span></div>`:''}
      ${it.crit?`<div class="kv"><span class="k">Крит</span><span class="v">${it.crit}%</span></div>`:''}
      <div class="kv"><span class="k">Вес</span><span class="v">${it.weight}</span></div>
      ${it.durMax?`<div class="kv"><span class="k">Прочность</span><span class="v">${s.dur==null?it.durMax:s.dur}/${it.durMax}</span></div>`:''}
      <div class="kv"><span class="k">Цена</span><span class="v gold-text">${GR.money.fmtStr({c:it.cost})}</span></div>
      <div class="tip-pop" style="margin:8px 0">${esc(it.desc||'')}</div>
      <div class="row" style="gap:7px;flex-wrap:wrap">
        ${canEq?`<button class="btn primary" data-act="doequip" data-uid="${uid}">Надеть</button>`:''}
        ${canUse?`<button class="btn gold" data-act="douse" data-uid="${uid}">Использовать</button>`:''}
        ${!isMat&&!canEq&&!canUse?`<button class="btn" data-act="dosell" data-uid="${uid}">Продать</button>`:''}
        <button class="btn ghost" data-act="closemodal">Закрыть</button>
      </div>`);
    // wire equip/use/sell buttons lazily via extra acts
  }
  // extend act for item buttons
  const _act=ui.act;
  ui.act=function(a,el){if(a==='doequip'){GR.state.equip(P(),el.dataset.uid);ui.closeModal();after();return;}
    if(a==='douse'){useItem(el.dataset.uid);return;}
    if(a==='dosell'){const p=P();const stack=p.inventory.find(s=>s.uid===el.dataset.uid);if(!stack){ui.closeModal();return;}const r=GR.economy.sell(p,stack.id,1,p.loc,stack.uid);ui.closeModal();ui.toast(r.msg);after();return;}
    _act(a,el);};
  function useItem(uid){
    const p=P();const s=p.inventory.find(x=>x.uid===uid);if(!s)return;const it=D.ITEMS[s.id];if(!it.use){ui.toast('Нельзя использовать.');return;}
    if(GR.combat.cur&&!GR.combat.cur.over){
      GR.combat.playerUseItem(it.id,GR.combat.cur._sel||0,uid);ui.closeModal();return;
    }
    const r=GR.state.useItem(p,uid);
    ui.toast(r.msg);ui.closeModal();after();
  }

  /* ---------- travel / explore / services ---------- */
  function encounterPool(L,p){
    const questTargets=new Set();Object.values(p.questLog||{}).forEach(q=>{if(!q||q.done)return;const def=GR.quest.def(p,q.id);(def&&def.steps||[]).forEach(st=>{if(st.type==='kill'&&D.ENEMIES[st.target])questTargets.add(st.target);});});
    return (L.enemies||[]).filter(id=>D.ENEMIES[id]&&(questTargets.has(id)||(!D.ENEMIES[id].boss&&D.ENEMIES[id].lvl<=p.level+2)));
  }
  function doTravel(loc){
    const p=P();const cost=D.LOCATIONS[p.loc].links[loc];if(!cost)return;
    const danger=(GR.state.current.world.locations[loc]&&GR.state.current.world.locations[loc].danger!=null)?GR.state.current.world.locations[loc].danger:D.LOCATIONS[loc].danger;
    ui.modal(`<h2>В путь: ${D.LOCATIONS[loc].name}</h2><p class="muted">Дорога займёт около ${cost} дн. Возможны стычки (опасность ${danger}/5).</p>
      <button class="btn primary block wide" data-act="dotravel" data-loc="${loc}" data-cost="${cost}">Отправиться</button>
      <button class="btn ghost block wide" data-act="closemodal">Остаться</button>`);
  }
  // extend act for dotravel
  const _act2=ui.act;
  ui.act=function(a,el){if(a==='dotravel'){const loc=el.dataset.loc,cost=parseInt(el.dataset.cost);ui.closeModal();travelTo(loc,cost);return;}_act2(a,el);};
  function travelTo(loc,cost){
    const p=P();GR.world.advanceTime(cost);p.loc=loc;p.explored[loc]=true;
    GR.quest.notify(p,'travel',loc);GR.quest.notify(p,'enter',loc);
    // random encounter en route
    const L=D.LOCATIONS[loc],worldDanger=(GR.state.current.world.locations[loc]&&GR.state.current.world.locations[loc].danger!=null)?GR.state.current.world.locations[loc].danger:L.danger;const chance=0.12+cost*0.04+worldDanger*0.05;
    const pool=encounterPool(L,p);if(GR.core.chance(chance)&&pool.length){const eid=GR.core.pick(pool);startCombat([{id:eid}],{loc,scaleEnemies:!D.ENEMIES[eid].boss,onWin:()=>{ui.toast('Вы добрались до '+L.name);after();},onLose:()=>{after();}});return;}
    ui.toast('Вы прибыли в '+L.name);after();
  }
  function doExplore(){
    const p=P();const L=D.LOCATIONS[p.loc];p.stats_total.explores++;
    GR.world.advanceTime(0.3);
    GR.quest.notify(p,'explore',p.loc);
    let msg='Вы осмотрели окрестности. ';
    if(GR.core.chance(0.6)){const got=GR.economy.gather(p,p.loc);msg+='Найдено: '+got.join(', ')+'.';}
    if(GR.core.chance(0.3)){msg+=' Наткнулись на следы.';}
    const worldDanger=(GR.state.current.world.locations[p.loc]&&GR.state.current.world.locations[p.loc].danger!=null)?GR.state.current.world.locations[p.loc].danger:L.danger;
    const pool=encounterPool(L,p);if(pool.length&&GR.core.chance(0.35+worldDanger*0.05)){
      const eid=GR.core.pick(pool);ui.toast('Враг! '+D.ENEMIES[eid].name);
      startCombat([{id:eid}],{loc:p.loc,scaleEnemies:!D.ENEMIES[eid].boss,onWin:()=>{after();},onLose:()=>{after();}});return;}
    if(GR.core.chance(0.15)){const g={c:GR.core.randInt(5,40)};GR.money.add(p,g);msg+=' Нашли '+GR.money.fmtStr(g)+'.';}
    ui.toast(msg);after();
  }
  function doService(svc,npcId){
    const p=P();if(!p)return;
    switch(svc){
      case 'rest':{const cost={c:20};if(!GR.money.sub(p,cost)){ui.toast('Отдых стоит 20 медных.');break;}GR.world.advanceTime(.5);p.hp=p.hpMax;p.stamina=p.staminaMax;p.energy=p.energyMax;ui.toast('Вы отдохнули. Силы восстановлены.');after();break;}
      case 'heal':{const cost={c:200};if(!GR.money.sub(p,cost)){ui.toast('Не хватает денег (2с).');break;}p.hp=p.hpMax;ui.toast('Раны затянулись.');after();break;}
      case 'craft':case 'shop':case 'trade':case 'herbs':case 'repair':case 'alchemy':ui.setTab('trade');break;
      case 'train':doTrain();break;
      case 'tavern':{const cost={c:15};if(!GR.money.sub(p,cost)){ui.toast('Нет мелочи.');break;}GR.world.advanceTime(.25);const e=GR.state.current.world.events[0];ui.toast(e?('Слухи: '+e.text):'Тихий вечер у очага.');after();break;}
      case 'arena':arenaFight();break;
      case 'gather':GR.world.advanceTime(.25);p.stats_total.explores++;{const got=GR.economy.gather(p,p.loc);ui.toast('Собрано: '+(got.join(', ')||'ничего'));}after();break;
      case 'camp':GR.world.advanceTime(.4);p.hp=Math.min(p.hpMax,p.hp+Math.round(p.hpMax*.4));p.stamina=p.staminaMax;ui.toast('Лагерь разбит. Немного сил вернулось.');after();break;
      case 'blackmarket':ui.setTab('trade');ui.toast('Чёрный рынок открывает свой прилавок.');break;
      case 'contracts':case 'delivery':ui.setTab('quests');break;
      case 'info':{const e=GR.state.current.world.events[0];ui.modal(`<h2>Слухи</h2><p class="muted">${e?esc(e.text):'Пока никто не знает новостей.'}</p><button class="btn ghost block wide" data-act="closemodal">Закрыть</button>`);break;}
      case 'companion':{const id=npcId;if(!id||!D.NPCS[id]){ui.toast('Здесь некого пригласить.');break;}if(p.companions.includes(id)){ui.toast('Уже идёт с вами.');break;}if(GR.rel.get(p,id)<20){ui.toast('Нужно отношение «Друг» (20).');break;}p.companions.push(id);GR.rel.add(p,id,-5);ui.closeModal();ui.toast(D.NPCS[id].name+' согласился сопровождать вас.');after();break;}
      case 'bank':ui.modal(`<h2>Обмен монет</h2><p class="muted">1 золото = 100 серебра = 10000 меди.</p><button class="btn block wide" data-act="exchange" data-from="g" data-to="s" data-amount="1">1 золото → 100 серебра</button><div style="height:6px"></div><button class="btn block wide" data-act="exchange" data-from="s" data-to="c" data-amount="1">1 серебро → 100 меди</button><div style="height:6px"></div><button class="btn ghost block wide" data-act="closemodal">Закрыть</button>`);break;
      default:ui.toast('Эта услуга сейчас недоступна.');
    }
  }
  function doTrain(){
    const p=P();const cost={c:500};
    ui.modal(`<h2>Обучение</h2><p class="muted">Наставник требует ${GR.money.fmtStr(cost)} за урок. Выберите характеристику.</p>
      ${Object.keys(D.STATS).map(k=>`<button class="btn block wide" data-act="dotrain" data-stat="${k}" ${GR.money.canAfford(p,cost)&&p.stats[k]<GR.const.statCap?'':'disabled'}>${D.STATS[k].name} (${p.stats[k]}) +1</button><div style="height:5px"></div>`).join('')}
      <button class="btn ghost block wide" data-act="closemodal">Уйти</button>`);
  }
  const _act3=ui.act;
  ui.act=function(a,el){if(a==='dotrain'){const p=P(),k=el.dataset.stat,cost={c:500};if(!D.STATS[k]||p.stats[k]>=GR.const.statCap){ui.toast('Предел характеристики достигнут.');return;}if(GR.money.sub(p,cost)){p.stats[k]++;ui.closeModal();after();ui.toast('Характеристика увеличена.');}else ui.toast('Не хватает денег (5с).');return;}_act3(a,el);};
  function arenaFight(){
    const p=P();const lvl=Math.max(1,p.level);const pool=['wolf','boar','forest_bandit','city_thug','skeleton','ghoul','dark_spider'];
    const eid=pool[Math.min(pool.length-1,Math.floor(lvl/2))];
    ui.toast('Арена: '+D.ENEMIES[eid].name+'!');
    startCombat([{id:eid}],{loc:p.loc,isArena:true,onWin:(r)=>{const g={c:Math.round(GR.money.toCopper(r.gold)*1.5)+100};GR.money.add(P(),g);ui.toast('Победа на арене! +'+GR.money.fmtStr(g));after();},onLose:()=>{ui.toast('Арена победила вас...');after();}});
  }
  function doHaggle(){
    const p=P();if(p.haggle&&p.haggle.active&&p.haggle.loc===p.loc&&p.haggle.day===p.time.day){ui.toast('Торг уже согласован в этом месте.');return;}
    GR.world.advanceTime(.1);const ok=GR.economy.haggle(p,null,p.loc,'buy');
    if(ok){p.haggle={loc:p.loc,active:true,day:p.time.day};ui.toast('Торг удался! Цены улучшены здесь.');}
    else ui.toast('Торговец непреклонен. Попробуйте в другой день.');after();
  }

  /* ---------- quests / dialog ---------- */
  function acceptQuest(id){
    const p=P(),def=GR.quest.def(p,id);if(GR.quest.accept(p,id)){ui.closeModal();ui.toast('Задание принято: '+(def?def.name:id));after();}
    else{ui.toast('Не удалось принять.');}
  }
  function resolveChoice(qid,cid){
    const p=P();const ch=GR.quest.resolveChoice(p,qid,cid);if(ch){ui.closeModal();ui.toast('Решено.');after();}
  }
  function openDialog(npcId){
    const p=P(),n=D.NPCS[npcId];if(!n)return;GR.quest.notify(p,'talk',npcId);GR.quest.refresh(p);
    if(npcId==='lady_selene'&&p.questLog.main_2&&!GR.state.hasItem(p,'vargas_letter')){GR.state.addItem(p,'vargas_letter',1);p.flags.got_vargas_letter=true;ui.toast('Леди Селена передала вам письмо герцога.');}
    const rel=GR.rel.get(p,npcId),face=npcPortrait(n),quests=GR.quest.available(p,npcId);
    const qhtml=quests.map(q=>`<button class="choice" data-act="acceptq" data-q="${q.id}"><span class="tag bonus">Задание</span>${esc(q.name)}<div class="muted tiny">${esc(q.desc)}</div></button>`).join('');
    const active=Object.values(p.questLog).map(q=>({q,def:GR.quest.def(p,q.id)})).filter(x=>x.def&&(x.def.giver===npcId||(x.def.steps||[]).some(s=>s.target===npcId)));
    const activeHtml=active.map(({q,def})=>{
      const pay=def.steps&&def.steps.some(s=>s.type==='pay')?`<button class="btn sm gold" data-act="payq" data-q="${q.id}">Оплатить сведения</button>`:'';
      const choices=(def.choices||[]).map(c=>`<button class="choice" data-act="qchoice" data-q="${q.id}" data-c="${c.id}">${esc(c.text)}</button>`).join('');
      return `<div class="card"><div class="qt">${esc(def.name)}</div>${pay}${choices}</div>`;
    }).join('');
    const canRomance=n.romance&&rel>=40&&!p.flags['rom_'+npcId];
    const romance=canRomance?`<button class="choice" data-act="romance" data-npc="${npcId}"><span class="tag rom">Роман</span>Признаться в чувствах</button>`:'';
    const alliance=!p.alliances.includes(npcId)&&rel>=30?`<button class="btn sm" data-act="alliance" data-npc="${npcId}">Предложить союз</button>`:'';
    const companion=p.companions.includes(npcId)?`<button class="btn sm danger" data-act="betray" data-npc="${npcId}">Разорвать спутничество</button>`:'';
    const svcBtns=(n.services||[]).filter(s=>s!=='shop'&&s!=='trade').map(s=>`<button class="btn sm" data-act="dialogsvc" data-svc="${s}" data-npc="${npcId}">${svcLabel(s)}</button>`).join(' ');
    const tradeBtn=(n.services||[]).includes('shop')||(n.services||[]).includes('trade')?`<button class="btn sm gold" data-act="dialogtrade" data-npc="${npcId}">Торговля</button>`:'';
    const talkChoices=[['kind','Вежливо расспросить'],['press','Настаивать на правде']].map(([id,label])=>{const flag='talk_'+npcId+'_'+id;return p.flags[flag]?`<span class="muted tiny">${label}: уже обсудили</span>`:`<button class="choice" data-act="dialogchoice" data-npc="${npcId}" data-c="${id}">${label}</button>`;}).join('');
    const originLabels={peasant:'Говорить о родной деревне',soldier:'Упомянуть военную службу',noble:'Напомнить о дворянском роде',merchant:'Обменяться торговыми новостями',hunter:'Говорить о лесах и следах',fugitive:'Рассказать о побеге',mercenary:'Обсудить наёмный контракт'},originFlag='origin_talk_'+npcId;
    const originChoice=!p.flags[originFlag]?`<button class="choice" data-act="origin_dialog" data-npc="${npcId}"><span class="tag req">Происхождение</span>${originLabels[p.originId]||'Рассказать о своём прошлом'}</button>`:'';
    ui.modal(`<img class="dialog-portrait" src="${face||''}" onerror="this.style.display='none'" style="${face?'':'display:none'}">
      <div class="dialog-name">${n.name}</div>
      <div class="muted tiny">${n.title} · ${relLabel(rel)[0]}</div>
      <div class="dialog-text">${dialogLine(n,p)}</div>
      ${activeHtml?`<div class="section-title">Решения и платежи</div>${activeHtml}`:''}
      ${qhtml?`<div class="section-title">Задания</div>${qhtml}`:''}
      <div class="section-title">Разговор</div>${talkChoices}${originChoice}
      <div class="row" style="flex-wrap:wrap;gap:7px;margin:8px 0">${svcBtns}${tradeBtn}${romance}${alliance}${companion}</div>
      <button class="btn ghost block wide" data-act="closemodal">Проститься</button>`);
  }
  function dialogLine(n,p){
    const origin=p.flags['origin_'+p.originId]?`<div class="muted tiny" style="margin-top:5px">Ваше происхождение открывает особый тон разговора.</div>`:'';
    return `${n.name} (${n.personality}): «${n.history}»${n.interests&&n.interests.length?`<div class="muted tiny" style="margin-top:5px">Интересы: ${esc(n.interests.join(', '))}</div>`:''}${origin}`;
  }
  // extend act for dialog extras
  const _act4=ui.act;
  ui.act=function(a,el){if(a==='dialogsvc'){ui.closeModal();doService(el.dataset.svc,el.dataset.npc);return;}
    if(a==='origin_dialog'){const p=P(),id=el.dataset.npc;let amount=4;if(p.originId==='noble'&&id==='brann')amount=-2;if(p.originId==='fugitive'&&id==='capt_liona')amount=-5;p.flags['origin_talk_'+id]=true;GR.rel.add(p,id,amount);ui.closeModal();ui.toast(amount>=0?'Прошлое открыло новый тон разговора.':'Разговор оказался болезненным.');after();return;}
    if(a==='dialogtrade'){ui.closeModal();ui.setTab('trade');return;}
    if(a==='dialogchoice'){const p=P(),id=el.dataset.npc,choice=el.dataset.c,flag='talk_'+id+'_'+choice;if(p.flags[flag])return;let msg;if(choice==='kind'){GR.rel.add(p,id,2);p.karma=GR.core.clamp(p.karma+1,-100,100);msg='Разговор стал теплее.';}else{const chance=GR.core.clamp(.25+(GR.state.totalStat(p,'cha')+GR.state.totalStat(p,'per'))*.015,.2,.85);if(GR.core.chance(chance)){GR.rel.add(p,id,4);msg='Вы добились откровенного ответа.';}else{GR.rel.add(p,id,-3);msg='Собеседник закрылся.';}}p.flags[flag]=true;ui.closeModal();ui.toast(msg);after();return;}
    if(a==='alliance'){const p=P(),id=el.dataset.npc;if(!p.alliances.includes(id))p.alliances.push(id);p.flags['alliance_'+id]=true;GR.rel.add(p,id,5);ui.closeModal();ui.toast('Союз с '+D.NPCS[id].name+' заключён.');after();return;}
    if(a==='betray'){const p=P(),id=el.dataset.npc;p.companions=p.companions.filter(x=>x!==id);GR.rel.add(p,id,-30);p.karma=GR.core.clamp(p.karma-10,-100,100);p.flags['betrayed_'+id]=true;ui.closeModal();ui.toast(D.NPCS[id].name+' ушёл. Ваш выбор будет помнить мир.');after();return;}
    if(a==='romance'){const p=P();const id=el.dataset.npc;GR.rel.add(p,id,12);p.flags['rom_'+id]=true;if(!p.achievements.romance){p.achievements.romance=true;}ui.closeModal();ui.toast('Сердечная тайна с '+D.NPCS[id].name+'...');after();return;}
    _act4(a,el);};

  /* ---------- skills ---------- */
  function allocSkill(sk){
    const p=P();if(p.points.skill<=0)return;const def=D.SKILLS[sk];const rank=p.skills[sk]||0;if(rank>=def.max){ui.toast('Максимум ранга.');return;}
    p.skills[sk]=rank+1;p.points.skill--;after();ui.toast('Навык '+def.name+' '+p.skills[sk]+'/'+def.max);
  }

  /* ================= COMBAT ================= */
  function startCombat(enemies,opts){
    opts=opts||{};$('combat-log').innerHTML='';$('combat-arena').innerHTML='';$('combat-actions').innerHTML='';$('combat').classList.add('active');
    GR.combat.hooks.update=renderCombat;
    const p=P(),allies=opts.allies||(p.companions||[]);
    GR.combat.cur=GR.combat.start({enemies,allies,loc:opts.loc||p.loc,onWin:opts.onWin,onLose:opts.onLose,onFlee:opts.onFlee,isBoss:!!opts.isBoss,scaleEnemies:!!opts.scaleEnemies,context:opts});
    GR.combat.cur._sel=0;if(GR.combat.cur._logN==null)GR.combat.cur._logN=0;if(GR.combat.cur._fxN==null)GR.combat.cur._fxN=0;
    renderCombat(GR.combat.cur);
  }
  function renderCombat(c){
    const scene=$('combat-scene');if(scene){scene.src=img(LOC_IMG[D.LOCATIONS[c.loc].type]||'village');}
    const arena=$('combat-arena');const log=$('combat-log');const actions=$('combat-actions');
    // player + allies
    let html='';
    html+=fighterCard(c.player,'player');
    (c.allies||[]).forEach(a=>{if(a.hp>0)html+=fighterCard(a,'ally');});
    (c.enemies||[]).forEach((e,i)=>{html+=fighterCard(e,'enemy',i,c._sel===i);});
    arena.innerHTML=html;
    // log
    const newLog=c.log.slice(c._logN||0);c._logN=c.log.length;
    newLog.forEach(l=>{const d=document.createElement('div');d.className='ln '+(l.c||'');d.textContent=l.t;log.appendChild(d);});
    log.scrollTop=log.scrollHeight;
    // fx
    const scene2=document.querySelector('#combat .scene');
    const newFx=(c.fx||[]).slice(c._fxN||0);c._fxN=c.fx.length;
    newFx.forEach(f=>{if(!scene2)return;const d=document.createElement('div');d.className='float-num '+(f.kind||'dmg');d.textContent=(f.kind==='heal'?'+':'')+f.amount;d.style.left=(20+Math.random()*60)+'%';d.style.top=(15+Math.random()*50)+'%';scene2.appendChild(d);setTimeout(()=>d.remove(),1000);});
    // actions
    if(c.over){renderCombatEnd(c,actions);}
    else{renderCombatActions(c,actions);}
  }
  function fighterCard(f,side,i,sel){
    const hpPct=Math.max(0,Math.min(100,(f.hp/f.hpMax)*100));
    const statuses=[];
    if(f.statuses){if(f.statuses.bleed>0)statuses.push('[кровь]');if(f.statuses.poison>0)statuses.push('[яд]');if(f.statuses.stun>0)statuses.push('[оглушение]');if(f.statuses.frost>0)statuses.push('[лёд]');if(f.statuses.blockPct>0)statuses.push('[блок]');}
    const face=f.side==='player'?portraitImg('hero'):(npcPortrait(D.NPCS[f.ref])||'');
    const av=face?`<img class="av" src="${face}">`:`<div class="av" style="display:flex;align-items:center;justify-content:center;background:#000">${GR.icon(f.icon||'skull')}</div>`;
    return `<div class="fighter ${side} ${side==='enemy'&&sel?'sel':''}" ${side==='enemy'?`data-act="cselect" data-i="${i}"`:''}>
      ${av}
      <div class="info"><div class="nm">${esc(f.name)}${statuses.join('')}</div>
      <div class="hpbar"><i style="width:${hpPct}%"></i></div>
      <div class="statline-mini">${side==='enemy'?(f.lvl?'ур.'+f.lvl:'')+(f.isBoss?' · БОСС':''):''}</div></div></div>`;
  }
  function renderCombatActions(c,actions){
    const p=P();const w=GR.state.weapon(p);
    const actionIcon=(key)=>`<span class="bi" aria-hidden="true">${ICON(key)}</span>`;
    const actBtns=[
      `<button class="btn primary" data-act="combat" data-cact="attack">${actionIcon('sword')} Атака</button>`,
      `<button class="btn" data-act="combat" data-cact="strong">${actionIcon('hammer')} Сильная</button>`,
      `<button class="btn" data-act="combat" data-cact="defend">${actionIcon('shield')} Защита</button>`,
      `<button class="btn" data-act="combat" data-cact="dodge">${actionIcon('boot')} Уклонение</button>`,
      `<button class="btn" data-act="combat" data-cact="counter">${actionIcon('dagger')} Контра</button>`
    ];
    // Only learned active skills are offered; every one is handled by the engine.
    const sk=Object.keys(p.skills).filter(s=>{const d=D.SKILLS[s];return d&&d.type==='active'&&(p.skills[s]||0)>0;})
      .map(s=>`<button class="btn sm" data-act="combat" data-cact="skill" data-skill="${s}">${D.SKILLS[s].name}</button>`).join('');
    actions.innerHTML=actBtns.join('')+
      `<button class="btn danger wide" data-act="combat" data-cact="flee">${actionIcon('shackle')} Бегство</button>`+
      (sk?`<div style="grid-column:1/3" class="row" style="flex-wrap:wrap;gap:6px;margin-top:2px">${sk}</div>`:'')+
      `<button class="btn ghost wide" data-act="combat" data-cact="item">${actionIcon('potion')} Предмет</button>`;
  }
  function renderCombatEnd(c,actions){
    const res=c.result;
    let txt,color;
    if(res==='win'){txt='Победа!';color='var(--good)';}
    else if(res==='flee'){txt='Бегство удалось.';color='var(--warn)';}
    else{txt='Поражение...';color='var(--bad)';}
    actions.innerHTML=`<div style="grid-column:1/3;text-align:center;padding:10px"><div style="font-family:var(--serif);font-size:20px;color:${color}">${txt}</div>
      <button class="btn primary block wide" style="margin-top:8px" data-act="cend">Продолжить</button></div>`;
  }
  // extend act for combat
  const _actC=ui.act;
  ui.act=function(a,el){
    if(a==='combat'){combatAction(el.dataset.cact,el);return;}
    if(a==='cend'){endCombat();return;}
    if(a==='item'&&GR.combat.cur){openCombatItem();return;}
    _actC(a,el);
  };
  function openCombatItem(){
    const p=P();const pot=p.inventory.filter(s=>D.ITEMS[s.id].use);
    if(!pot.length){ui.toast('Нет зелий.');return;}
    ui.modal(`<h2>Использовать</h2>`+pot.map(s=>{const it=D.ITEMS[s.id];return `<button class="choice" data-act="usecombat" data-uid="${s.uid}">${it.name}</button>`;}).join('')+`<button class="btn ghost block wide" data-act="closemodal">Отмена</button>`);
  }
  function combatAction(act,el){
    const c=GR.combat.cur;if(!c||c.over)return;const p=P();
    const tgt=c._sel||0;
    if(act==='attack')GR.combat.playerAttack(tgt,false);
    else if(act==='strong')GR.combat.playerAttack(tgt,true);
    else if(act==='defend')GR.combat.playerDefend();
    else if(act==='dodge')GR.combat.playerDodge();
    else if(act==='counter')GR.combat.playerCounter(tgt);
    else if(act==='flee')GR.combat.playerFlee();
    else if(act==='skill'){const sk=el.dataset.skill;const t=c._sel||0;GR.combat.playerUseSkill(sk,t);}
    else if(act==='item'){openCombatItem();}
    if(GR.combat.cur){if(!GR.combat.cur.over)GR.combat.syncPlayer();autosave();refreshTop();}
    checkAchievements();
  }
  function endCombat(){
    $('combat').classList.remove('active');GR.combat.hooks.update=null;GR.combat.cur=null;if(GR.state.current)GR.world.advanceTime(.25);after();
  }

  /* ---------- achievements ---------- */
  function checkAchievements(){
    const p=P();const a=p.achievements;
    if(p.stats_total.kills>=1&&!a.first_blood){a.first_blood=true;ui.toast('Достижение: Первая кровь');}
    if(p.level>=5&&!a.lvl5){a.lvl5=true;ui.toast('Достижение: Закалённый');}
    if(p.level>=10&&!a.lvl10){a.lvl10=true;ui.toast('Достижение: Ветеран');}
    if(GR.money.toCopper(p.gold)>=10000&&!a.rich){a.rich=true;ui.toast('Достижение: Состоятельный');}
    if(Object.keys(p.bestiary).length>=5&&!a.collector){a.collector=true;ui.toast('Достижение: Собиратель');}
    if(p.completed.includes('main_1')&&!a.main1){a.main1=true;}
    if(p.completed.includes('main_5')&&!a.main5){a.main5=true;ui.toast('Достижение: Корона или покой');}
    if(p.stats_total.goldEarned>=50000&&!a.merchant){a.merchant=true;ui.toast('Достижение: Торговец');}
  }

  /* ================= BOOT ================= */
  ui.boot=function(){
    GR.save.list((saves)=>{
      const has=saves.some(s=>s.slot==='auto'&&s.state);
      $('boot').style.display='none';
      if(has){
        ui.modal(`<div class="center"><img src="${img('title')}" style="width:100%;height:120px;object-fit:cover;border-radius:8px" onerror="this.style.display='none'">
          <h2 style="margin:10px 0">Хроники Павшего Королевства</h2>
          <p class="muted">Королевство пало. Твоя история ждёт.</p>
          <button class="btn primary block wide" data-act="continue">Продолжить</button>
          <div style="height:7px"></div>
          <button class="btn block wide" data-act="newgame">Новая игра</button></div>`);
      } else {
        creating=true;ui.showCreation();
      }
      refreshTop();
    });
  };
  ui.continueGame=function(){
    GR.save.load('auto',(st)=>{const loaded=st?GR.state.normalize(st):null;if(loaded){ui.closeModal();creating=false;activeTab='character';ui.setTab('character');ui.toast('Добро пожаловать обратно, '+loaded.player.name);}else{creating=true;ui.showCreation();}});
  };
  // newgame from boot
  const _actB=ui.act;
  ui.act=function(a,el){if(a==='newgame'){ui.closeModal();creating=true;ui.showCreation();return;}_actB(a,el);};

  // global click delegation
  function bind(){
    const handler=(e)=>{const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act;
      // tooltip handled separately
      ui.act(a,t);};
    $('view').addEventListener('click',handler);
    $('tabs').addEventListener('click',handler);
    $('modal').addEventListener('click',handler);
    $('combat-actions').addEventListener('click',handler);
    $('combat-arena').addEventListener('click',handler);
    // tooltips
    const tip=$('tooltip');
    $('view').addEventListener('mouseover',e=>{const t=e.target.closest('[data-tip]');if(t){const [n,r,d]=t.dataset.tip.split('|');tip.innerHTML=`<div class="tt-name ${'rar-'+r}">${esc(n)}</div><div class="tt-stat">${D.RAR[r]?D.RAR[r].name:''}</div><div class="tt-desc">${esc(d)}</div>`;tip.style.display='block';} });
    $('view').addEventListener('mousemove',e=>{if(tip.style.display==='block'){tip.style.left=Math.min(window.innerWidth-250,e.clientX+12)+'px';tip.style.top=(e.clientY+12)+'px';}});
    $('view').addEventListener('mouseout',e=>{if(e.target.closest('[data-tip]'))tip.style.display='none';});
  }
  ui.init=function(){if(GR.quest&&GR.quest.hydrate&&GR.state.current)GR.quest.hydrate(GR.state.current);bind();ui.boot();};

  // expose helpers used by engine callbacks
  ui.after=after;ui.startCombat=startCombat;ui.openDialog=openDialog;
})();
