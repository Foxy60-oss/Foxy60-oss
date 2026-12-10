/* ZENORA — extension pédagogique progressive.
   Préserve les comptes et synchronise les données via le saveData() existant. */
(() => {
"use strict";
const $=id=>document.getElementById(id);
if(!$("application")||typeof data==="undefined"||typeof saveData!=="function")return;
if(!data.zenora)data.zenora={};
const z=data.zenora;
z.settings=z.settings||{mode:"dark",accent:"#398BFA",fontScale:100,showPinyin:true,dailyGoal:15};
z.daily=z.daily||{};
z.stats=z.stats||{studySeconds:0};
z.readingDone=Array.isArray(z.readingDone)?z.readingDone:[];
const style=document.createElement("style");
style.id="zenora-extension-style";
style.textContent=[
"#zenora-screen{max-width:1120px;margin:0 auto;padding:0 12px 110px}.zn-wrap{display:grid;gap:16px}",
".zn-hero{padding:clamp(20px,4vw,32px);border:1px solid #315779;border-radius:24px;background:radial-gradient(circle at 85% 15%,#24558a66,transparent 35%),linear-gradient(135deg,#102d4d,#0a1a30)}",
".zn-kicker{font-size:11px;letter-spacing:1.6px;font-weight:900;color:#8fc5ff}.zn-hero h2{font-size:clamp(25px,4vw,38px);margin:8px 0}.zn-hero p,.zn-muted{color:#b4c8df;line-height:1.55}",
".zn-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}.zn-card{min-width:0;padding:17px;border-radius:18px;border:1px solid #294969;background:#102541;color:#edf5ff}.zn-card h3{margin:4px 0 8px}.zn-card p{color:#b4c8df;font-size:13px;line-height:1.5}",
".zn-metric{font-size:30px;font-weight:1000;color:#9acbff}.zn-btn{border:0;border-radius:11px;background:var(--zn-accent,#398bfa);color:white;padding:11px 15px;font:800 13px Nunito,sans-serif;cursor:pointer;margin:4px}.zn-btn.secondary{background:#1b3d60;border:1px solid #41688e;color:#e4f1ff}",
".zn-progress{height:8px;background:#233e5d;border-radius:99px;overflow:hidden;margin:10px 0}.zn-progress span{display:block;height:100%;background:var(--zn-accent,#398bfa);width:0;transition:width .25s}",
".zn-task{display:flex;align-items:flex-start;gap:12px;padding:13px 0;border-bottom:1px solid #29425f}.zn-task input{width:18px;height:18px;margin-top:3px;accent-color:var(--zn-accent,#398bfa)}.zn-task small{display:block;color:#a8bfd8;margin-top:3px}",
".zn-field{box-sizing:border-box;border:1px solid #456b90;border-radius:11px;background:#091b30;color:#f2f7ff;padding:11px;font:inherit}.zn-row{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.zn-row label{font-size:13px;font-weight:800}",
".zn-reading{font-size:19px;line-height:2.1;letter-spacing:.04em}.zn-reading span{cursor:pointer;border-bottom:1px dotted #80baff}.zn-reading span:focus{outline:2px solid #80baff;border-radius:4px}",
".zn-canvas-wrap{background:#fff;border-radius:15px;overflow:hidden;touch-action:none}#zn-writing-canvas{display:block;width:100%;height:260px;touch-action:none;cursor:crosshair}.zn-status{font-size:12px;color:#a9c5e1}",
".zn-light #application{background:#f2f6fc;color:#17283e}.zn-light #application .zn-card{background:#fff;color:#17283e;border-color:#d6e0ee}.zn-light #application .zn-card p,.zn-light #application .zn-muted{color:#53677f}.zn-light #application .zn-hero{background:linear-gradient(135deg,#e1efff,#f7faff);border-color:#c8d9ed}.zn-light #application .zn-hero p{color:#526b86}.zn-light #application .zn-task{border-color:#dce5ef}.zn-light #application .zn-field{background:#fff;color:#17283e;border-color:#c6d5e5}.zn-light #application .zn-reading{color:#17283e}.zn-light #application .zn-status{color:#53677f}.zn-light #application .zn-progress{background:#dce5ef}.zn-light #application .zn-btn.secondary{background:#e8f1fb;color:#18324e;border-color:#bfd2e7}",
"@media(max-width:600px){.zn-card{padding:14px}.zn-grid{grid-template-columns:1fr 1fr}.zn-grid .zn-card:last-child:nth-child(odd){grid-column:1/-1}}@media(max-width:380px){.zn-grid{grid-template-columns:1fr}}"
].join("");
document.head.append(style);
const main=$("application").querySelector("main");
const screen=document.createElement("section");screen.id="zenora-screen";screen.className="screen";
screen.innerHTML=[
'<div class="page-heading"><span class="eyebrow">ZENORA · TON ESPACE INTELLIGENT</span><h1>Mon apprentissage ✨</h1><p class="subtitle">Un tableau de bord pour apprendre, pratiquer et suivre tes progrès.</p></div>',
'<div class="zn-wrap"><section class="zn-hero"><span class="zn-kicker">LE CHINOIS, À TON RYTHME</span><h2>你好, <span id="zn-name">探索者</span> !</h2><p>Un parcours régulier, des révisions utiles et des objectifs atteignables.</p><button class="zn-btn" id="zn-open-hsk">Ouvrir le parcours HSK →</button><span class="zn-status" id="zn-online"></span></section>',
'<section class="zn-grid" id="zn-metrics"></section><section class="zn-card"><div class="zn-row" style="justify-content:space-between"><div><span class="zn-kicker">OBJECTIF QUOTIDIEN</span><h3>Ma mission du jour</h3></div><span class="zn-metric" id="zn-daily-percent">0%</span></div><div class="zn-progress"><span id="zn-daily-bar"></span></div><div id="zn-daily-tasks"></div><p class="zn-status" id="zn-daily-summary"></p></section>',
'<section class="zn-grid"><article class="zn-card"><span class="zn-kicker">LECTURE</span><h3>Lire un mini-texte</h3><p>Lis une phrase simple, écoute-la et vérifie ta compréhension.</p><button class="zn-btn" id="zn-reading-open">Commencer</button></article><article class="zn-card"><span class="zn-kicker">ÉCRITURE</span><h3>Atelier de caractères</h3><p>Entraîne-toi à tracer les caractères à la souris ou au doigt.</p><button class="zn-btn" id="zn-writing-open">Ouvrir l’atelier</button></article><article class="zn-card"><span class="zn-kicker">RÉVISIONS</span><h3>Mes mots à revoir</h3><p>Retrouve les mots favoris et les cartes arrivées à échéance.</p><button class="zn-btn" id="zn-review-open">Réviser</button></article></section>',
'<section class="zn-card" id="zn-reading-panel" hidden><div class="zn-row"><h3>📖 Lecture guidée</h3><button class="zn-btn secondary" id="zn-reading-close">Fermer</button></div><p class="zn-muted">Appuie sur les caractères pour écouter leur prononciation.</p><div class="zn-reading" id="zn-reading-text"></div><p id="zn-reading-translation" class="zn-muted" hidden>« Bonjour ! Je suis élève. J’apprends le chinois. »</p><button class="zn-btn secondary" id="zn-reading-listen">🔊 Écouter</button><button class="zn-btn secondary" id="zn-reading-meaning">Afficher la traduction</button><button class="zn-btn" id="zn-reading-done">Valider la lecture</button><p class="zn-status" id="zn-reading-status"></p></section>',
'<section class="zn-card" id="zn-writing-panel" hidden><div class="zn-row"><h3>✍️ Atelier d’écriture</h3><button class="zn-btn secondary" id="zn-writing-close">Fermer</button></div><p class="zn-muted">Reproduis le caractère modèle. Cet atelier permet de t’entraîner au tracé ; il ne reconnaît pas automatiquement l’écriture et ne vérifie pas l’ordre des traits.</p><div class="zn-row"><strong id="zn-writing-character" style="font-size:42px">你</strong><span id="zn-writing-pinyin" class="zn-muted">nǐ · tu</span><button class="zn-btn secondary" id="zn-writing-next">Caractère suivant</button></div><div class="zn-canvas-wrap"><canvas id="zn-writing-canvas" width="900" height="360" aria-label="Zone de pratique manuscrite"></canvas></div><button class="zn-btn secondary" id="zn-writing-clear">Effacer</button><button class="zn-btn" id="zn-writing-save">J’ai terminé</button><p class="zn-status" id="zn-writing-status">Trace le caractère dans la zone blanche.</p></section>',
'<section class="zn-card"><span class="zn-kicker">PERSONNALISATION</span><h3>Mes préférences</h3><div class="zn-row"><label for="zn-mode">Apparence</label><select class="zn-field" id="zn-mode"><option value="dark">Sombre</option><option value="light">Clair</option></select><label for="zn-accent">Couleur</label><input id="zn-accent" type="color" value="#398BFA" aria-label="Couleur principale"></div><div class="zn-row" style="margin-top:12px"><label for="zn-font">Taille du texte</label><input id="zn-font" type="range" min="90" max="120" step="5" value="100"><span id="zn-font-label">100%</span><label><input id="zn-pinyin" type="checkbox" checked> Afficher le pinyin</label></div><div class="zn-row" style="margin-top:12px"><label for="zn-goal">Objectif quotidien</label><select class="zn-field" id="zn-goal"><option value="10">10 minutes</option><option value="15">15 minutes</option><option value="20">20 minutes</option><option value="30">30 minutes</option></select><button class="zn-btn" id="zn-save-settings">Enregistrer</button></div><p class="zn-status" id="zn-settings-status">Les préférences sont enregistrées avec ta progression.</p></section>',
'<p class="zn-status">La sauvegarde cloud utilise le mécanisme de progression existant de ton compte. La reconnaissance vocale dépend du navigateur et de l’autorisation du microphone.</p></div>'
].join("");
main.append(screen);
const nav=$("application").querySelector(".bottom-nav");
if(nav&&!nav.querySelector('[data-mg-target="zenora-screen"]')){
 const b=document.createElement("button");b.className="nav-item";b.dataset.mgTarget="zenora-screen";b.innerHTML="<span>✦</span><small>ZENORA</small>";b.addEventListener("click",open);nav.append(b);
}
const today=()=>new Date().toLocaleDateString("en-CA");
const learned=()=>Array.isArray(data.learned)?data.learned.length:0;
const daily=()=>{if(z.daily.day!==today())z.daily={day:today(),lessonDone:false,reviewDone:false,readingDone:false,studySeconds:0};return z.daily;};
const save=()=>saveData();
function metric(v,t,d){const a=document.createElement("article");a.className="zn-card";const n=document.createElement("div");n.className="zn-metric";n.textContent=v;const h=document.createElement("h3");h.textContent=t;const p=document.createElement("p");p.textContent=d;a.append(n,h,p);return a;}
function render(){
 $("zn-name").textContent=data.name||"探索者";
 const root=$("zn-metrics");root.replaceChildren();
 const exams=Object.values(data.hskProgress||{}).filter(p=>p&&p.examPassed).length;
 root.append(metric(String(data.xp||0),"XP gagnés","Ton expérience cumulée"),metric(String(learned()),"Mots appris","Mots enregistrés dans ton parcours"),metric(String(data.lessons?.length||0),"Étapes terminées","Leçons validées"),metric(exams+"/6","Examens HSK","Examens blancs actuellement validés"),metric(String(Math.floor((z.stats.studySeconds||0)/60)),"Minutes suivies","Temps actif avec l’application ouverte"),metric(String(data.badges?.length||0),"Badges","Réussites débloquées"));
 const d=daily(),tasks=[["lessonDone","Terminer une leçon","Valide une étape de ton parcours."],["reviewDone","Faire une révision","Revois au moins une carte de vocabulaire."],["readingDone","Lire un mini-texte","Termine la lecture guidée."]];
 $("zn-daily-tasks").replaceChildren();tasks.forEach(t=>{const row=document.createElement("div");row.className="zn-task";const c=document.createElement("input");c.type="checkbox";c.checked=!!d[t[0]];c.disabled=true;const label=document.createElement("label");label.textContent=t[1];const sm=document.createElement("small");sm.textContent=t[2];label.append(sm);row.append(c,label);$("zn-daily-tasks").append(row);});
 const done=tasks.filter(t=>d[t[0]]).length,mins=Math.floor((d.studySeconds||0)/60),goal=z.settings.dailyGoal||15,pct=Math.min(100,Math.round(mins/goal*100));$("zn-daily-percent").textContent=pct+"%";$("zn-daily-bar").style.width=pct+"%";$("zn-daily-summary").textContent=mins+"/"+goal+" minutes aujourd’hui · "+done+"/3 activités terminées.";
 $("zn-online").textContent=navigator.onLine?"● Connecté · sauvegarde cloud à l’enregistrement":"○ Hors ligne · données conservées sur cet appareil";
 applySettings();
}
function applySettings(){const s=z.settings;document.documentElement.style.setProperty("--zn-accent",s.accent||"#398BFA");document.documentElement.style.fontSize=(s.fontScale||100)+"%";document.body.classList.toggle("zn-light",s.mode==="light");document.querySelectorAll(".pinyin,.mg-pron-pinyin").forEach(e=>e.hidden=!s.showPinyin);$("zn-mode").value=s.mode;$("zn-accent").value=s.accent;$("zn-font").value=s.fontScale;$("zn-font-label").textContent=s.fontScale+"%";$("zn-pinyin").checked=!!s.showPinyin;$("zn-goal").value=String(s.dailyGoal||15);}
function open(){document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active",s.id==="zenora-screen"));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.mgTarget==="zenora-screen"));render();window.scrollTo({top:0,behavior:"smooth"});}
$("zn-open-hsk").addEventListener("click",()=>{if(typeof showHome==="function")showHome();if(typeof window.renderThemes==="function")window.renderThemes();$("themes-grid")?.scrollIntoView({behavior:"smooth",block:"start"});});
$("zn-review-open").addEventListener("click",()=>{const b=nav?.querySelector("[data-mg-target=mg-practice-screen]");if(b){b.click();document.querySelector("#mg-practice-screen .mg-hub-card button")?.click();}else if(typeof showToast==="function")showToast("Ouvre l’espace Entraîner pour les cartes de révision.");});
const reading=[["你好","nǐ hǎo"],["我是学生。","wǒ shì xuésheng."],["我学习中文。","wǒ xuéxí zhōngwén."]];
$("zn-reading-open").addEventListener("click",()=>{$("zn-reading-panel").hidden=false;const root=$("zn-reading-text");root.replaceChildren();reading.forEach(item=>{const s=document.createElement("span");s.textContent=item[0]+" ";s.tabIndex=0;s.setAttribute("role","button");s.setAttribute("aria-label","Écouter "+item[1]);s.addEventListener("click",()=>typeof speak==="function"&&speak(item[0]));s.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();s.click();}});root.append(s);});$("zn-reading-translation").hidden=true;$("zn-reading-status").textContent="";$("zn-reading-panel").scrollIntoView({behavior:"smooth"});});
$("zn-reading-close").addEventListener("click",()=>$("zn-reading-panel").hidden=true);
$("zn-reading-listen").addEventListener("click",()=>typeof speak==="function"&&speak(reading.map(x=>x[0]).join(" ")));
$("zn-reading-meaning").addEventListener("click",()=>$("zn-reading-translation").hidden=!$("zn-reading-translation").hidden);
$("zn-reading-done").addEventListener("click",()=>{daily().readingDone=true;if(!z.readingDone.includes(today()))z.readingDone.push(today());save();render();$("zn-reading-status").textContent="Lecture enregistrée pour aujourd’hui.";});
const chars=[["你","nǐ · tu"],["好","hǎo · bien"],["我","wǒ · je"],["学","xué · étudier"],["中","zhōng · milieu"]];let ci=0,drawing=false;
const canvas=$("zn-writing-canvas"),ctx=canvas.getContext("2d");
function clearCanvas(){ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle="#d8e1eb";ctx.lineWidth=3;ctx.setLineDash([6,8]);ctx.beginPath();ctx.moveTo(450,15);ctx.lineTo(450,345);ctx.moveTo(15,180);ctx.lineTo(885,180);ctx.stroke();ctx.setLineDash([]);}
function showChar(){ $("zn-writing-character").textContent=chars[ci][0];$("zn-writing-pinyin").textContent=chars[ci][1];clearCanvas();}
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
canvas.addEventListener("pointerdown",e=>{drawing=true;canvas.setPointerCapture(e.pointerId);const p=point(e);ctx.beginPath();ctx.moveTo(p.x,p.y);});
canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=point(e);ctx.strokeStyle="#152d48";ctx.lineWidth=10;ctx.lineCap="round";ctx.lineTo(p.x,p.y);ctx.stroke();});
["pointerup","pointercancel","lostpointercapture"].forEach(e=>canvas.addEventListener(e,()=>drawing=false));
$("zn-writing-open").addEventListener("click",()=>{$("zn-writing-panel").hidden=false;showChar();$("zn-writing-panel").scrollIntoView({behavior:"smooth"});});
$("zn-writing-close").addEventListener("click",()=>$("zn-writing-panel").hidden=true);
$("zn-writing-clear").addEventListener("click",clearCanvas);
$("zn-writing-next").addEventListener("click",()=>{ci=(ci+1)%chars.length;showChar();});
$("zn-writing-save").addEventListener("click",()=>$("zn-writing-status").textContent="Entraînement terminé. Continue avec le caractère suivant.");
$("zn-mode").addEventListener("change",e=>{z.settings.mode=e.target.value;applySettings();});
$("zn-accent").addEventListener("input",e=>{z.settings.accent=e.target.value;applySettings();});
$("zn-font").addEventListener("input",e=>$("zn-font-label").textContent=e.target.value+"%");
$("zn-pinyin").addEventListener("change",e=>{z.settings.showPinyin=e.target.checked;applySettings();});
$("zn-save-settings").addEventListener("click",()=>{z.settings.mode=$("zn-mode").value;z.settings.accent=$("zn-accent").value;z.settings.fontScale=Number($("zn-font").value);z.settings.showPinyin=$("zn-pinyin").checked;z.settings.dailyGoal=Number($("zn-goal").value);save();applySettings();$("zn-settings-status").textContent="Préférences enregistrées.";});
let last=Date.now();setInterval(()=>{const now=Date.now(),delta=Math.max(0,Math.min(60,Math.round((now-last)/1000)));last=now;if(!document.hidden&&!$("application").classList.contains("hidden")){z.stats.studySeconds=(z.stats.studySeconds||0)+delta;daily().studySeconds=(daily().studySeconds||0)+delta;if(delta>=15)save();}},30000);
document.addEventListener("visibilitychange",()=>{last=Date.now();if(!document.hidden)render();});
window.addEventListener("online",render);window.addEventListener("offline",render);
if(typeof showScreen==="function"){const old=showScreen;showScreen=function(id){old(id);if(id==="result-screen"&&$("result-title")?.textContent.includes("Étape validée")){daily().lessonDone=true;save();}if($("zenora-screen").classList.contains("active"))render();};}
document.addEventListener("click",e=>{const t=e.target;if(t&&["Je connais","À revoir"].includes((t.textContent||"").trim())){daily().reviewDone=true;save();render();}});
window.addEventListener("focus",()=>{if($("zenora-screen").classList.contains("active"))render();});
clearCanvas();render();
})();