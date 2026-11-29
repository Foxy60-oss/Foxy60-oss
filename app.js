const themes = [
  { id:"salutations", title:"Salutations", emoji:"👋", description:"Apprends à saluer et à remercier.", words:[
    ["你好","Nǐ hǎo","Bonjour","Une façon courante de saluer quelqu'un."],["谢谢","Xièxie","Merci","Pour remercier une personne."],["再见","Zàijiàn","Au revoir","Pour dire au revoir."],["早上好","Zǎoshang hǎo","Bonjour (le matin)","Une salutation utilisée le matin."],["晚安","Wǎn'ān","Bonne nuit","Pour souhaiter une bonne nuit."]] },
  { id:"nombres", title:"Les nombres", emoji:"🔢", description:"Découvre les chiffres chinois.", words:[
    ["一","Yī","Un","Le chiffre un."],["二","Èr","Deux","Le chiffre deux."],["三","Sān","Trois","Le chiffre trois."],["四","Sì","Quatre","Le chiffre quatre."],["五","Wǔ","Cinq","Le chiffre cinq."]] },
  { id:"famille", title:"La famille", emoji:"👨‍👩‍👧", description:"Apprends à parler de ta famille.", words:[
    ["妈妈","Māma","Maman","Le mot pour désigner sa maman."],["爸爸","Bàba","Papa","Le mot pour désigner son papa."],["哥哥","Gēge","Grand frère","Un frère plus âgé."],["姐姐","Jiějie","Grande sœur","Une sœur plus âgée."],["家","Jiā","Maison / famille","Peut désigner la maison ou la famille."]] },
  { id:"nourriture", title:"La nourriture", emoji:"🥢", description:"Découvre le vocabulaire des repas.", words:[
    ["米饭","Mǐfàn","Riz cuit","Un aliment très courant."],["水","Shuǐ","Eau","Pour demander de l'eau."],["茶","Chá","Thé","Une boisson populaire."],["苹果","Píngguǒ","Pomme","Le fruit : pomme."],["面条","Miàntiáo","Nouilles","Un plat à base de nouilles."]] },
  { id:"ecole", title:"L'école", emoji:"🎒", description:"Apprends les mots de la classe.", words:[
    ["学校","Xuéxiào","École","Le lieu où l'on étudie."],["老师","Lǎoshī","Professeur","Une personne qui enseigne."],["学生","Xuésheng","Élève","Une personne qui apprend."],["书","Shū","Livre","Un livre."],["笔","Bǐ","Stylo","Un instrument pour écrire."]] },
  { id:"couleurs", title:"Les couleurs", emoji:"🎨", description:"Découvre les couleurs en chinois.", words:[
    ["红色","Hóngsè","Rouge","La couleur rouge."],["蓝色","Lánsè","Bleu","La couleur bleue."],["绿色","Lǜsè","Vert","La couleur verte."],["黄色","Huángsè","Jaune","La couleur jaune."],["白色","Báisè","Blanc","La couleur blanche."]] }
];

const defaultData = {
  xp:0, gems:0, streak:0, lessons:[], learned:[], dailyXP:0, lastDay:"",
  name:"Explorateur", avatar:"🐼", companion:"🐼", badges:[]
};
const BADGES = [
  {id:"first",icon:"🌱",title:"Premier pas",desc:"Termine ta première leçon."},
  {id:"words5",icon:"📚",title:"Curieux",desc:"Découvre 5 mots chinois."},
  {id:"perfect",icon:"🏆",title:"Sans faute",desc:"Réussis un quiz sans erreur."},
  {id:"three",icon:"🔥",title:"Régulier",desc:"Termine 3 univers."},
  {id:"xp100",icon:"⚡",title:"Énergie",desc:"Gagne 100 XP."},
  {id:"memory",icon:"🧠",title:"Mémoire d'or",desc:"Termine un défi mémoire."}
];
const AVATARS = ["🐼","🦊","🐰","🐯","🐸","🐨","🐱","🐻"];
const COMPANIONS = ["🐼","🐉","🦊","🐰","🐸","🐧"];
const LEVELS = ["Curieux","Explorateur","Apprenti","Passionné","Maître du mandarin","Légende"];


