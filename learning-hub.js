/* MANDARIN GO — Hub d'apprentissage v1
   Modules locaux : navigation, dictionnaire, favoris, révisions espacées,
   pratique des tons, culture et préférences. Aucun secret ni webhook ajouté. */
(()=>{
"use strict";
const $=id=>document.getElementById(id);
const toast=m=>typeof showToast==="function"&&showToast(m);
const allWords=()=>themes.flatMap(t=>t.words.map(w=>({han:w[0],pinyin:w[1],fr:w[2],note:w[3],theme:t.title})));
const words=allWords().filter(w=>{const i=themes.findIndex(t=>t.title===w.theme);return typeof isThemeUnlocked==="function"?isThemeUnlocked(i):i===0;});
const ensure=()=>{
 if(!data.favorites||!Array.isArray(data.favorites))data.favorites=[];
 if(!data.wordHistory||!Array.isArray(data.wordHistory))data.wordHistory=[];
 if(!data.reviewCards||typeof data.reviewCards!=="object")data.reviewCards={};
 if(!data.mgPreferences||typeof data.mgPreferences!=="object")data.mgPreferences={dailyGoal:10,interfaceLanguage:"Français",fontScale:100,theme:"dark",notifications:false};
};
ensure();

const style=document.createElement("style");
style.textContent=`
#mg-learn-screen,#mg-review-screen,#mg-practice-screen{max-width:980px;margin:0 auto}
.mg-hub-hero{padding:22px;border:1px solid #4779a8;border-radius:20px;background:linear-gradient(135deg,#123b64,#081a30);margin:14px 0}
.mg-hub-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin:14px 0}
.mg-hub-card{padding:16px;border:1px solid #315779;border-radius:16px;background:#102541;color:#eaf2ff}
.mg-hub-card h3{margin:4px 0 8px}.mg-hub-card p,.mg-hub-muted{color:#a9bfd9;font-size:13px;line-height:1.5}
.mg-hub-btn{border:1px solid #74bbfb;border-radius:11px;padding:10px 14px;background:#1762a5;color:#fff;font-weight:800;cursor:pointer;margin:4px 4px 4px 0}
.mg-hub-btn:disabled{opacity:.5;cursor:not-allowed}
.mg-hub-input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #4779a8;border-radius:11px;background:#071a2f;color:#eaf8ff;font:inherit;margin:7px 0}
.mg-dict-result{padding:14px;margin:9px 0;border:1px solid #315779;border-radius:14px;background:#0d2340}
.mg-dict-result strong{font-size:25px}.mg-hub-pill{display:inline-block;padding:4px 9px;border-radius:20px;background:#153e65;color:#b9ddff;font-size:11px;font-weight:900}
.mg-tone-choice{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.mg-tone-choice button{flex:1;min-width:105px}
.mg-hub-nav .nav-item{min-width:0;flex:1}.mg-hub-nav .nav-item span{font-size:20px}
@media(max-width:520px){.mg-hub-hero{padding:16px}.mg-hub-nav{gap:2px!important;padding:6px!important}.mg-hub-nav .nav-item{padding:8px 3px!important}.mg-hub-nav .nav-item small{font-size:10px}}
`;
document.head.append(style);

/* Navigation principale : cinq rubriques, les outils sont rangés dans leurs sous-espaces. */
const nav=$("application")?.querySelector(".bottom-nav");
if(nav){
 nav.classList.add("mg-hub-nav");
 nav.innerHTML=`
 <button class="nav-item active" data-mg-target="home-screen" data-screen="home-screen"><span>⌂</span><small>Accueil</small></button>
 <button class="nav-item" data-mg-target="mg-learn-screen" data-screen="mg-learn-screen"><span>📘</span><small>Apprendre</small></button>
 <button class="nav-item" data-mg-target="mg-practice-screen" data-screen="mg-practice-screen"><span>🎧</span><small>Entraîner</small></button>
 <button class="nav-item" data-mg-target="mg-class-screen" data-screen="mg-class-screen"><span>🎓</span><small>Classe</small></button>
 <button class="nav-item" data-mg-target="profile-screen" data-screen="profile-screen"><span>☺</span><small>Profil</small></button>`;
 nav.querySelectorAll("[data-mg-target]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.mgTarget)));
}
function go(id){
 if(id==="home-screen"){showHome();return;}
 if(id==="profile-screen"){showProfile();return;}
 if(id==="mg-class-screen"){renderClassSpace();return;}
 if(id==="mg-learn-screen")renderLearn();
 if(id==="mg-review-screen")renderReview();
 if(id==="mg-practice-screen")renderPractice();
 if(id==="mg-progress-screen"){const dash=document.getElementById("mg-learning-dashboard");if(dash&&!progress.querySelector("#mg-learning-dashboard"))progress.querySelector(".mg-hub-content").append(dash);}
 document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active",s.id===id));
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.mgTarget===id));
 window.scrollTo({top:0,behavior:"smooth"});
}
function makeScreen(id,title,subtitle){
 let s=$(id);if(s)return s;
 s=document.createElement("section");s.id=id;s.className="screen";
 s.innerHTML='<div class="page-heading"><span class="eyebrow">MANDARIN GO</span><h1>'+title+'</h1><p class="subtitle">'+subtitle+'</p></div><div class="mg-hub-content"></div>';
 $("application").querySelector("main").append(s);return s;
}
const learn=makeScreen("mg-learn-screen","Apprendre 📘","Parcours, vocabulaire et découverte de la langue.");
const review=makeScreen("mg-review-screen","Révisions intelligentes 🧠","Les mots reviennent progressivement pour t'aider à les retenir.");
const practice=makeScreen("mg-practice-screen","S'entraîner 🎧","Tous les exercices réunis dans un même espace.");
const progress=makeScreen("mg-progress-screen","Ma progression 📊","Retrouve ici tes statistiques, tes objectifs et les compétences travaillées.");
const classSpace=makeScreen("mg-class-screen","Mon espace de classe 🎓","Retrouve tes classes, tes échanges et les outils liés à ton rôle.");
const dashboard=document.getElementById("mg-learning-dashboard");
if(dashboard)progress.querySelector(".mg-hub-content").append(dashboard);
function card(title,desc,action,label="Ouvrir"){
 const el=document.createElement("article");el.className="mg-hub-card";
 const h=document.createElement("h3");h.textContent=title;
 const p=document.createElement("p");p.textContent=desc;
 const b=document.createElement("button");b.className="mg-hub-btn";b.textContent=label;b.addEventListener("click",action);
 el.append(h,p,b);return el;
}
function renderLearn(){
 const root=learn.querySelector(".mg-hub-content");root.replaceChildren();
 const hero=document.createElement("div");hero.className="mg-hub-hero";
 hero.innerHTML='<span class="mg-hub-pill">TON PARCOURS PERSONNALISÉ</span><h2>Un peu de chinois chaque jour</h2><p class="mg-hub-muted">Les cours existants restent organisés par étapes. Termine les évaluations pour débloquer la suite.</p>';
 root.append(hero);
 const grid=document.createElement("div");grid.className="mg-hub-grid";
 grid.append(
  card("Parcours HSK 1 à 6","Six compétences par niveau : écouter, parler, lire, écrire, vocabulaire et grammaire.",()=>{go("home-screen");toast("Le parcours HSK est disponible sur l'accueil.");},"Voir les niveaux"),
  card("Mes mots chinois","Retrouve les mots découverts pendant tes leçons.",()=>showVocabulary(),"Ouvrir mes mots"),
  card("Dictionnaire chinois","Recherche en français, caractères ou pinyin. Écoute, ajoute aux favoris et consulte l'historique.",openDictionary,"Ouvrir le dictionnaire"),
  card("Culture chinoise","Fêtes, usages, régions, cuisine et expressions de la vie quotidienne.",openCulture,"Découvrir la culture"),
  card("Ma progression","Statistiques, objectifs quotidiens et compétences travaillées.",()=>go("mg-progress-screen"),"Voir ma progression")
 );
 root.append(grid);
 const heading=document.createElement("h2");heading.textContent="Leçons et thèmes";root.append(heading);
 const themesGrid=document.createElement("div");themesGrid.className="mg-hub-grid";
 themes.forEach((t,i)=>{
  const unlocked=typeof isThemeUnlocked==="function"?isThemeUnlocked(i):i===0||data.lessons.includes(themes[i-1].id);
  themesGrid.append(card(t.emoji+" "+t.title,t.description,()=>{if(!unlocked){toast("Termine d'abord l'étape précédente.");return;}openTheme(t.id);},"Ouvrir la leçon"));
  themesGrid.lastChild.querySelector("button").disabled=!unlocked;
 });
 root.append(themesGrid);
}
function openDictionary(){
 const root=learn.querySelector(".mg-hub-content");root.replaceChildren();
 const back=document.createElement("button");back.className="mg-hub-btn";back.textContent="← Retour";back.onclick=renderLearn;root.append(back);
 const h=document.createElement("h2");h.textContent="Dictionnaire chinois";root.append(h);
 const input=document.createElement("input");input.className="mg-hub-input";input.placeholder="Mot français, 汉字 ou pinyin…";input.setAttribute("aria-label","Rechercher dans le dictionnaire");root.append(input);
 const results=document.createElement("div");root.append(results);
 function render(){
  results.replaceChildren();
  const q=input.value.trim().toLocaleLowerCase();
  const matches=(q?words.filter(w=>(w.han+" "+w.pinyin+" "+w.fr+" "+w.theme).toLocaleLowerCase().includes(q)):words).slice(0,40);
  if(!matches.length){const p=document.createElement("p");p.className="mg-hub-muted";p.textContent="Aucun mot trouvé dans le dictionnaire de base.";results.append(p);return;}
  matches.forEach(w=>{
   const box=document.createElement("article");box.className="mg-dict-result";
   const title=document.createElement("strong");title.textContent=w.han+"  ";
   const pin=document.createElement("span");pin.textContent=w.pinyin+" · "+w.fr;
   const note=document.createElement("p");note.className="mg-hub-muted";note.textContent=w.note+" · "+w.theme;
   const audio=document.createElement("button");audio.className="mg-hub-btn";audio.textContent="🔊 Écouter";audio.onclick=()=>speak(w.han);
   const fav=document.createElement("button");fav.className="mg-hub-btn";fav.textContent=data.favorites.includes(w.han)?"★ Favori":"☆ Ajouter aux favoris";
   fav.onclick=()=>{data.favorites=data.favorites.includes(w.han)?data.favorites.filter(x=>x!==w.han):[...data.favorites,w.han];saveData();render();};
   const history=document.createElement("button");history.className="mg-hub-btn";history.textContent="Ajouter à mes révisions";history.onclick=()=>schedule(w.han,false);
   box.append(title,pin,note,audio,fav,history);results.append(box);
   data.wordHistory=data.wordHistory.filter(x=>x!==w.han);data.wordHistory.unshift(w.han);data.wordHistory=data.wordHistory.slice(0,30);
  });
  saveData();
 }
 input.addEventListener("input",render);render();input.focus();
}
function schedule(han,known){
 const state=data.reviewCards[han]||{interval:0,repetitions:0,dueAt:Date.now()};
 if(known){state.repetitions++;state.interval=state.interval===0?1:state.interval===1?3:Math.min(30,state.interval*2);state.dueAt=Date.now()+state.interval*86400000;}
 else{state.repetitions=0;state.interval=0;state.dueAt=Date.now()+20*60*1000;}
 data.reviewCards[han]=state;saveData();
}
function renderReview(){
 const root=review.querySelector(".mg-hub-content");root.replaceChildren();
 const due=words.filter(w=>(data.learned.includes(w.han)||data.favorites.includes(w.han)||!!data.reviewCards[w.han])&&(!data.reviewCards[w.han]||(data.reviewCards[w.han].dueAt||0)<=Date.now()));
 const h=document.createElement("div");h.className="mg-hub-hero";h.innerHTML='<span class="mg-hub-pill">RÉPÉTITION ESPACÉE</span><h2>'+due.length+' mot(s) à revoir</h2><p class="mg-hub-muted">Les mots difficiles reviennent plus tôt. Les mots connus réapparaissent après un intervalle plus long.</p>';root.append(h);
 const list=document.createElement("div");list.className="mg-hub-grid";root.append(list);
 if(!due.length){list.append(card("Tout est à jour !","Tu peux revoir tes favoris ou découvrir une nouvelle leçon.",()=>go("mg-learn-screen"),"Apprendre"));return;}
 due.slice(0,12).forEach(w=>{
  const box=document.createElement("article");box.className="mg-hub-card";
  const front=document.createElement("div");front.innerHTML='<span class="mg-hub-pill">'+w.theme+'</span><h2>'+w.han+'</h2><p class="mg-hub-muted">'+w.pinyin+'</p>';
  const reveal=document.createElement("button");reveal.className="mg-hub-btn";reveal.textContent="Afficher la traduction";
  const answer=document.createElement("p");answer.hidden=true;answer.textContent=w.fr+" — "+w.note;
  const listen=document.createElement("button");listen.className="mg-hub-btn";listen.textContent="🔊";listen.onclick=()=>speak(w.han);
  const known=document.createElement("button");known.className="mg-hub-btn";known.textContent="Je connais";known.onclick=()=>{schedule(w.han,true);renderReview();};
  const again=document.createElement("button");again.className="mg-hub-btn";again.textContent="À revoir";again.onclick=()=>{schedule(w.han,false);renderReview();};
  reveal.onclick=()=>{answer.hidden=!answer.hidden;reveal.textContent=answer.hidden?"Afficher la traduction":"Masquer la traduction";};
  box.append(front,reveal,answer,listen,known,again);list.append(box);
 });
 const fav=document.createElement("p");fav.className="mg-hub-muted";fav.textContent="Favoris : "+data.favorites.length+" · Historique récent : "+data.wordHistory.length;root.append(fav);
}
function openCulture(){
 const root=learn.querySelector(".mg-hub-content");root.replaceChildren();
 const back=document.createElement("button");back.className="mg-hub-btn";back.textContent="← Retour";back.onclick=renderLearn;root.append(back);
 const items=[
 ["🧧 Fête du Printemps","Le Nouvel An chinois est une période de retrouvailles familiales, de repas partagés et de vœux pour la nouvelle année."],
 ["🏮 Fête des lanternes","Elle marque la fin des célébrations du Nouvel An lunaire. Les lanternes et les devinettes sont des traditions populaires."],
 ["🥢 À table","Dans de nombreux repas, les plats sont partagés. Les baguettes se posent sur leur support ou à côté de l'assiette lorsqu'on ne les utilise pas."],
 ["🤝 Politesse","称呼 (chēnghu) désigne les façons de s'adresser aux personnes. Le contexte et l'âge peuvent influencer le choix d'une appellation."],
 ["🗺️ Régions et langues","Le mandarin standard est la langue commune d'enseignement et de communication officielle, tandis que de nombreuses régions ont aussi leurs langues et variétés locales."],
 ["🌏 Chine, Taïwan, Hong Kong et Singapour","Les usages linguistiques, les systèmes d'écriture et les contextes culturels diffèrent. Le chinois simplifié est courant en Chine continentale et à Singapour ; le traditionnel est courant à Taïwan et Hong Kong."]
 ];
 const grid=document.createElement("div");grid.className="mg-hub-grid";
 items.forEach(([t,d])=>{const box=document.createElement("article");box.className="mg-hub-card";const h=document.createElement("h3");h.textContent=t;const p=document.createElement("p");p.textContent=d;box.append(h,p);grid.append(box);});
 root.append(grid);
}
function renderPractice(){
 const root=practice.querySelector(".mg-hub-content");root.replaceChildren();
 const hero=document.createElement("div");hero.className="mg-hub-hero";hero.innerHTML='<span class="mg-hub-pill">ÉCOUTER · PARLER · ÉCRIRE</span><h2>Entraîne-toi dans plusieurs formats</h2><p class="mg-hub-muted">Le microphone et la reconnaissance vocale dépendent du navigateur et de ses autorisations.</p>';root.append(hero);
 const grid=document.createElement("div");grid.className="mg-hub-grid";
 grid.append(
  card("Révisions intelligentes","Revois les mots au bon moment grâce aux révisions espacées.",()=>go("mg-review-screen"),"Réviser maintenant"),
  card("Prononciation","Écoute un modèle puis répète les mots des leçons.",()=>{const b=$("mg-pron-start");if(b)b.click();else openTheme(themes.find(t=>isThemeUnlocked(themes.indexOf(t)))?.id||themes[0].id);},"Ouvrir l'entraînement"),
  card("Écriture des caractères","Saisis les caractères chinois et vérifie ta réponse.",()=>{const b=$("mg-write-keyboard");go("home-screen");toast("Commence une leçon pour accéder à l'exercice d'écriture.");},"Voir les leçons"),
  card("Compréhension orale","Écoute les mots puis retrouve leur sens.",()=>{go("home-screen");toast("L'exercice d'écoute est disponible dans les leçons.");},"S'entraîner"),
  card("Dialogues pratiques","Situations courantes avec choix de réponses.",()=>{const b=$("mg-dialogue-start");if(b)b.click();else toast("Le module de dialogues sera accessible après le chargement du parcours.");},"Démarrer un dialogue"),
  card("Dictée chinoise","Écoute un mot et écris les caractères entendus.",()=>{const b=$("mg-dictation-start");if(b)b.click();else toast("Ouvre le module Dictée depuis les outils de révision.");},"Lancer la dictée")
 );
 root.append(grid);
 const tone=document.createElement("article");tone.className="mg-hub-card";tone.innerHTML='<h3>🎼 Reconnaître les quatre tons</h3><p class="mg-hub-muted">Écoute la syllabe mā, puis choisis la forme tonale entendue. Cette activité est un exercice d’identification, pas une mesure scientifique de ta voix.</p>';
 const tonePrompt=document.createElement("h2");tonePrompt.textContent="Écoute : mā";const play=document.createElement("button");play.className="mg-hub-btn";play.textContent="🔊 Écouter";play.onclick=()=>speak("妈");tone.append(tonePrompt,play);
 const choices=document.createElement("div");choices.className="mg-tone-choice";
 const options=[["1er ton","mā",1],["2e ton","má",2],["3e ton","mǎ",3],["4e ton","mà",4]];
 options.forEach(([label,pinyin,n])=>{const b=document.createElement("button");b.className="mg-hub-btn";b.textContent=label+" · "+pinyin;b.onclick=()=>{const good=n===1;feedback.textContent=good?"Exact : 妈 (mā) utilise le premier ton, haut et stable.":"Pas tout à fait. Ici, 妈 (mā) utilise le premier ton, haut et stable.";};choices.append(b);});
 const feedback=document.createElement("p");feedback.className="mg-hub-muted";feedback.setAttribute("aria-live","polite");tone.append(choices,feedback);root.append(tone);
}
function renderClassSpace(){
 const root=classSpace.querySelector(".mg-hub-content");root.replaceChildren();
 const hero=document.createElement("div");hero.className="mg-hub-hero";
 hero.innerHTML='<span class="mg-hub-pill">ESPACE SELON TON COMPTE</span><h2>Ta classe, au même endroit</h2><p class="mg-hub-muted">Les outils affichés dépendent de ton rôle et de tes classes.</p>';
 root.append(hero);
 const grid=document.createElement("div");grid.className="mg-hub-grid";
 const add=(title,desc,label,action)=>{
  const box=document.createElement("article");box.className="mg-hub-card";
  const h=document.createElement("h3");h.textContent=title;
  const p=document.createElement("p");p.textContent=desc;
  const b=document.createElement("button");b.className="mg-hub-btn";b.textContent=label;b.addEventListener("click",action);
  box.append(h,p,b);grid.append(box);
 };
 if(currentRole==="creator"){
  add("Espace créateur","Gestion des utilisateurs, sécurité et suggestions.", "Ouvrir l'espace créateur",()=>showCreatorDashboard());
 }else if(currentRole==="teacher"){
  add("Espace professeur","Gère tes classes et suis la progression des élèves.","Gérer mes classes",()=>showTeacherDashboard());
 }else{
  add("Ma classe","Retrouve les informations et les retours de ton professeur.","Ouvrir ma classe",()=>showStudentDashboard());
 }
 add("Discussions","Échange uniquement dans les salons auxquels ton compte a accès.","Ouvrir les discussions",()=>{
  if(typeof window.loadMandarinDiscussions==="function"){showScreen("discussion-screen");window.loadMandarinDiscussions();}
  else if(document.getElementById("discussion-screen"))showScreen("discussion-screen");
  else toast("Les discussions ne sont pas disponibles pour le moment.");
 });
 root.append(grid);
 document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active",s.id==="mg-class-screen"));
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.mgTarget==="mg-class-screen"));
 window.scrollTo({top:0,behavior:"smooth"});
}
function addProfileSettings(){
 const profile=$("profile-screen");if(!profile||$("mg-settings-panel"))return;
 const panel=document.createElement("section");panel.id="mg-settings-panel";panel.className="feature-panel";
 panel.innerHTML='<h3>⚙️ Préférences d’apprentissage</h3><label for="mg-goal-select">Objectif quotidien</label><select id="mg-goal-select" class="mg-hub-input"><option value="5">5 minutes</option><option value="10">10 minutes</option><option value="15">15 minutes</option><option value="30">30 minutes</option></select><label for="mg-native-language">Langue maternelle</label><select id="mg-native-language" class="mg-hub-input"><option>Français</option><option>Anglais</option><option>Espagnol</option><option>Arabe</option><option>Autre</option></select><label for="mg-font-size">Taille du texte</label><input id="mg-font-size" class="mg-hub-input" type="range" min="90" max="125" step="5"><label><input id="mg-reminders" type="checkbox"> Enregistrer ma préférence de rappel</label><p class="mg-hub-muted">Les préférences sont enregistrées avec tes progrès. Les notifications push programmées et les rappels même lorsque le site est fermé ne sont pas encore activés.</p><button id="mg-save-settings" class="mg-hub-btn">Enregistrer les préférences</button><button id="mg-export-data" class="mg-hub-btn">Exporter mes progrès</button>';
 const anchor=profile.querySelector(".profile-stats");if(anchor)anchor.insertAdjacentElement("afterend",panel);else profile.append(panel);
 if(!data.analytics||typeof data.analytics!=="object")data.analytics={};\n if(![5,10,15,30].includes(Number(data.analytics.dailyGoal)))data.analytics.dailyGoal=10;\n $("mg-goal-select").value=String(data.analytics.dailyGoal);
 $("mg-native-language").value=data.learningProfile?.nativeLanguage||"Français";
 $("mg-font-size").value=data.mgPreferences.fontScale||100;
 $("mg-reminders").checked=!!data.mgPreferences.notifications;
 $("mg-save-settings").onclick=()=>{
  data.mgPreferences.dailyGoal=Number($("mg-goal-select").value);\n  if(!data.analytics||typeof data.analytics!=="object")data.analytics={};\n  data.analytics.dailyGoal=data.mgPreferences.dailyGoal;
  data.mgPreferences.fontScale=Number($("mg-font-size").value);
  data.mgPreferences.notifications=$("mg-reminders").checked;
  data.learningProfile={...(data.learningProfile||{}),nativeLanguage:$("mg-native-language").value};
  document.documentElement.style.fontSize=data.mgPreferences.fontScale+"%";
  saveData();toast("Préférences enregistrées.");
 };
 $("mg-export-data").onclick=()=>{
  const blob=new Blob([JSON.stringify({profile:data.learningProfile||{},progress:data,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="mandarin-go-progression.json";a.click();URL.revokeObjectURL(url);toast("Export de tes progrès préparé.");
 };
}
const oldShowProfile=showProfile;
showProfile=function(){oldShowProfile();addProfileSettings();const gems=$("mg-profile-gems");if(gems)gems.textContent=String(data.gems||0);};
const oldUpdateUI=updateUI;
updateUI=function(){oldUpdateUI();const gems=$("mg-profile-gems");if(gems)gems.textContent=String(data.gems||0);};
if(data.mgPreferences.fontScale)document.documentElement.style.fontSize=data.mgPreferences.fontScale+"%";
renderLearn();
})();
