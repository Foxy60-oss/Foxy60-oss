/* MANDARIN GO — fonctionnalités pédagogiques complémentaires */
(()=>{
const css=document.createElement("style");css.textContent=".pathway{max-width:740px;margin:15px auto;padding:20px;border:1px solid #315579;border-radius:20px;background:#102541}.pathway-step{display:grid;grid-template-columns:42px 1fr;gap:12px;margin:12px 0}.pathway-step button{text-align:left;padding:14px;border:1px solid #315579;border-radius:14px;background:#173554;color:#eaf2ff}.pathway-step button:disabled{opacity:.45}.pathway-step button.current{border-color:#69baff;box-shadow:0 0 20px #398bfa33}.pathway-step b,.pathway-step small{display:block}.pathway-step small,.feature-hint{color:#9db7d4;font-size:12px;margin-top:5px}.feature-panel{padding:18px;margin:16px 0;border:1px solid #294969;border-radius:18px;background:#102541}.feature-panel input,.feature-panel textarea,.feature-panel select{box-sizing:border-box;width:100%;margin:7px 0;padding:11px;border:1px solid #365577;border-radius:10px;background:#091b30;color:white;font:inherit}.feature-panel textarea{min-height:70px}.feature-panel button{padding:10px 14px;margin:4px;border:0;border-radius:9px;background:#398bfa;color:white;font-weight:900}.feature-row{padding:10px 0;border-bottom:1px solid #294666}.feature-alert{padding:12px;background:#382d28;border:1px solid #85643e;border-radius:12px;color:#ffe0a6}.feature-chat{padding:10px;margin:7px 0;background:#183452;border:1px solid #315579;border-radius:12px}.feature-chat.mine{margin-left:12%;border-color:#398bfa}.ai-fab{position:fixed;right:16px;bottom:95px;z-index:90;width:55px;height:55px;border:0;border-radius:50%;background:#398bfa;color:white;font-size:22px}.ai-window{display:none;position:fixed;right:16px;bottom:160px;z-index:90;width:min(350px,calc(100vw - 32px));padding:15px;background:#102541;border:1px solid #4779a8;border-radius:16px;box-shadow:0 15px 40px #0008}.ai-window.open{display:block}.ai-window input{width:100%;box-sizing:border-box;padding:10px;margin:8px 0;background:#091b30;color:white;border:1px solid #365577;border-radius:9px}";
document.head.appendChild(css);
const toast=m=>typeof showToast==="function"&&showToast(m);
isThemeUnlocked=function(i){return i>=0&&themes.slice(0,i).every(t=>data.lessons.includes(t.id));};
renderThemes=function(){const grid=$("themes-grid");if(!grid)return;grid.innerHTML="";const wrap=document.createElement("div");wrap.className="pathway";wrap.innerHTML="<span class='eyebrow'>PARCOURS ANIMÉ</span><h2>Progresse étape par étape 🧭</h2><p class='feature-hint'>15/20 minimum à chaque évaluation pour débloquer la suite.</p>";themes.forEach((t,i)=>{const ok=isThemeUnlocked(i),done=data.lessons.includes(t.id),step=document.createElement("div");step.className="pathway-step";const num=document.createElement("strong");num.textContent=done?"✓":ok?String(i+1):"🔒";const b=document.createElement("button");b.disabled=!ok;b.className=ok&&!done?"current":"";b.innerHTML="<b>"+t.emoji+" "+t.title+"</b><small>"+(done?"Évaluation validée":ok?"Étape accessible":"Termine l'étape précédente")+"</small>";b.onclick=()=>ok?openTheme(t.id):toast("Termine d'abord l'univers précédent.");step.append(num,b);wrap.append(step);});grid.append(wrap);};
finishLesson=function(){const score=Math.round(correctAnswers/currentTheme.words.length*20),passed=score>=15;earnedXP=passed?10+correctAnswers*2:correctAnswers*2;if(passed&&!data.lessons.includes(currentTheme.id))data.lessons.push(currentTheme.id);if(passed)data.gems+=correctAnswers;addXP(earnedXP);let badge=null;if(passed&&data.lessons.length>=1&&unlockBadge("first"))badge=BADGES.find(b=>b.id==="first");if(passed&&data.learned.length>=5&&unlockBadge("words5"))badge=BADGES.find(b=>b.id==="words5");if(passed&&correctAnswers===5&&unlockBadge("perfect"))badge=BADGES.find(b=>b.id==="perfect");if(passed&&data.lessons.length>=3&&unlockBadge("three"))badge=BADGES.find(b=>b.id==="three");saveData();$("result-xp").textContent="+"+earnedXP;$("result-correct").textContent=score+"/20";$("result-title").textContent=passed?"Étape validée ! 🎉":"Encore un effort !";$("result-message").textContent=passed?"Bravo ! Tu as obtenu "+score+"/20. L'étape suivante est débloquée.":"Tu as obtenu "+score+"/20. Il faut au moins 15/20. Révise et recommence."; $("result-mascot").textContent=passed?"🐼🏆":"🐼📘";$("result-new-badge").classList.toggle("hidden",!badge);if(badge)$("result-new-badge").textContent=badge.icon+" Nouveau badge : "+badge.title;updateUI();renderBadges();renderThemes();showScreen("result-screen");if(passed)celebrate();};
const oldQuestion=showQuestion;showQuestion=function(){oldQuestion();const w=currentTheme&&currentTheme.words[questionIndex];if(w)setTimeout(()=>{if($("quiz-screen").classList.contains("active")&&!answered)speak(w[0]);},1100);};

/* Deuxième bloc du profil remplacé par une boîte à idées pour le créateur. */
const suggestionPanel=document.createElement("section");
suggestionPanel.className="feature-panel mg-suggestion-panel";
suggestionPanel.innerHTML=`
  <h3>💡 Proposer une amélioration</h3>
  <p class="feature-hint">Une idée pour améliorer MANDARIN GO ? Envoie-la directement au créateur. Tes suggestions apparaîtront dans son espace Messages.</p>
  <label for="mg-suggestion-category">Catégorie</label>
  <select id="mg-suggestion-category">
    <option value="Interface">Interface et design</option>
    <option value="Leçons">Leçons et apprentissage</option>
    <option value="Classes">Classes et espace professeur</option>
    <option value="Discussions">Discussions</option>
    <option value="Accessibilité">Accessibilité</option>
    <option value="Autre">Autre idée</option>
  </select>
  <label for="mg-suggestion-message">Ta proposition</label>
  <textarea id="mg-suggestion-message" maxlength="1200" rows="4" placeholder="Décris la modification que tu aimerais voir…"></textarea>
  <div class="mg-suggestion-footer"><span id="mg-suggestion-count">0 / 1200</span><button id="mg-suggestion-send" type="button">Envoyer au créateur ✉️</button></div>
  <p class="feature-hint">N'ajoute aucune information personnelle, mot de passe ou coordonnée privée.</p>
`;
$("profile-screen").insertBefore(suggestionPanel,$("profile-screen").querySelector(".profile-stats"));
const suggestionStyle=document.createElement("style");
suggestionStyle.textContent=`
  .mg-suggestion-panel label{display:block;margin:12px 0 6px;color:#c8def7;font-weight:800;font-size:13px}
  .mg-suggestion-panel select,.mg-suggestion-panel textarea{width:100%;box-sizing:border-box;padding:12px;border:1px solid #365779;border-radius:12px;background:#091b30;color:#edf5ff;font:inherit}
  .mg-suggestion-panel textarea{resize:vertical;min-height:100px}
  .mg-suggestion-footer{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:10px;flex-wrap:wrap}
  .mg-suggestion-footer span{color:#91a9c9;font-size:12px}
  .mg-suggestion-footer button{padding:11px 16px;border:0;border-radius:12px;background:#398bfa;color:white;font-weight:900;cursor:pointer}
  .mg-suggestion-footer button:disabled{opacity:.6;cursor:wait}
  .mg-idea-card{padding:14px;margin:10px 0;border:1px solid #315579;border-radius:14px;background:#102541}
  .mg-idea-top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;color:#a8c3e1;font-size:11px}
  .mg-idea-card p{margin:10px 0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5}
  .mg-idea-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .mg-idea-actions select{padding:8px;border:1px solid #365779;border-radius:9px;background:#091b30;color:#edf5ff}
  @media(max-width:520px){.mg-suggestion-footer{align-items:stretch}.mg-suggestion-footer button{width:100%}}
`;
document.head.appendChild(suggestionStyle);
const suggestionInput=$("mg-suggestion-message");
suggestionInput.addEventListener("input",()=>{$("mg-suggestion-count").textContent=suggestionInput.value.length+" / 1200";});
$("mg-suggestion-send").addEventListener("click",async()=>{
  const message=suggestionInput.value.trim();
  if(message.length<5)return toast("Décris ton idée en au moins 5 caractères.");
  if(!currentUser)return toast("Connecte-toi pour envoyer une suggestion.");
  const button=$("mg-suggestion-send");
  button.disabled=true;
  try{
    const result=await db.from("platform_suggestions").insert({
      user_id:currentUser.id,
      category:$("mg-suggestion-category").value,
      message:message
    });
    if(result.error)throw result.error;
    suggestionInput.value="";
    $("mg-suggestion-count").textContent="0 / 1200";
    toast("Merci ! Ta proposition a été envoyée au créateur.");
  }catch(error){
    console.error("Envoi de suggestion :",error);
    toast("Suggestion non envoyée : "+(error.message||"réessaie plus tard."));
  }finally{
    button.disabled=false;
  }
});

/* Boîte de réception des suggestions dans l'espace Créateur. */
async function loadPlatformSuggestions(){
  const list=$("mg-platform-suggestions-list");
  if(!list||currentRole!=="creator")return;
  list.textContent="Chargement des suggestions…";
  const result=await db.from("platform_suggestions")
    .select("id,user_id,sender_name,sender_role,category,message,status,created_at")
    .order("created_at",{ascending:false})
    .limit(100);
  if(result.error){
    list.textContent="Impossible de charger les suggestions : "+result.error.message;
    return;
  }
  list.replaceChildren();
  const suggestions=result.data||[];
  const counter=$("mg-platform-suggestions-count");
  if(counter)counter.textContent=suggestions.filter(item=>item.status==="new").length+" nouvelle(s)";
  if(!suggestions.length){
    const empty=document.createElement("p");
    empty.className="feature-hint";
    empty.textContent="Aucune proposition pour le moment. Les idées envoyées depuis les profils apparaîtront ici.";
    list.append(empty);
    return;
  }
  suggestions.forEach(item=>{
    const card=document.createElement("article");
    card.className="mg-idea-card";
    const top=document.createElement("div");
    top.className="mg-idea-top";
    const author=document.createElement("strong");
    const roleLabel=item.sender_role==="teacher"?"Professeur":item.sender_role==="student"?"Élève":"Utilisateur";
    author.textContent=(item.sender_name||"Utilisateur")+" · "+roleLabel;
    const date=document.createElement("time");
    date.dateTime=item.created_at;
    date.textContent=new Date(item.created_at).toLocaleString("fr-FR");
    top.append(author,date);
    const category=document.createElement("div");
    category.className="feature-hint";
    category.textContent="Catégorie : "+item.category;
    const message=document.createElement("p");
    message.textContent=item.message;
    const actions=document.createElement("div");
    actions.className="mg-idea-actions";
    const status=document.createElement("select");
    status.setAttribute("aria-label","État de la suggestion");
    [["new","Nouvelle"],["read","Lue"],["planned","À étudier"],["done","Traitée"]].forEach(([value,label])=>{
      const option=document.createElement("option");
      option.value=value;option.textContent=label;status.append(option);
    });
    status.value=item.status;
    status.addEventListener("change",async()=>{
      const update=await db.from("platform_suggestions").update({status:status.value}).eq("id",item.id);
      if(update.error){toast("Impossible de modifier le statut.");return;}
      toast("Statut mis à jour.");
      await loadPlatformSuggestions();
    });
    actions.append(status);
    card.append(top,category,message,actions);
    list.append(card);
  });
}


/* Assistant de révision local, strictement limité aux thèmes débloqués. */
const fab=document.createElement("button");fab.className="ai-fab";fab.textContent="中";const win=document.createElement("div");win.className="ai-window";win.innerHTML="<b>🐼 Assistant de révision</b><p class='feature-hint'>Questions uniquement sur les mots déjà accessibles.</p><div id='mg-ai-answer'>Pose une question sur ton vocabulaire.</div><input id='mg-ai-question' maxlength='180' placeholder='Que signifie 你好 ?'><button id='mg-ai-ask'>Demander</button>";document.body.append(fab,win);fab.onclick=()=>win.classList.toggle("open");$("mg-ai-ask").onclick=()=>{const q=$("mg-ai-question").value.toLowerCase(),words=themes.filter((t,i)=>isThemeUnlocked(i)).flatMap(t=>t.words),w=words.find(x=>q.includes(x[0].toLowerCase())||q.includes(x[2].toLowerCase()));$("mg-ai-answer").textContent=!q?"Écris une question.":w?w[0]+" ("+w[1]+") signifie "+w[2]+". "+w[3]:"Ce thème n'est pas encore débloqué. Je ne réponds pas sur les étapes futures.";};

/* Espace classe : messages, appréciations et rappels individuels. */
const studentBox=document.createElement("section");studentBox.className="feature-panel";studentBox.id="mg-student-box";studentBox.innerHTML="<h3>📬 Mes retours de classe</h3><button id='mg-refresh'>Actualiser</button><div id='mg-student-feed'></div><p class='feature-hint'>Les discussions de classe sont disponibles dans l’onglet Discussions.</p>";$("home-screen").append(studentBox);
async function loadStudent(){
  if(!currentUser||currentRole!=="student"){studentBox.hidden=true;return;}
  studentBox.hidden=false;
  const [feedback,notifications]=await Promise.all([
    db.from("teacher_feedback").select("kind,content,created_at").eq("student_id",currentUser.id).order("created_at",{ascending:false}),
    db.from("user_notifications").select("id,title,body,read_at").eq("user_id",currentUser.id).order("created_at",{ascending:false})
  ]);
  const feed=$("mg-student-feed");
  feed.innerHTML="";
  if(notifications.error||feedback.error){
    const error=document.createElement("p");
    error.textContent="Impossible de charger les retours pour le moment.";
    feed.append(error);
    return;
  }
  (notifications.data||[]).forEach(item=>{
    const row=document.createElement("div");
    row.className="feature-row";
    const content=document.createElement("span");
    content.textContent=item.title+" — "+item.body;
    row.append(content);
    if(!item.read_at){
      const read=document.createElement("button");
      read.textContent="Lu";
      read.addEventListener("click",async()=>{
        const result=await db.from("user_notifications").update({read_at:new Date().toISOString()}).eq("id",item.id);
        if(result.error)return toast("Impossible de marquer comme lu.");
        loadStudent();
      });
      row.append(read);
    }
    feed.append(row);
  });
  (feedback.data||[]).forEach(item=>{
    const row=document.createElement("div");
    row.className="feature-row";
    row.textContent=(item.kind==="sanction"?"Rappel de travail : ":"Appréciation : ")+item.content;
    feed.append(row);
  });
  if(!feed.children.length){
    const empty=document.createElement("p");
    empty.className="feature-hint";
    empty.textContent="Aucun nouveau retour pour le moment.";
    feed.append(empty);
  }
}
$("mg-refresh").onclick=loadStudent;
const oldEnter=enterApplication;enterApplication=async u=>{await oldEnter(u);if(currentRole==="student")loadStudent();else studentBox.hidden=true;};const oldHome=showHome;showHome=function(){oldHome();if(currentRole==="student"&&currentUser)loadStudent();};

/* Outils enseignant : suivi, notes privées, rappels et messages de classe. */
const oldTeacher=showTeacherDashboard;showTeacherDashboard=function(){oldTeacher();loadTeacherTools();};
async function loadTeacherTools(){if(currentRole!=="teacher")return;let p=$("mg-teacher-tools");if(!p){p=document.createElement("section");p.id="mg-teacher-tools";p.className="feature-panel";$("teacher-screen").append(p);}p.innerHTML="<h3>Suivi de mes élèves</h3><div id='mg-teacher-list'>Chargement...</div>";const r=await db.from("classes").select("id,name").eq("teacher_id",currentUser.id);const list=$("mg-teacher-list");list.innerHTML="";for(const c of r.data||[]){const h=document.createElement("h4");h.textContent=c.name;list.append(h);const m=await db.from("class_members").select("student_id").eq("class_id",c.id);for(const s of m.data||[]){const prof=await db.from("profiles").select("display_name").eq("id",s.student_id).maybeSingle();const pr=await db.from("student_progress").select("data").eq("student_id",s.student_id).maybeSingle();const pct=Math.round(((pr.data?.data?.lessons||[]).length/themes.length)*100);const row=document.createElement("div");row.className="feature-row";const name=document.createElement("b");name.textContent=(prof.data?.display_name||"Élève")+" · "+pct+"% du parcours";const kind=document.createElement("select");kind.innerHTML="<option value='note'>Appréciation</option><option value='sanction'>Exercice non rendu / rappel</option>";const msg=document.createElement("textarea");msg.maxLength=500;msg.placeholder="Écrire un retour...";const send=document.createElement("button");send.textContent="Envoyer";send.onclick=async()=>{if(!msg.value.trim())return;const x=await db.from("teacher_feedback").insert({class_id:c.id,teacher_id:currentUser.id,student_id:s.student_id,kind:kind.value,content:msg.value.trim()});if(x.error)return toast(x.error.message);await db.from("user_notifications").insert({user_id:s.student_id,title:"Nouveau retour du professeur",body:msg.value.trim()});msg.value="";toast("Retour envoyé.");};row.append(name,kind,msg,send);list.append(row);}const input=document.createElement("input");input.placeholder="Message à toute la classe";const sendAll=document.createElement("button");sendAll.textContent="Envoyer à la classe";sendAll.onclick=async()=>{if(!input.value.trim())return;const x=await db.from("class_messages").insert({class_id:c.id,sender_id:currentUser.id,body:input.value.trim()});if(x.error)return toast(x.error.message);for(const s of m.data||[])await db.from("user_notifications").insert({user_id:s.student_id,title:"Message du professeur",body:input.value.trim()});input.value="";toast("Message envoyé.");};list.append(input,sendAll);}}

/* Détails créateur et recommandation MFA, sans prétendre activer MFA automatiquement. */
const oldCreator=showCreatorDashboard;showCreatorDashboard=function(){oldCreator();if(currentRole!=="creator")return;let p=$("mg-creator-security");if(!p){p=document.createElement("div");p.id="mg-creator-security";p.className="feature-panel";$("creator-screen").append(p);}p.innerHTML="<h3>🔐 Session créateur</h3><p>Compte : "+(currentUser.email||"—")+"</p><p class='feature-hint'>Dernière connexion : "+(currentUser.last_sign_in_at?new Date(currentUser.last_sign_in_at).toLocaleString("fr-FR"):"indisponible")+"</p><div class='feature-alert'>Active la MFA dans Supabase pour ajouter un second facteur. Le rôle Créateur est protégé en base ; cette page ne remplace pas la MFA.</div>";};

const oldCreatorWithPanel=showCreatorDashboard;
showCreatorDashboard=function(){
  oldCreatorWithPanel();
  if(currentRole!=="creator")return;
  let panel=$("mg-broadcast");
  if(!panel){panel=document.createElement("section");panel.id="mg-broadcast";panel.className="feature-panel";panel.innerHTML="<h3>📣 Annonce de mise à jour</h3><input id='mg-broadcast-title' maxlength='120' placeholder='Titre de la nouveauté'><textarea id='mg-broadcast-body' maxlength='500' placeholder='Explique le changement aux utilisateurs concernés'></textarea><button id='mg-broadcast-send'>Notifier tous les comptes</button>";$("creator-screen").append(panel);
    $("mg-broadcast-send").onclick=async function(){
      const title=$("mg-broadcast-title").value.trim(),body=$("mg-broadcast-body").value.trim();
      if(!title||!body)return toast("Complète le titre et le message.");
      const users=await db.from("profiles").select("id");
      if(users.error)return toast(users.error.message);
      const rows=(users.data||[]).filter(function(x){return x.id!==currentUser.id;}).map(function(x){return {user_id:x.id,title:title,body:body};});
      if(rows.length){const sent=await db.from("user_notifications").insert(rows);if(sent.error)return toast(sent.error.message);}
      $("mg-broadcast-title").value="";$("mg-broadcast-body").value="";
      toast("Annonce envoyée à "+rows.length+" comptes.");
    };
  }
};



/* Espace Messages du créateur : réception des idées envoyées depuis les profils. */
const previousCreatorSuggestions=showCreatorDashboard;
showCreatorDashboard=function(){
  previousCreatorSuggestions();
  if(currentRole!=="creator")return;
  let inbox=$("mg-platform-suggestions");
  if(!inbox){
    inbox=document.createElement("section");
    inbox.id="mg-platform-suggestions";
    inbox.className="feature-panel";
    inbox.innerHTML="<div class='mg-idea-top'><h3>💬 Messages · Suggestions des utilisateurs</h3><span id='mg-platform-suggestions-count'>0 nouvelle(s)</span></div><p class='feature-hint'>Les propositions envoyées depuis la deuxième zone du profil arrivent ici.</p><button id='mg-platform-suggestions-refresh' type='button'>Actualiser les messages</button><div id='mg-platform-suggestions-list' aria-live='polite'></div>";
    $("creator-screen").append(inbox);
    $("mg-platform-suggestions-refresh").addEventListener("click",loadPlatformSuggestions);
  }
  loadPlatformSuggestions();
};

/* Discussions de classe : deux salons créés automatiquement par Supabase à l'inscription. */
const discussionStyle=document.createElement("style");
discussionStyle.textContent=`
  .mg-discussion-intro{padding:16px 18px;margin:12px 0 18px;border:1px solid #315579;border-radius:16px;background:linear-gradient(120deg,#153858,#102541);color:#c8def7;font-size:13px;line-height:1.55}
  .mg-class-card{padding:16px;margin:12px 0;border:1px solid #294969;border-radius:18px;background:#102541}
  .mg-class-card h3{font-size:17px;margin-bottom:12px}
  .mg-room-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .mg-room-button{display:flex;align-items:center;gap:12px;min-height:76px;padding:13px;text-align:left;border:1px solid #365779;border-radius:14px;background:#173554;color:#edf5ff;font:inherit;cursor:pointer}
  .mg-room-button:hover{border-color:#75bfff;background:#1b4165}
  .mg-room-icon{font-size:25px;flex:0 0 auto}
  .mg-room-button strong,.mg-room-button small{display:block}
  .mg-room-button small{margin-top:4px;color:#a8c3e1;font-size:11px}
  .mg-discussion-chat{padding:14px;border:1px solid #315579;border-radius:18px;background:#0d2039}
  .mg-chat-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}
  .mg-chat-head h2{font-size:18px;flex:1}
  .mg-chat-messages{display:flex;flex-direction:column;gap:9px;min-height:180px;max-height:min(56vh,520px);overflow-y:auto;padding:12px;border:1px solid #294969;border-radius:14px;background:#08182b;scroll-behavior:smooth}
  .mg-chat-empty{margin:auto;color:#91a9c9;text-align:center;font-size:13px}
  .mg-chat-message{align-self:flex-start;max-width:min(86%,620px);padding:10px 12px;border:1px solid #315579;border-radius:13px 13px 13px 4px;background:#173554;overflow-wrap:anywhere}
  .mg-chat-message.mine{align-self:flex-end;background:#173d66;border-color:#398bfa;border-radius:13px 13px 4px 13px}
  .mg-chat-meta{display:flex;gap:8px;align-items:center;margin-bottom:4px;color:#9fc8f0;font-size:10px;font-weight:900}
  .mg-chat-body{font-size:13px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
  .mg-chat-form{display:flex;gap:8px;margin-top:10px;align-items:flex-end}
  .mg-chat-form textarea{flex:1;min-width:0;min-height:48px;max-height:120px;resize:vertical;padding:12px;border:1px solid #365779;border-radius:12px;background:#091b30;color:#edf5ff;font:inherit}
  .mg-chat-form button{min-height:48px;padding:10px 15px;border:0;border-radius:12px;background:#398bfa;color:white;font-weight:900}
  .mg-chat-note{margin-top:9px;color:#91a9c9;font-size:11px;line-height:1.5}
  .mg-discussion-empty{padding:24px;text-align:center;color:#a8c3e1;border:1px dashed #365779;border-radius:16px}
  @media(max-width:600px){.mg-room-list{grid-template-columns:1fr}.mg-discussion-chat{padding:9px}.mg-chat-messages{max-height:52vh;padding:8px}.mg-chat-form{flex-direction:column;align-items:stretch}.mg-chat-form textarea{width:100%}.mg-chat-form button{width:100%}.mg-chat-message{max-width:94%}}
`;
document.head.appendChild(discussionStyle);

const appMain=document.querySelector("#application main");
const discussionScreen=document.createElement("section");
discussionScreen.id="discussion-screen";
discussionScreen.className="screen";
discussionScreen.innerHTML=`
  <div class="page-heading">
    <span class="eyebrow">TON ESPACE DE CLASSE</span>
    <h1>Discussions 💬</h1>
    <p class="subtitle">Retrouve les élèves de ta classe et échange avec ton professeur.</p>
  </div>
  <div class="mg-discussion-intro">Respecte les autres et ne partage jamais ton adresse, ton numéro, ton mot de passe ou d'autres informations personnelles. Les messages sont visibles par les membres autorisés du salon.</div>
  <div id="mg-discussion-list">
    <div class="mg-discussion-empty">Chargement de tes espaces de discussion…</div>
  </div>
  <div id="mg-discussion-chat" class="mg-discussion-chat" hidden>
    <div class="mg-chat-head">
      <button id="mg-discussion-back" class="secondary-btn">← Classes</button>
      <h2 id="mg-discussion-title">Discussion</h2>
      <button id="mg-discussion-refresh" class="secondary-btn">Actualiser</button>
    </div>
    <div id="mg-discussion-messages" class="mg-chat-messages" aria-live="polite"></div>
    <form id="mg-discussion-form" class="mg-chat-form">
      <textarea id="mg-discussion-input" maxlength="1000" rows="2" placeholder="Écris ton message…" aria-label="Ton message"></textarea>
      <button id="mg-discussion-send" type="submit">Envoyer</button>
    </form>
    <p class="mg-chat-note">1000 caractères maximum. Reste respectueux : les messages sont enregistrés dans l'espace de classe.</p>
  </div>
`;
if(!appMain) throw new Error("Zone principale de l'application introuvable.");
appMain.appendChild(discussionScreen);

let activeDiscussionRoom=null;
let activeDiscussionChannel=null;
let discussionLoading=false;

const discussionNav=document.createElement("button");
discussionNav.type="button";
discussionNav.id="mg-discussion-nav";
discussionNav.className="nav-item";
discussionNav.dataset.screen="discussion-screen";
discussionNav.innerHTML="<span>💬</span><small>Discussions</small>";
discussionNav.addEventListener("click",async()=>{
  showScreen("discussion-screen");
  await loadDiscussionClasses();
});
const bottomNav=document.querySelector(".bottom-nav");
if(bottomNav) bottomNav.appendChild(discussionNav);

function discussionLabel(room){
  if(room.room_type==="students")return "Discussion entre élèves";
  return currentRole==="teacher"?"Discussion avec les élèves":"Discussion avec le professeur";
}

async function clearDiscussionChannel(){
  if(activeDiscussionChannel){
    const channel=activeDiscussionChannel;
    activeDiscussionChannel=null;
    try{await db.removeChannel(channel);}catch(error){console.warn("Fermeture du salon :",error);}
  }
}

function showDiscussionNotice(message){
  const list=$("mg-discussion-list");
  list.innerHTML="";
  const notice=document.createElement("div");
  notice.className="mg-discussion-empty";
  notice.textContent=message;
  list.append(notice);
}

async function loadDiscussionClasses(){
  if(!currentUser||(currentRole!=="student"&&currentRole!=="teacher"))return;
  if(discussionLoading)return;
  discussionLoading=true;
  const list=$("mg-discussion-list");
  if(list)list.innerHTML="<div class='mg-discussion-empty'>Chargement de tes classes…</div>";
  try{
    let classes=[];
    if(currentRole==="student"){
      const membership=await db.from("class_members").select("class_id").eq("student_id",currentUser.id);
      if(membership.error)throw membership.error;
      const ids=[...new Set((membership.data||[]).map(row=>row.class_id))];
      if(!ids.length){
        showDiscussionNotice("Tu n'as pas encore rejoint de classe. Utilise le code transmis par ton professeur lors de la création de ton compte pour accéder aux discussions.");
        return;
      }
      const result=await db.from("classes").select("id,name").in("id",ids).order("name");
      if(result.error)throw result.error;
      classes=result.data||[];
    }else{
      const result=await db.from("classes").select("id,name").eq("teacher_id",currentUser.id).order("created_at",{ascending:false});
      if(result.error)throw result.error;
      classes=result.data||[];
      if(!classes.length){
        showDiscussionNotice("Tu n'as pas encore créé de classe. Crée une classe pour ouvrir automatiquement ses espaces de discussion dès l'inscription du premier élève.");
        return;
      }
    }

    const classIds=classes.map(item=>item.id);
    const roomResult=await db.from("class_discussion_rooms")
      .select("id,class_id,room_type,title,created_at")
      .in("class_id",classIds)
      .order("created_at",{ascending:true});
    if(roomResult.error)throw roomResult.error;

    list.innerHTML="";
    for(const classroom of classes){
      const rooms=(roomResult.data||[]).filter(room=>room.class_id===classroom.id);
      const card=document.createElement("article");
      card.className="mg-class-card";
      const title=document.createElement("h3");
      title.textContent="🎓 "+classroom.name;
      const roomList=document.createElement("div");
      roomList.className="mg-room-list";
      card.append(title,roomList);

      rooms.forEach(room=>{
        const button=document.createElement("button");
        button.type="button";
        button.className="mg-room-button";
        const icon=document.createElement("span");
        icon.className="mg-room-icon";
        icon.textContent=room.room_type==="students"?"👥":"👩‍🏫";
        const copy=document.createElement("span");
        const strong=document.createElement("strong");
        strong.textContent=discussionLabel(room);
        const small=document.createElement("small");
        small.textContent="Ouvrir le salon";
        copy.append(strong,small);
        button.append(icon,copy);
        button.addEventListener("click",()=>openDiscussionRoom(room,classroom.name));
        roomList.append(button);
      });

      if(!rooms.length){
        const empty=document.createElement("p");
        empty.className="feature-hint";
        empty.textContent="Les espaces seront créés automatiquement dès qu'un élève rejoint cette classe.";
        card.append(empty);
      }
      list.append(card);
    }
    if(!list.children.length)showDiscussionNotice("Aucun espace de discussion n'est encore disponible.");
  }catch(error){
    console.error("Chargement des discussions :",error);
    showDiscussionNotice("Impossible de charger les discussions. Vérifie ta connexion puis actualise.");
    toast("Erreur de chargement des discussions.");
  }finally{
    discussionLoading=false;
  }
}

function renderDiscussionMessages(messages){
  const target=$("mg-discussion-messages");
  target.innerHTML="";
  if(!messages.length){
    const empty=document.createElement("p");
    empty.className="mg-chat-empty";
    empty.textContent="Aucun message pour le moment. Lance la conversation !";
    target.append(empty);
    return;
  }
  messages.forEach(message=>{
    const bubble=document.createElement("article");
    bubble.className="mg-chat-message"+(message.sender_id===currentUser.id?" mine":"");
    const meta=document.createElement("div");
    meta.className="mg-chat-meta";
    const name=document.createElement("span");
    name.textContent=message.sender_id===currentUser.id?"Moi":(message.sender_name||"Membre de la classe");
    const date=document.createElement("time");
    date.dateTime=message.created_at;
    date.textContent=new Date(message.created_at).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
    meta.append(name,date);
    const body=document.createElement("div");
    body.className="mg-chat-body";
    body.textContent=message.body;
    bubble.append(meta,body);
    target.append(bubble);
  });
  target.scrollTop=target.scrollHeight;
}

async function loadDiscussionMessages(roomId){
  if(!activeDiscussionRoom||activeDiscussionRoom.id!==roomId)return;
  const target=$("mg-discussion-messages");
  target.innerHTML="<p class='mg-chat-empty'>Chargement des messages…</p>";
  const result=await db.from("class_discussion_messages")
    .select("id,room_id,sender_id,sender_name,body,created_at")
    .eq("room_id",roomId)
    .order("created_at",{ascending:true})
    .limit(100);
  if(result.error){
    target.textContent="Impossible de charger les messages. Actualise le salon.";
    console.error("Messages :",result.error);
    return;
  }
  if(activeDiscussionRoom&&activeDiscussionRoom.id===roomId)renderDiscussionMessages(result.data||[]);
}

async function openDiscussionRoom(room,className){
  await clearDiscussionChannel();
  activeDiscussionRoom=room;
  $("mg-discussion-list").hidden=true;
  $("mg-discussion-chat").hidden=false;
  $("mg-discussion-title").textContent=className+" · "+discussionLabel(room);
  $("mg-discussion-input").value="";
  await loadDiscussionMessages(room.id);
  activeDiscussionChannel=db.channel("mg-discussion-"+room.id)
    .on("postgres_changes",{
      event:"INSERT",
      schema:"public",
      table:"class_discussion_messages",
      filter:"room_id=eq."+room.id
    },()=>{
      if(activeDiscussionRoom&&activeDiscussionRoom.id===room.id)loadDiscussionMessages(room.id);
    })
    .subscribe((status,error)=>{
      if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"){
        console.warn("Temps réel indisponible :",error);
      }
    });
}

$("mg-discussion-back").addEventListener("click",async()=>{
  await clearDiscussionChannel();
  activeDiscussionRoom=null;
  $("mg-discussion-chat").hidden=true;
  $("mg-discussion-list").hidden=false;
  await loadDiscussionClasses();
});
$("mg-discussion-refresh").addEventListener("click",()=>{
  if(activeDiscussionRoom)loadDiscussionMessages(activeDiscussionRoom.id);
});
$("mg-discussion-form").addEventListener("submit",async event=>{
  event.preventDefault();
  const body=$("mg-discussion-input").value.trim();
  if(!activeDiscussionRoom||!body)return;
  const send=$("mg-discussion-send");
  send.disabled=true;
  try{
    const result=await db.from("class_discussion_messages").insert({
      room_id:activeDiscussionRoom.id,
      sender_id:currentUser.id,
      body:body
    });
    if(result.error)throw result.error;
    $("mg-discussion-input").value="";
    await loadDiscussionMessages(activeDiscussionRoom.id);
  }catch(error){
    toast("Message non envoyé : "+(error.message||"réessaie."));
  }finally{
    send.disabled=false;
  }
});

const oldJoinClassForDiscussions=joinClass;
joinClass=async code=>{
  await oldJoinClassForDiscussions(code);
  if(currentRole==="student")await loadDiscussionClasses();
};

const oldEnterForDiscussions=enterApplication;
enterApplication=async user=>{
  await oldEnterForDiscussions(user);
  const allowed=currentRole==="student"||currentRole==="teacher";
  discussionNav.hidden=!allowed;
  if(allowed)await loadDiscussionClasses();
  else{
    discussionNav.hidden=true;
    await clearDiscussionChannel();
  }
};

const oldSignOutForDiscussions=signOut;
signOut=async()=>{
  await clearDiscussionChannel();
  activeDiscussionRoom=null;
  discussionNav.hidden=true;
  await oldSignOutForDiscussions();
};


})();