function loadData(){
  let saved = {};

  try {
    saved = JSON.parse(localStorage.getItem("mandarinGoData") || "{}");
  } catch(error) {
    console.warn("Anciennes données illisibles :", error);
  }

  const data = {
    ...defaultData,
    ...(saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {})
  };

  // Vérification des tableaux
  if (!Array.isArray(data.lessons)) data.lessons = [];
  if (!Array.isArray(data.learned)) data.learned = [];
  if (!Array.isArray(data.badges)) data.badges = [];

  // Vérification des nombres
  if (typeof data.xp !== "number") data.xp = 0;
  if (typeof data.gems !== "number") data.gems = 0;
  if (typeof data.streak !== "number") data.streak = 0;
  if (typeof data.dailyXP !== "number") data.dailyXP = 0;

  // Vérification des informations du profil
  if (typeof data.name !== "string") data.name = "Explorateur";
  if (typeof data.avatar !== "string") data.avatar = "🐼";
  if (typeof data.companion !== "string") data.companion = "🐼";
  if (typeof data.lastDay !== "string") data.lastDay = "";

  return data;
}

let data = loadData();
let currentTheme = null, wordIndex = 0, questionIndex = 0, correctAnswers = 0, answered = false, earnedXP = 0;
let memoryPairs = [], memorySelected = [], memoryMatched = 0, memoryLocked = false;

