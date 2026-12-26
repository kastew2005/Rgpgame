/* ============================================================
   ICONS — procedural SVG icon set (no emojis)
   GR.icon(key) -> SVG markup string (64x64 viewBox)
   ============================================================ */
(function () {
  'use strict';
  const G = '#c9a24b', DG = '#8c7038', L = '#ddd0b8', D = '#1a140d', R = '#7e2b2b';
  const wrap = (inner, bg) =>
    `<svg class="game-icon" width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">`+
    `<rect x="2" y="2" width="60" height="60" rx="9" fill="#15100b" stroke="${DG}" stroke-width="1.5"/>`+
    (bg||'')+inner+`</svg>`;

  const WEAPONS = {
    sword:`<g stroke="${G}" stroke-width="2.5" fill="none" stroke-linecap="round">
      <line x1="32" y1="10" x2="32" y2="44"/><path d="M26 44 L38 44 L34 50 L30 50 Z" fill="${DG}"/>
      <line x1="22" y1="50" x2="42" y2="50"/></g>`,
    rapier:`<g stroke="${G}" stroke-width="2" fill="none" stroke-linecap="round">
      <line x1="32" y1="8" x2="32" y2="46"/><path d="M28 46 L36 46 L32 52 Z" fill="${DG}"/>
      <circle cx="32" cy="56" r="3" fill="${G}"/></g>`,
    dagger:`<g stroke="${G}" stroke-width="3" fill="none" stroke-linecap="round">
      <line x1="32" y1="14" x2="32" y2="42"/><path d="M27 42 L37 42 L32 48 Z" fill="${DG}"/></g>`,
    axe:`<g stroke="${G}" stroke-width="2.5" fill="none"><line x1="20" y1="12" x2="20" y2="54"/>
      <path d="M20 16 Q40 18 40 32 Q40 46 20 46" fill="${DG}" stroke="${G}"/></g>`,
    hammer:`<g stroke="${G}" stroke-width="2.5" fill="none"><line x1="22" y1="18" x2="22" y2="54"/>
      <rect x="12" y="10" width="20" height="16" rx="2" fill="${DG}" stroke="${G}"/></g>`,
    greatsword:`<g stroke="${G}" stroke-width="2.5" fill="none" stroke-linecap="round">
      <line x1="32" y1="6" x2="32" y2="48"/><path d="M24 46 L40 46 L36 54 L28 54 Z" fill="${DG}"/>
      <line x1="18" y1="54" x2="46" y2="54"/></g>`,
    bow:`<g stroke="${G}" stroke-width="2.5" fill="none"><path d="M20 10 Q44 32 20 54"/>
      <line x1="20" y1="10" x2="20" y2="54" stroke="${L}"/></g>`,
    crossbow:`<g stroke="${G}" stroke-width="2.5" fill="none"><line x1="14" y1="20" x2="50" y2="20"/>
      <path d="M50 14 L50 26" /><line x1="14" y1="20" x2="34" y2="20" stroke="${L}"/>
      <path d="M44 32 L50 32 L44 38" fill="${DG}"/></g>`,
    runeblade:`<g stroke="${G}" stroke-width="2.5" fill="none" stroke-linecap="round">
      <line x1="32" y1="10" x2="32" y2="44"/><path d="M26 44 L38 44 L34 50 L30 50 Z" fill="#7a3fa0"/>
      <line x1="22" y1="50" x2="42" y2="50"/></g><circle cx="32" cy="26" r="3" fill="#a25ce0"/>`,
    shield:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M32 10 L48 16 V34 Q48 50 32 56 Q16 50 16 34 V16 Z"/>
      <path d="M32 18 V48 M20 26 H44" stroke="${G}" stroke-width="1.5" fill="none"/></g>`
  };
  const ARMOR = {
    helm:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M18 30 Q18 14 32 14 Q46 14 46 30 L46 38 Q46 44 32 44 Q18 44 18 38 Z"/>
      <line x1="32" y1="14" x2="32" y2="44" stroke="${G}" stroke-width="1.5"/></g>`,
    chest:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M16 18 H48 V44 Q32 52 16 44 Z"/>
      <line x1="32" y1="18" x2="32" y2="50" stroke="${G}" stroke-width="1.5"/></g>`,
    glove:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M22 24 Q22 18 28 18 H34 V30 H40 V40 H22 Z"/></g>`,
    boot:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M24 16 H34 V38 H44 V46 H22 V16 Z"/></g>`,
    belt:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><rect x="16" y="26" width="32" height="12" rx="3"/>
      <rect x="28" y="24" width="8" height="16" rx="2" fill="${G}"/></g>`,
    robe:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M24 16 H40 L46 48 H18 Z"/>
      <circle cx="32" cy="22" r="4" fill="${G}"/></g>`,
    cloak:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M20 16 Q32 12 44 16 L40 48 Q32 44 24 48 Z"/>
      <circle cx="32" cy="20" r="3" fill="${G}"/></g>`
  };
  const JEWEL = {
    amulet:`<g stroke="${G}" stroke-width="2.5" fill="none"><path d="M22 14 Q32 26 42 14"/>
      <circle cx="32" cy="38" r="10" fill="${DG}"/><circle cx="32" cy="38" r="4" fill="${G}"/></g>`,
    ring:`<g stroke="${G}" stroke-width="3" fill="none"><circle cx="32" cy="38" r="12"/>
      <path d="M32 18 L36 26 H28 Z" fill="${G}"/></g>`
  };
  const CONS = {
    bread:`<g stroke="${G}" stroke-width="2" fill="${DG}"><path d="M16 36 Q16 24 32 24 Q48 24 48 36 Q48 44 32 44 Q16 44 16 36 Z"/>
      <line x1="24" y1="30" x2="40" y2="30" stroke="${G}" stroke-width="1"/></g>`,
    water:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M22 20 H42 V44 Q32 50 22 44 Z"/>
      <path d="M26 26 Q32 32 38 26" stroke="${G}" fill="none"/></g>`,
    meat:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M20 26 Q40 18 44 32 Q40 46 24 42 Q16 36 20 26 Z"/>
      <line x1="20" y1="26" x2="14" y2="20" stroke="${L}"/></g>`,
    ale:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M22 22 H42 V46 H22 Z"/>
      <rect x="40" y="28" width="6" height="12" fill="${G}"/></g>`,
    herb:`<g stroke="${G}" stroke-width="2" fill="none"><path d="M32 50 V30"/><path d="M32 36 Q22 30 22 18 Q34 22 32 36" fill="${DG}"/>
      <path d="M32 40 Q42 34 42 22 Q30 26 32 40" fill="${DG}"/></g>`,
    potion:`<g stroke="${G}" stroke-width="2.5"><path d="M26 22 H38 V30 Q44 38 38 46 H26 Q20 38 26 30 Z" fill="#7a1f1f"/>
      <rect x="28" y="16" width="8" height="8" fill="${DG}"/></g>`,
    vial:`<g stroke="${G}" stroke-width="2.5"><path d="M28 24 H36 V30 Q40 40 32 46 Q24 40 28 30 Z" fill="#5aa86a"/>
      <rect x="29" y="18" width="6" height="8" fill="${DG}"/></g>`,
    bandage:`<g stroke="${G}" stroke-width="2" fill="${DG}"><rect x="18" y="26" width="28" height="14" rx="3"/>
      <line x1="24" y1="26" x2="24" y2="40" stroke="${G}"/><line x1="32" y1="26" x2="32" y2="40" stroke="${G}"/>
      <line x1="40" y1="26" x2="40" y2="40" stroke="${G}"/></g>`,
    torch:`<g stroke="${G}" stroke-width="2.5" fill="none"><line x1="32" y1="24" x2="32" y2="54"/>
      <path d="M32 24 Q24 18 32 10 Q40 18 32 24 Z" fill="#e8a83a"/></g>`
  };
  const MAT = {
    ore:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M18 44 Q14 28 26 22 Q30 34 36 26 Q46 30 44 44 Z"/>
      <circle cx="28" cy="34" r="3" fill="${G}"/><circle cx="38" cy="36" r="2.5" fill="${G}"/></g>`,
    bone:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><circle cx="22" cy="22" r="6"/><circle cx="42" cy="22" r="6"/>
      <line x1="22" y1="28" x2="42" y2="28" stroke-width="4"/></g>`,
    slime:`<g stroke="${G}" stroke-width="2"><path d="M16 44 Q16 28 32 28 Q48 28 48 44 Z" fill="#5aa86a"/></g>`,
    gem:`<g stroke="${G}" stroke-width="2"><path d="M32 14 L46 28 L32 52 L18 28 Z" fill="#4f8fe0"/>
      <path d="M32 14 L32 52 M18 28 H46" stroke="${G}" stroke-width="1"/></g>`,
    shard:`<g stroke="${G}" stroke-width="2"><path d="M32 12 L42 30 L34 52 L26 34 Z" fill="#e0466f"/></g>`,
    key:`<g stroke="${G}" stroke-width="2.5" fill="none"><circle cx="24" cy="26" r="8"/><line x1="30" y1="30" x2="46" y2="46"/>
      <line x1="40" y1="40" x2="46" y2="40"/><line x1="38" y1="38" x2="38" y2="44"/></g>`
  };
  const STAT = {
    fist:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M20 30 Q20 22 28 22 H38 V30 H40 V42 H20 Z"/>
      <line x1="24" y1="30" x2="24" y2="42" stroke="${G}"/><line x1="30" y1="30" x2="30" y2="42" stroke="${G}"/>
      <line x1="36" y1="30" x2="36" y2="42" stroke="${G}"/></g>`,
    heart:`<g stroke="${G}" stroke-width="2.5" fill="${R}"><path d="M32 48 Q14 36 14 24 Q14 16 22 16 Q28 16 32 22 Q36 16 42 16 Q50 16 50 24 Q50 36 32 48 Z"/></g>`,
    book:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M16 18 H32 V48 H16 Z"/><path d="M48 18 H32 V48 H48 Z"/>
      <line x1="32" y1="18" x2="32" y2="48" stroke="${G}"/></g>`,
    mask:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M18 24 Q32 18 46 24 V36 Q32 46 18 36 Z"/>
      <circle cx="26" cy="30" r="3" fill="${D}"/><circle cx="38" cy="30" r="3" fill="${D}"/></g>`,
    eye:`<g stroke="${G}" stroke-width="2.5" fill="none"><path d="M14 32 Q32 18 50 32 Q32 46 14 32 Z"/>
      <circle cx="32" cy="32" r="6" fill="${G}"/></g>`,
    clover:`<g stroke="${G}" stroke-width="2" fill="${DG}"><circle cx="32" cy="22" r="7"/><circle cx="22" cy="32" r="7"/>
      <circle cx="42" cy="32" r="7"/><circle cx="32" cy="42" r="7"/></g>`,
    wheat:`<g stroke="${G}" stroke-width="2" fill="none"><line x1="32" y1="50" x2="32" y2="20"/>
      <path d="M32 24 Q24 20 24 28 Q30 30 32 24" fill="${G}"/><path d="M32 32 Q40 28 40 36 Q34 38 32 32" fill="${G}"/>
      <path d="M32 40 Q24 36 24 44 Q30 46 32 40" fill="${G}"/></g>`,
    coin:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><circle cx="32" cy="32" r="16"/>
      <circle cx="32" cy="32" r="10" fill="none" stroke="${G}"/></g>`,
    shackle:`<g stroke="${G}" stroke-width="2.5" fill="none"><circle cx="24" cy="32" r="9"/><circle cx="44" cy="32" r="9"/>
      <line x1="33" y1="32" x2="35" y2="32" stroke="${G}" stroke-width="4"/></g>`,
    coin_sword:`<g stroke="${G}" stroke-width="2.5" fill="none"><line x1="36" y1="12" x2="36" y2="40"/>
      <path d="M30 40 L42 40 L38 46 L34 46 Z" fill="${DG}"/><circle cx="20" cy="40" r="9" fill="${DG}"/></g>`,
    anvil:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M16 24 H48 V32 H40 V40 H32 V32 H16 Z"/>
      <rect x="30" y="40" width="6" height="10" fill="${DG}"/></g>`,
    lute:`<g stroke="${G}" stroke-width="2.5" fill="none"><path d="M20 44 Q20 24 36 24 Q48 24 48 36 Q48 46 38 46 Q26 46 20 44"/>
      <line x1="26" y1="46" x2="44" y2="20"/></g>`,
    house:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M14 32 L32 16 L50 32 V48 H14 Z"/>
      <rect x="28" y="36" width="8" height="12" fill="${D}"/></g>`,
    castle:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><rect x="14" y="28" width="36" height="22"/>
      <rect x="14" y="20" width="8" height="10"/><rect x="28" y="20" width="8" height="10"/><rect x="42" y="20" width="8" height="10"/>
      <rect x="28" y="36" width="8" height="14" fill="${D}"/></g>`,
    tower:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><rect x="22" y="16" width="20" height="36"/>
      <path d="M22 16 L32 8 L42 16" fill="none"/><rect x="28" y="34" width="8" height="18" fill="${D}"/></g>`,
    tree:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M32 50 V34"/><circle cx="32" cy="24" r="14" fill="${DG}"/></g>`,
    skull:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M20 28 Q20 14 32 14 Q44 14 44 28 Q44 38 38 40 V46 H26 V40 Q20 38 20 28 Z"/>
      <circle cx="27" cy="28" r="4" fill="${D}"/><circle cx="37" cy="28" r="4" fill="${D}"/></g>`,
    pick:`<g stroke="${G}" stroke-width="2.5" fill="none"><line x1="14" y1="50" x2="50" y2="14"/>
      <path d="M14 50 Q10 40 22 38" /></g>`,
    crown:`<g stroke="${G}" stroke-width="2.5" fill="${DG}"><path d="M16 44 L16 26 L24 34 L32 18 L40 34 L48 26 L48 44 Z"/></g>`,
    rune:`<g stroke="${G}" stroke-width="2.5" fill="none"><circle cx="32" cy="32" r="16"/><path d="M32 20 V44 M22 28 H42 M22 38 H42" stroke="${G}"/></g>`
  };
  const CREATURE_COLORS = ['#9a9286','#7e8a94','#5aa86a','#c9a24b','#a25ce0','#8e2424','#4f8fe0','#d99a4a'];
  function hash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
  function creature(key){
    const c = CREATURE_COLORS[hash(key)%CREATURE_COLORS.length];
    let acc='';
    if(/king|duke|noble|crown|queen/.test(key)) acc=`<path d="M20 22 L26 12 L32 20 L38 12 L44 22 Z" fill="${G}"/>`;
    else if(/witch|priest|cult|ghost|wraith|warden/.test(key)) acc=`<path d="M22 16 Q32 6 42 16 Q42 26 32 26 Q22 26 22 16 Z" fill="${c}"/>`;
    else if(/rogue|spy|assassin|thief/.test(key)) acc=`<path d="M24 14 Q32 8 40 14 L38 24 L26 24 Z" fill="${c}"/>`;
    else if(/knight|guard|soldier|merc|captain|gladiator/.test(key)) acc=`<rect x="24" y="14" width="16" height="12" rx="2" fill="${c}"/>`;
    else if(/wolf|boar|spider|serpent|troll|slime|skeleton|ghoul|golem|wraith|horror|colossus/.test(key)){
      // monster blob
      return wrap(`<g stroke="${G}" stroke-width="2" fill="${c}"><path d="M16 40 Q12 22 32 22 Q52 22 48 40 Q48 48 32 48 Q16 48 16 40 Z"/>
        <circle cx="26" cy="34" r="3" fill="${D}"/><circle cx="38" cy="34" r="3" fill="${D}"/></g>`,'');
    }
    return wrap(`<g stroke="${G}" stroke-width="2" fill="${c}"><circle cx="32" cy="26" r="12"/>
      <path d="M16 56 Q16 40 32 40 Q48 40 48 56 Z"/>${acc}</g>`,'');
  }

  const MAP = Object.assign({}, WEAPONS, ARMOR, JEWEL, CONS, MAT, STAT);
  window.GR = window.GR || {};
  window.GR.icon = function(key){
    if(!key) return wrap(`<circle cx="32" cy="32" r="14" fill="${DG}"/>`,'');
    if(MAP[key]) return wrap(MAP[key],'');
    return creature(key);
  };
  // cached rarity-aware wrapper (adds glow handled by CSS class)
  window.GR.iconHTML = function(key, cls){
    return `<div class="${cls||''}" style="width:100%;height:100%">${window.GR.icon(key)}</div>`;
  };
})();