const $ = id => document.getElementById(id);
function saveData(){ localStorage.setItem("mandarinGoData",JSON.stringify(data)); }
function localDay(date=new Date()){
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}
function checkDay(){
  const today=localDay();
  if(data.lastDay!==today){
    const yesterday=new Date(); yesterday.setDate(yesterday.getDate()-1);
    data.streak = data.lastDay===localDay(yesterday) ? data.streak+1 : 1;
    data.dailyXP=0; data.lastDay=today; saveData();
  }
}
function levelInfo(){
  const level=Math.floor(data.xp/100);
  return {number:level+1,name:LEVELS[Math.min(level,LEVELS.length-1)],progress:data.xp%100,next:100-(data.xp%100)};
}
function updateUI(){
  ["xp","gems","streak"].forEach(id=>$(id).textContent=data[id]);
  $("daily-fill").style.width=Math.min(100,data.dailyXP/20*100)+"%";
  $("daily-count").textContent=Math.min(20,data.dailyXP)+"/20 XP";
  $("daily-message").textContent=data.dailyXP>=20?"Objectif atteint ! 🎉":"Encore un petit effort !";
  $("home-streak").textContent=data.streak;
  $("profile-xp").textContent=data.xp;
  $("profile-streak").textContent=data.streak;
  $("profile-lessons").textContent=data.lessons.length;
  $("top-avatar").textContent=data.avatar;
  $("top-name").textContent=data.name;
  $("welcome-name").textContent=data.name;
  $("home-mascot").textContent=data.companion;
  $("profile-avatar-large").textContent=data.avatar;
  const level=levelInfo();
  $("level-name").textContent=`Niveau ${level.number} · ${level.name}`;
  $("level-progress-label").textContent=`${level.progress} / 100 XP`;
  $("level-progress").style.width=level.progress+"%";
  $("profile-level").textContent=`Niveau ${level.number} · ${level.name}`;
  $("profile-level-xp").textContent=`${level.progress} / 100 XP`;
}
function addXP(amount){
  checkDay();
  const oldLevel=levelInfo().number;
  data.xp+=amount; data.dailyXP+=amount; saveData(); updateUI();
  if(levelInfo().number>oldLevel){ showToast("Nouveau niveau débloqué ! ✨"); celebrate(); }
}
function showToast(message){
  const toast=$("toast"); toast.textContent=message; toast.classList.add("show");
  clearTimeout(showToast.timer); showToast.timer=setTimeout(()=>toast.classList.remove("show"),2600);
}
function showScreen(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active",s.id===id));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.screen===id));
  window.scrollTo({top:0,behavior:"smooth"});
  observeReveals();
}
function showHome(){ renderThemes(); renderBadges(); updateUI(); showScreen("home-screen"); }
function mascotMood(mood,message){
  const faces={happy:"🐼✨",sad:"🐼💭",thinking:"🐼🤔",celebrate:"🐼🎉",neutral:data.companion};
  ["lesson-mascot","quiz-mascot","home-mascot","result-mascot"].forEach(id=>{if($(id))$(id).textContent=faces[mood]||data.companion;});
  if(message){if($("lesson-mascot-message"))$("lesson-mascot-message").textContent=message;if($("quiz-mascot-message"))$("quiz-mascot-message").textContent=message;}
}
function renderThemes(){
  const grid=$("themes-grid"); grid.innerHTML="";
  themes.forEach((theme,index)=>{
    const learned=theme.words.filter(w=>data.learned.includes(w[0])).length;
    const complete=data.lessons.includes(theme.id);
    const card=document.createElement("button"); card.className="theme-card reveal";
    card.style.setProperty("--card-delay",`${index*65}ms`);
    card.innerHTML=`<div class="theme-card-top"><span class="theme-emoji">${theme.emoji}</span><span class="theme-status">${complete?"✓ TERMINÉ":`${learned}/5 MOTS`}</span></div><h3>${theme.title}</h3><p>${theme.description}</p><div class="theme-progress"><div style="width:${complete?100:learned/5*100}%"></div></div><div class="theme-card-bottom"><span>${complete?"Revoir le parcours":"Découvrir le thème"}</span><span>→</span></div>`;
    card.addEventListener("click",()=>openTheme(theme.id)); grid.appendChild(card);
  });
  observeReveals();
}
function openTheme(id){
  currentTheme=themes.find(t=>t.id===id); if(!currentTheme)return;
  const detail=$("theme-detail"); detail.innerHTML="";
  const card=document.createElement("article"); card.className="theme-detail-card";
  const words=currentTheme.words.map(w=>`<div class="preview-word"><strong>${w[0]}</strong><span>${w[2]}</span><button class="preview-audio" data-word="${w[0]}" aria-label="Écouter ${w[0]}">🔊</button></div>`).join("");
  card.innerHTML=`<div class="detail-hero"><span class="detail-emoji">${currentTheme.emoji}</span><span class="pill">PARCOURS DÉBUTANT</span><h1>${currentTheme.title}</h1><p>${currentTheme.description}</p><div class="detail-meta"><span>📖 5 mots</span><span>⚡ Jusqu'à 20 XP</span><span>🎧 Audio chinois</span></div></div><div class="detail-section"><div class="section-heading compact"><div><span class="eyebrow">CE QUE TU VAS APPRENDRE</span><h2>Les mots du parcours</h2></div></div><div class="theme-word-preview">${words}</div><div class="detail-actions"><button class="primary-btn" id="start-theme">Commencer la leçon <span>→</span></button><button class="secondary-btn" id="start-theme-memory">Défi mémoire 🧠</button></div></div>`;
  detail.appendChild(card);
  $("start-theme").addEventListener("click",startLesson);
  $("start-theme-memory").addEventListener("click",()=>startMemory(currentTheme));
  detail.querySelectorAll(".preview-audio").forEach(b=>b.addEventListener("click",()=>speak(b.dataset.word)));
  showScreen("theme-screen");
}
function startLesson(){
  if(!currentTheme)return;
  wordIndex=0; questionIndex=0; correctAnswers=0; earnedXP=0;
  showWord(); mascotMood("happy","Répète après moi !");
  showScreen("lesson-screen");
}
function showWord(){
  const word=currentTheme.words[wordIndex];
  $("lesson-theme-label").textContent=currentTheme.title.toUpperCase();
  $("chinese-word").textContent=word[0]; $("word-translation").textContent=word[2];
  $("word-pinyin").textContent=word[1]; $("word-explanation").textContent=word[3];
  $("lesson-counter").textContent=`${wordIndex+1}/${currentTheme.words.length}`;
  $("lesson-progress-fill").style.width=((wordIndex+1)/currentTheme.words.length*100)+"%";
  $("chinese-word").classList.remove("word-pop"); void $("chinese-word").offsetWidth; $("chinese-word").classList.add("word-pop");
}
function speak(text){
  if(!("speechSynthesis" in window)){showToast("Audio non disponible sur cet appareil.");return;}
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text); utterance.lang="zh-CN"; utterance.rate=.78;
  window.speechSynthesis.speak(utterance);
}
function nextWord(){
  const word=currentTheme.words[wordIndex];
  if(!data.learned.includes(word[0]))data.learned.push(word[0]);
  saveData(); wordIndex++;
  if(wordIndex<currentTheme.words.length)showWord(); else startQuiz();
}
function shuffle(array){
  const copy=[...array]; for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];} return copy;
}
function startQuiz(){questionIndex=0;correctAnswers=0;showQuestion();showScreen("quiz-screen");}
function showQuestion(){
  answered=false; const word=currentTheme.words[questionIndex];
  $("quiz-word").textContent=word[0]; $("quiz-pinyin").textContent=word[1];
  $("quiz-counter").textContent=`${questionIndex+1}/${currentTheme.words.length}`;
  $("quiz-progress-fill").style.width=((questionIndex+1)/currentTheme.words.length*100)+"%";
  $("quiz-feedback").textContent=""; $("quiz-feedback").className="quiz-feedback"; $("quiz-next").disabled=true;
  mascotMood("thinking","Concentre-toi, tu vas y arriver !");
  const choices=shuffle([word[2],...shuffle(currentTheme.words.filter(w=>w[2]!==word[2]).map(w=>w[2])).slice(0,2)]);
  const options=$("quiz-options"); options.innerHTML="";
  choices.forEach((choice,i)=>{
    const button=document.createElement("button"); button.className="quiz-option"; button.style.setProperty("--option-delay",`${i*70}ms`);
    button.innerHTML=`<span class="option-letter">${String.fromCharCode(65+i)}</span><span>${choice}</span>`;
    button.addEventListener("click",()=>selectAnswer(button,choice,word[2])); options.appendChild(button);
  });
}
function selectAnswer(button,choice,answer){
  if(answered)return; answered=true;
  const feedback=$("quiz-feedback");
  document.querySelectorAll(".quiz-option").forEach(option=>{
    option.disabled=true;
    if(option.textContent.trim().endsWith(answer))option.classList.add("correct");
  });
  if(choice===answer){
    correctAnswers++; button.classList.add("answer-celebration");
    feedback.textContent="🎉 Exactement ! Tu assures !"; feedback.classList.add("feedback-correct");
    mascotMood("celebrate","Ouiii ! Très bonne réponse !");
    speak("太好了"); burstConfetti(18);
  }else{
    button.classList.add("answer-shake");
    feedback.textContent=`Pas tout à fait ! La bonne réponse : ${answer}`;
    feedback.classList.add("feedback-wrong"); mascotMood("sad","Ce n'est pas grave, on apprend en essayant !");
  }
  $("quiz-next").disabled=false;
}
function nextQuestion(){
  questionIndex++;
  if(questionIndex<currentTheme.words.length)showQuestion(); else finishLesson();
}
function unlockBadge(id){
  if(data.badges.includes(id))return false;
  data.badges.push(id); return true;
}
function finishLesson(){
  earnedXP=10+correctAnswers*2;
  const wasFirst=!data.lessons.includes(currentTheme.id);
  if(wasFirst)data.lessons.push(currentTheme.id);
  data.gems+=correctAnswers;
  addXP(earnedXP);
  let newBadge=null;
  if(data.lessons.length>=1&&unlockBadge("first"))newBadge=BADGES.find(b=>b.id==="first");
  if(data.learned.length>=5&&unlockBadge("words5"))newBadge=BADGES.find(b=>b.id==="words5");
  if(correctAnswers===currentTheme.words.length&&unlockBadge("perfect"))newBadge=BADGES.find(b=>b.id==="perfect");
  if(data.lessons.length>=3&&unlockBadge("three"))newBadge=BADGES.find(b=>b.id==="three");
  if(data.xp>=100&&unlockBadge("xp100"))newBadge=BADGES.find(b=>b.id==="xp100");
  saveData();
  $("result-xp").textContent=`+${earnedXP}`; $("result-correct").textContent=`${correctAnswers}/${currentTheme.words.length}`;
  $("result-title").textContent=correctAnswers===5?"Incroyable !":"Bien joué !";
  $("result-message").textContent=correctAnswers===5?"Le panda est impressionné par tes progrès !":"Chaque erreur est une occasion d'apprendre. Continue comme ça !";
  $("result-mascot").textContent=correctAnswers===5?"🐼🏆":"🐼✨";
  $("result-new-badge").classList.toggle("hidden",!newBadge);
  if(newBadge)$("result-new-badge").textContent=`${newBadge.icon} Nouveau badge : ${newBadge.title}`;
  updateUI(); renderBadges(); showScreen("result-screen"); celebrate();
}
function renderBadges(){
  const list=$("badges-list"); list.innerHTML="";
  BADGES.forEach(b=>{
    const unlocked=data.badges.includes(b.id); const item=document.createElement("div");
    item.className=`badge-item ${unlocked?"unlocked":"locked"}`;
    item.innerHTML=`<span>${unlocked?b.icon:"🔒"}</span><strong>${b.title}</strong><small>${b.desc}</small>`;
    list.appendChild(item);
  });
  $("badge-count").textContent=`${data.badges.length}/${BADGES.length} débloqués`;
}
function showVocabulary(){
  const list=$("vocabulary-list"); list.innerHTML="";
  const query=($("vocab-search").value||"").trim().toLowerCase();
  const all=themes.flatMap(t=>t.words).filter(w=>data.learned.includes(w[0]));
  const filtered=all.filter(w=>w.join(" ").toLowerCase().includes(query));
  $("vocab-count").textContent=`${all.length} mot${all.length>1?"s":""} appris`;
  if(!filtered.length){list.innerHTML=`<div class="empty-state"><span>📖</span><strong>${all.length?"Aucun résultat":"Ton dictionnaire est encore vide"}</strong><p>${all.length?"Essaie une autre recherche.":"Termine une première leçon pour collectionner tes mots."}</p></div>`;}
  filtered.forEach(w=>{
    const item=document.createElement("article"); item.className="vocab-item reveal";
    item.innerHTML=`<div><strong>${w[0]}</strong><p>${w[1]} · ${w[2]}</p></div><button class="vocab-audio" aria-label="Écouter ${w[0]}">🔊</button>`;
    item.querySelector("button").addEventListener("click",()=>speak(w[0])); list.appendChild(item);
  });
  showScreen("vocabulary-screen"); observeReveals();
}
function showProfile(){
  $("profile-name").value=data.name; renderChoices(); updateUI(); showScreen("profile-screen");
}
function renderChoices(){
  $("avatar-choices").innerHTML=AVATARS.map(a=>`<button class="choice ${data.avatar===a?"selected":""}" data-avatar="${a}" aria-label="Avatar ${a}">${a}</button>`).join("");
  $("companion-choices").innerHTML=COMPANIONS.map(a=>`<button class="choice ${data.companion===a?"selected":""}" data-companion="${a}" aria-label="Compagnon ${a}">${a}</button>`).join("");
  $("avatar-choices").querySelectorAll("[data-avatar]").forEach(b=>b.addEventListener("click",()=>{data.avatar=b.dataset.avatar;saveData();renderChoices();updateUI();}));
  $("companion-choices").querySelectorAll("[data-companion]").forEach(b=>b.addEventListener("click",()=>{data.companion=b.dataset.companion;saveData();renderChoices();updateUI();}));
}
function saveProfile(){
  const name=$("profile-name").value.trim().slice(0,18);
  data.name=name||"Explorateur"; saveData(); updateUI(); showToast("Profil mis à jour ! ✨");
}
function resetProgress(){
  if(confirm("Réinitialiser toute ta progression sur cet appareil ? Cette action ne peut pas être annulée.")){
    const identity={name:data.name,avatar:data.avatar,companion:data.companion};
    data={...defaultData,...identity}; saveData(); updateUI(); showHome(); showToast("Progression réinitialisée.");
  }
}
function startMemory(theme=null){
  const source=theme||themes[Math.floor(Math.random()*themes.length)];
  memoryPairs=shuffle(source.words).slice(0,4).map(w=>({chinese:w[0],meaning:w[2]}));
  const cards=shuffle([...memoryPairs.map((p,i)=>({id:i,side:"chinese",value:p.chinese})),...memoryPairs.map((p,i)=>({id:i,side:"meaning",value:p.meaning}))]);
  memorySelected=[];memoryMatched=0;memoryLocked=false;
  $("memory-board").innerHTML="";
  cards.forEach((card,index)=>{
    const button=document.createElement("button");button.className="memory-card";button.dataset.id=card.id;button.dataset.side=card.side;
    button.style.setProperty("--memory-delay",`${index*35}ms`);button.textContent=card.value;
    button.addEventListener("click",()=>selectMemory(button));$("memory-board").appendChild(button);
  });
  $("memory-progress").textContent="0 / 4 associations";showScreen("memory-screen");
}
function selectMemory(button){
  if(memoryLocked||button.classList.contains("matched")||button.classList.contains("flipped"))return;
  button.classList.add("flipped");memorySelected.push(button);
  if(memorySelected.length===2){
    const [a,b]=memorySelected;
    if(a.dataset.id===b.dataset.id&&a.dataset.side!==b.dataset.side){
      a.classList.add("matched");b.classList.add("matched");memoryMatched++;memorySelected=[]; 
      $("memory-progress").textContent=`${memoryMatched} / 4 associations`;
      if(memoryMatched===4){data.gems+=2;addXP(8);if(unlockBadge("memory"))showToast("Badge Mémoire d'or débloqué ! 🧠");saveData();updateUI();setTimeout(()=>{showToast("Défi réussi : +8 XP et 2 gemmes !");celebrate();},350);}
    }else{
      memoryLocked=true;a.classList.add("mismatch");b.classList.add("mismatch");
      setTimeout(()=>{a.classList.remove("flipped","mismatch");b.classList.remove("flipped","mismatch");memorySelected=[];memoryLocked=false;},750);
    }
  }
}
function celebrate(){
  burstConfetti(34);
  $("result-mascot").classList.remove("celebrate-pop");void $("result-mascot").offsetWidth;$("result-mascot").classList.add("celebrate-pop");
}
function burstConfetti(count=24){
  const layer=$("confetti-layer");const symbols=["✦","✧","●","◆","★"];
  for(let i=0;i<count;i++){
    const piece=document.createElement("span");piece.className="confetti";piece.textContent=symbols[i%symbols.length];
    piece.style.left=Math.random()*100+"%";piece.style.setProperty("--fall",`${1.1+Math.random()*1.5}s`);
    piece.style.setProperty("--drift",`${(Math.random()-.5)*180}px`);piece.style.animationDelay=Math.random()*.25+"s";
    layer.appendChild(piece);setTimeout(()=>piece.remove(),3000);
  }
}
let revealObserver;
function observeReveals(){
  if(!("IntersectionObserver" in window)){document.querySelectorAll(".reveal").forEach(e=>e.classList.add("visible"));return;}
  if(!revealObserver)revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target);}
  }),{threshold:.08});
  document.querySelectorAll(".reveal:not(.visible)").forEach(e=>revealObserver.observe(e));
}
function initEvents(){
  $("enter-btn").addEventListener("click",()=>{
    $("intro").classList.add("hide");$("application").classList.remove("hidden");showHome();
  });
  $("brand-home").addEventListener("click",e=>{e.preventDefault();showHome();});
  $("top-profile").addEventListener("click",showProfile);
  
document.querySelectorAll("[data-go]").forEach(b => {
  b.addEventListener("click", () => {
    const target = b.dataset.go;

    if (target === "home-screen") {
      showHome();
    } else if (target === "profile-screen") {
      showProfile();
    } else if (target === "vocabulary-screen") {
      showVocabulary();
    } else {
      showScreen(target);
    }
  });
});

  document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>b.dataset.screen==="home-screen"?showHome():b.dataset.screen==="profile-screen"?showProfile():showVocabulary()));
  $("lesson-next").addEventListener("click",nextWord);
  $("sound-current").addEventListener("click",()=>speak(currentTheme.words[wordIndex][0]));
  $("quiz-next").addEventListener("click",nextQuestion);
  $("home-memory").addEventListener("click",()=>startMemory());
  $("memory-new").addEventListener("click",()=>startMemory());
  $("result-home").addEventListener("click",showHome);
  $("save-profile").addEventListener("click",saveProfile);
  $("reset-progress").addEventListener("click",resetProgress);
  $("vocab-search").addEventListener("input",()=>{
    const active=$("vocabulary-screen").classList.contains("active");
    if(active)renderVocabularyOnly();
  });
}
function renderVocabularyOnly(){
  const list=$("vocabulary-list"),query=$("vocab-search").value.trim().toLowerCase();
  const all=themes.flatMap(t=>t.words).filter(w=>data.learned.includes(w[0]));
  const filtered=all.filter(w=>w.join(" ").toLowerCase().includes(query));
  $("vocab-count").textContent=`${all.length} mot${all.length>1?"s":""} appris`;list.innerHTML="";
  if(!filtered.length){list.innerHTML=`<div class="empty-state"><span>📖</span><strong>Aucun mot trouvé</strong><p>Essaie une autre recherche.</p></div>`;return;}
  filtered.forEach(w=>{const item=document.createElement("article");item.className="vocab-item";item.innerHTML=`<div><strong>${w[0]}</strong><p>${w[1]} · ${w[2]}</p></div><button class="vocab-audio">🔊</button>`;item.querySelector("button").addEventListener("click",()=>speak(w[0]));list.appendChild(item);});
}

checkDay();updateUI();initEvents();renderThemes();renderBadges();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {   window.addEventListener("load", async () => {     try {       const registration = await navigator.serviceWorker.register(         "./service-worker.js",         { updateViaCache: "none" }       );        // Vérifie les mises à jour à chaque ouverture       await registration.update();      } catch (error) {       console.warn("Mise à jour de MANDARIN GO :", error);     }   }); } && location.protocol.startsWith("http")){
  window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(err=>console.warn("Service worker :",err)));
}
