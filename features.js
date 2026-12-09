/* MANDARIN GO — fonctionnalités pédagogiques complémentaires */
(()=>{
const css=document.createElement("style");css.textContent=".pathway{max-width:740px;margin:15px auto;padding:20px;border:1px solid #315579;border-radius:20px;background:#102541}.pathway-step{display:grid;grid-template-columns:42px 1fr;gap:12px;margin:12px 0}.pathway-step button{text-align:left;padding:14px;border:1px solid #315579;border-radius:14px;background:#173554;color:#eaf2ff}.pathway-step button:disabled{opacity:.45}.pathway-step button.current{border-color:#69baff;box-shadow:0 0 20px #398bfa33}.pathway-step b,.pathway-step small{display:block}.pathway-step small,.feature-hint{color:#9db7d4;font-size:12px;margin-top:5px}.feature-panel{padding:18px;margin:16px 0;border:1px solid #294969;border-radius:18px;background:#102541}.feature-panel input,.feature-panel textarea,.feature-panel select{box-sizing:border-box;width:100%;margin:7px 0;padding:11px;border:1px solid #365577;border-radius:10px;background:#091b30;color:white;font:inherit}.feature-panel textarea{min-height:70px}.feature-panel button{padding:10px 14px;margin:4px;border:0;border-radius:9px;background:#398bfa;color:white;font-weight:900}.feature-row{padding:10px 0;border-bottom:1px solid #294666}.feature-alert{padding:12px;background:#382d28;border:1px solid #85643e;border-radius:12px;color:#ffe0a6}.feature-chat{padding:10px;margin:7px 0;background:#183452;border:1px solid #315579;border-radius:12px}.feature-chat.mine{margin-left:12%;border-color:#398bfa}.ai-fab{position:fixed;right:16px;bottom:95px;z-index:90;width:55px;height:55px;border:0;border-radius:50%;background:#398bfa;color:white;font-size:22px}.ai-window{display:none;position:fixed;right:16px;bottom:160px;z-index:90;width:min(350px,calc(100vw - 32px));padding:15px;background:#102541;border:1px solid #4779a8;border-radius:16px;box-shadow:0 15px 40px #0008}.ai-window.open{display:block}.ai-window input{width:100%;box-sizing:border-box;padding:10px;margin:8px 0;background:#091b30;color:white;border:1px solid #365577;border-radius:9px}";
document.head.appendChild(css);
const toast=m=>typeof showToast==="function"&&showToast(m);
isThemeUnlocked=function(i){return i>=0&&themes.slice(0,i).every(t=>data.lessons.includes(t.id));};
renderThemes=function(){const grid=$("themes-grid");if(!grid)return;grid.innerHTML="";const wrap=document.createElement("div");wrap.className="pathway";wrap.innerHTML="<span class='eyebrow'>PARCOURS ANIMÉ</span><h2>Progresse étape par étape 🧭</h2><p class='feature-hint'>15/20 minimum à chaque évaluation pour débloquer la suite.</p>";themes.forEach((t,i)=>{const ok=isThemeUnlocked(i),done=data.lessons.includes(t.id),step=document.createElement("div");step.className="pathway-step";const num=document.createElement("strong");num.textContent=done?"✓":ok?String(i+1):"🔒";const b=document.createElement("button");b.disabled=!ok;b.className=ok&&!done?"current":"";b.innerHTML="<b>"+escapeHTML(t.emoji)+" "+escapeHTML(t.title)+"</b><small>"+escapeHTML(done?"Évaluation validée":ok?"Étape accessible":"Termine l'étape précédente")+"</small>";b.onclick=()=>ok?openTheme(t.id):toast("Termine d'abord l'univers précédent.");step.append(num,b);wrap.append(step);});grid.append(wrap);};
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
const oldCreator=showCreatorDashboard;showCreatorDashboard=function(){
  oldCreator();
  if(currentRole!=="creator")return;
  let p=$("mg-creator-security");
  if(!p){
    p=document.createElement("div");
    p.id="mg-creator-security";
    p.className="feature-panel";
    $("creator-screen").append(p);
  }
  p.replaceChildren();
  const heading=document.createElement("h3");
  heading.textContent="🔐 Session créateur";
  const account=document.createElement("p");
  account.textContent="Compte : "+(currentUser.email||"—");
  const last=document.createElement("p");
  last.className="feature-hint";
  last.textContent="Dernière connexion : "+(currentUser.last_sign_in_at?new Date(currentUser.last_sign_in_at).toLocaleString("fr-FR"):"indisponible");
  const note=document.createElement("div");
  note.className="feature-alert";
  note.textContent="Active la MFA dans Supabase pour ajouter un second facteur. Le rôle Créateur est protégé en base ; cette page ne remplace pas la MFA.";
  p.append(heading,account,last,note);
};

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
if(bottomNav){
  bottomNav.appendChild(discussionNav);
  // Apply layout directly to the shared navigation container so dynamically
  // inserted tabs cannot escape the same bar or inherit old flex sizing.
  const setImportant=(el,styles)=>{
    Object.entries(styles).forEach(([key,value])=>el.style.setProperty(key,value,"important"));
  };
  setImportant(bottomNav,{
    position:"fixed",left:"50%",right:"auto",bottom:"18px",
    transform:"translateX(-50%)",width:"min(920px, calc(100vw - 32px))",
    maxWidth:"920px",minWidth:"0",height:"76px",
    display:"grid",gridTemplateColumns:"repeat(4, minmax(0, 1fr))",
    gridAutoFlow:"row",alignItems:"stretch",justifyItems:"stretch",
    gap:"8px",padding:"8px 12px",boxSizing:"border-box",
    border:"1px solid rgba(109,215,255,.48)",borderRadius:"24px",
    background:"linear-gradient(110deg, rgba(8,27,49,.94), rgba(9,35,59,.90), rgba(8,27,49,.94))",
    backdropFilter:"blur(26px) saturate(170%)",overflow:"hidden",zIndex:"999"
  });
  const styleNavItems=()=>{
    bottomNav.querySelectorAll(".nav-item").forEach(item=>setImportant(item,{
      width:"100%",minWidth:"0",maxWidth:"none",height:"100%",
      minHeight:"0",margin:"0",padding:"7px 4px",boxSizing:"border-box",
      display:"flex",flexDirection:"column",alignItems:"center",
      justifyContent:"center",gap:"4px",whiteSpace:"nowrap",
      borderRadius:"16px",transform:"none"
    }));
  };
  styleNavItems();
  if(window.matchMedia("(max-width: 600px)").matches){
    setImportant(bottomNav,{width:"calc(100vw - 20px)",bottom:"10px",height:"68px",padding:"6px",gap:"4px",borderRadius:"20px"});
    styleNavItems();
  }
}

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
window.loadMandarinDiscussions=loadDiscussionClasses;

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



/* =========================================================
   MANDARIN GO — Prononciation, clavier chinois et récompenses
   ========================================================= */
(function(){
  let pronIndex=0,pronScore=0,recognition=null,manualMode=false;
  const css=document.createElement("style");
  css.textContent=""+
    "#mg-pronunciation-screen{max-width:760px;margin:0 auto}"+
    ".mg-pron-card{padding:24px;margin:18px 0;background:#102541;border:1px solid #315579;border-radius:22px;text-align:center}"+
    ".mg-pron-character{font-size:clamp(48px,12vw,76px);font-weight:900;margin:16px 0;color:#f2f7ff}"+
    ".mg-pron-pinyin{font-size:22px;color:#91c5ff;font-weight:800}"+
    ".mg-pron-status{min-height:48px;padding:12px;border-radius:12px;background:#0a1b30;color:#c7dbf4;line-height:1.5;margin:16px 0}"+
    ".mg-pron-actions{display:flex;justify-content:center;gap:10px;flex-wrap:wrap}"+
    ".mg-pron-actions button,.mg-keyboard-button{border:0;border-radius:12px;padding:12px 16px;font:800 14px Nunito,sans-serif;cursor:pointer}"+
    ".mg-pron-primary{background:#398bfa;color:white}.mg-pron-secondary{background:#1b3c5d;color:#dcecff;border:1px solid #3c6289!important}"+
    ".mg-pron-actions button:disabled{opacity:.55;cursor:wait}.mg-keyboard-button{display:block;margin:14px auto 0;background:#183858;color:#cfe5ff;border:1px solid #3d638a}"+
    "#mg-keyboard-help{position:fixed;inset:0;z-index:12000;background:#020916d9;display:none;align-items:center;justify-content:center;padding:18px}"+
    "#mg-keyboard-help.open{display:flex}.mg-keyboard-dialog{width:min(560px,100%);max-height:85vh;overflow:auto;background:#102541;border:1px solid #4779a8;border-radius:20px;padding:22px;color:#edf5ff;box-shadow:0 20px 70px #0009}"+
    ".mg-keyboard-dialog h2{margin-top:0}.mg-keyboard-dialog ol{padding-left:22px;line-height:1.65}.mg-keyboard-dialog li{margin:7px 0}"+
    ".mg-keyboard-dialog .mg-keyboard-close{margin-top:14px;width:100%;padding:12px;border:0;border-radius:11px;background:#398bfa;color:white;font-weight:900}"+
    "@media(max-width:520px){.mg-pron-card{padding:17px}.mg-pron-actions button{width:100%}}";
  document.head.appendChild(css);

  const pron=document.createElement("section");
  pron.id="mg-pronunciation-screen";
  pron.className="screen";
  pron.innerHTML=
    "<div class='lesson-top'><button class='icon-btn' id='mg-pron-exit' type='button' aria-label='Quitter'>✕</button>"+
    "<div class='lesson-progress'><div id='mg-pron-progress-fill'></div></div><span id='mg-pron-counter'>1/5</span></div>"+
    "<div class='lesson-content'><span class='eyebrow'>ENTRAÎNEMENT ORAL</span><h1>À toi de prononcer !</h1>"+
    "<p class='explanation'>Écoute le mot, puis prononce-le clairement en mandarin. Le navigateur essaiera de reconnaître ta voix.</p>"+
    "<div class='lesson-mascot-row'><span class='lesson-mascot'>🐼</span><span id='mg-pron-mascot-message'>Prends ton temps et articule bien.</span></div>"+
    "<div class='mg-pron-card'><div class='mg-pron-character' id='mg-pron-word'>你好</div><div class='mg-pron-pinyin' id='mg-pron-pinyin'>Nǐ hǎo</div>"+
    "<p id='mg-pron-meaning'></p><div class='mg-pron-actions'><button type='button' class='mg-pron-secondary' id='mg-pron-listen'>🔊 Écouter</button>"+
    "<button type='button' class='mg-pron-primary' id='mg-pron-record'>🎙️ Prononcer</button>"+
    "<button type='button' class='mg-pron-primary' id='mg-pron-manual' hidden>J'ai répété à voix haute</button></div>"+
    "<div class='mg-pron-status' id='mg-pron-status' aria-live='polite'>Appuie sur Prononcer et autorise le microphone si ton navigateur le demande.</div>"+
    "<div class='mg-pron-actions'><button type='button' class='mg-pron-secondary' id='mg-pron-next' disabled>Mot suivant →</button></div></div>"+
    "<p class='feature-hint' id='mg-pron-score'>Prononciations validées : 0/5 · Il en faut au moins 3.</p></div>"+
    "<button class='mg-keyboard-button' type='button' id='mg-pron-keyboard'>⌨️ Ajouter le clavier chinois</button>";
  const quiz=$("quiz-screen");
  quiz.parentNode.insertBefore(pron,quiz.nextSibling);

  const help=document.createElement("div");
  help.id="mg-keyboard-help";
  help.innerHTML="<div class='mg-keyboard-dialog' role='dialog' aria-modal='true' aria-labelledby='mg-keyboard-title'>"+
    "<h2 id='mg-keyboard-title'>⌨️ Ajouter le clavier chinois</h2>"+
    "<p>Pour écrire les caractères chinois, ajoute la méthode de saisie <strong>Chinois simplifié – Pinyin</strong> dans les paramètres de ton appareil. L'application ne peut pas modifier elle-même le clavier du système.</p>"+
    "<div id='mg-keyboard-instructions'></div><button type='button' class='mg-keyboard-close' id='mg-keyboard-close'>J'ai compris</button></div>";
  document.body.appendChild(help);

  function openKeyboardHelp(){
    const ua=navigator.userAgent||"";
    let html="";
    if(/Windows/i.test(ua)) html="<p><strong>Sur Windows 10 ou 11 :</strong></p><ol><li>Ouvre Paramètres.</li><li>Va dans Heure et langue, puis Langue et région (Windows 10 : Langue).</li><li>Choisis Ajouter une langue.</li><li>Recherche Chinois (simplifié, Chine) et installe-le.</li><li>Vérifie que la saisie de base est installée dans les options.</li><li>Utilise Windows + Espace pour changer de clavier.</li></ol>";
    else if(/Android/i.test(ua)) html="<p><strong>Sur Android avec Gboard :</strong></p><ol><li>Ouvre les paramètres de Gboard.</li><li>Choisis Langues, puis Ajouter un clavier.</li><li>Recherche Chinois (simplifié).</li><li>Choisis Pinyin et valide.</li><li>Utilise le globe ou la barre d'espace pour changer de langue.</li></ol>";
    else if(/iPhone|iPad|iPod/i.test(ua)) html="<p><strong>Sur iPhone ou iPad :</strong></p><ol><li>Ouvre Réglages, puis Général.</li><li>Va dans Clavier, puis Claviers.</li><li>Appuie sur Ajouter un clavier.</li><li>Choisis Chinois simplifié – Pinyin.</li><li>Utilise le bouton 🌐 pour changer de clavier.</li></ol>";
    else if(/Macintosh|Mac OS/i.test(ua)) html="<p><strong>Sur Mac :</strong></p><ol><li>Ouvre Réglages Système, puis Clavier.</li><li>Dans Saisie de texte, clique sur Modifier.</li><li>Ajoute Chinois simplifié – Pinyin.</li><li>Utilise le menu de saisie pour changer de clavier.</li></ol>";
    else if(/CrOS/i.test(ua)) html="<p><strong>Sur Chromebook :</strong></p><ol><li>Ouvre Paramètres, puis Langues et saisies.</li><li>Ouvre Méthodes de saisie et ajoute une méthode.</li><li>Choisis Chinois (Pinyin).</li><li>Utilise l'indicateur de langue pour changer.</li></ol>";
    else html="<p>Dans les paramètres de ton appareil, ouvre Langue et clavier ou Clavier, puis ajoute Chinois simplifié – Pinyin. Les intitulés varient selon le modèle.</p>";
    $("mg-keyboard-instructions").innerHTML=html;
    help.classList.add("open");
  }
  $("mg-pron-keyboard").addEventListener("click",openKeyboardHelp);
  $("mg-keyboard-close").addEventListener("click",()=>help.classList.remove("open"));
  help.addEventListener("click",e=>{if(e.target===help)help.classList.remove("open");});

  const lessonContent=document.querySelector("#lesson-screen .lesson-content");
  if(lessonContent){
    const keyboardButton=document.createElement("button");
    keyboardButton.type="button";
    keyboardButton.className="mg-keyboard-button";
    keyboardButton.textContent="⌨️ Ajouter le clavier chinois";
    keyboardButton.addEventListener("click",openKeyboardHelp);
    lessonContent.append(keyboardButton);
  }

  /* Les récompenses deviennent symboliques : l'évaluation décide du déblocage. */
  const previousAddXP=addXP;
  addXP=function(amount){
    const before=data.gems;
    previousAddXP(Math.min(3,Math.max(0,Math.round(Number(amount)||0))));
    if(data.gems>before+1){data.gems=before+1;saveData();updateUI();}
  };
  unlockBadge=function(id){
    if(data.badges.includes(id))return false;
    data.badges.push(id);
    const badge=BADGES.find(item=>item.id===id);
    if(badge)showToast("Badge obtenu : "+badge.title+" 🏅");
    return true;
  };

  function normalize(value){
    return String(value||"").normalize("NFKC").toLowerCase()
      .replace(/[\s，。！？、,.!?'"“”]/g,"")
      .normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  }
  function stopRecognition(){
    if(recognition){try{recognition.abort();}catch(e){}recognition=null;}
  }
  function drawPronunciation(){
    const w=currentTheme.words[pronIndex];
    $("mg-pron-word").textContent=w[0];
    $("mg-pron-pinyin").textContent=w[1];
    $("mg-pron-meaning").textContent=w[2];
    $("mg-pron-counter").textContent=(pronIndex+1)+"/"+currentTheme.words.length;
    $("mg-pron-progress-fill").style.width=((pronIndex+1)/currentTheme.words.length*100)+"%";
    $("mg-pron-score").textContent="Prononciations validées : "+pronScore+"/5 · Il en faut au moins 3.";
    $("mg-pron-status").textContent=manualMode
      ?"Mode manuel : écoute le modèle, répète à voix haute, puis valide ton entraînement."
      :"Écoute le mot, puis appuie sur Prononcer et dis-le clairement.";
    $("mg-pron-record").hidden=!(window.SpeechRecognition||window.webkitSpeechRecognition);
    $("mg-pron-manual").hidden=!manualMode;
    $("mg-pron-next").disabled=true;
    $("mg-pron-next").textContent=pronIndex===4?"Voir mon résultat":"Mot suivant →";
  }
  function markPronunciation(ok,heard){
    if(ok){
      pronScore++;
      $("mg-pron-status").textContent="Bien joué ! "+(heard||"Prononciation validée")+" ✓";
      $("mg-pron-mascot-message").textContent="Bonne articulation !";
    }else{
      $("mg-pron-status").textContent="Le mot n'a pas été reconnu. Écoute encore le modèle et essaie de respecter les tons.";
      $("mg-pron-mascot-message").textContent="Pas grave, les tons demandent de l'entraînement.";
    }
    $("mg-pron-score").textContent="Prononciations validées : "+pronScore+"/5 · Il en faut au moins 3.";
    $("mg-pron-next").disabled=false;
    $("mg-pron-record").disabled=false;
    $("mg-pron-manual").disabled=false;
  }
  function recordPronunciation(){
    const API=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!API){manualMode=true;$("mg-pron-status").textContent="La reconnaissance vocale n'est pas disponible. Écoute le modèle, répète à voix haute, puis valide ton entraînement."; $("mg-pron-manual").hidden=false;return;}
    stopRecognition();
    const rec=new API();recognition=rec;rec.lang="zh-CN";rec.interimResults=false;rec.maxAlternatives=4;
    $("mg-pron-record").disabled=true;
    $("mg-pron-status").textContent="J'écoute… Prononce le mot en chinois.";
    rec.onresult=event=>{
      const w=currentTheme.words[pronIndex];
      const alternatives=Array.from(event.results[0]||[]).map(item=>item.transcript||"");
      const han=normalize(w[0]),pinyin=normalize(w[1]);
      const match=alternatives.find(value=>{const heard=normalize(value);return heard===han||heard.includes(han)||heard===pinyin;});
      markPronunciation(Boolean(match),match||alternatives[0]||"");
    };
    rec.onerror=event=>{
      $("mg-pron-record").disabled=false;
      $("mg-pron-status").textContent=event.error==="not-allowed"
        ?"Le microphone est bloqué. Autorise-le dans ton navigateur, puis réessaie."
        :"Je n'ai pas bien entendu. Vérifie ton micro et réessaie.";
    };
    rec.onend=()=>{if(recognition===rec)recognition=null;$("mg-pron-record").disabled=false;};
    try{rec.start();}catch(e){$("mg-pron-record").disabled=false;$("mg-pron-status").textContent="Impossible de démarrer le microphone. Réessaie.";}
  }

  $("mg-pron-listen").addEventListener("click",()=>speak(currentTheme.words[pronIndex][0]));
  $("mg-pron-record").addEventListener("click",recordPronunciation);
  $("mg-pron-manual").addEventListener("click",()=>markPronunciation(true,"Entraînement manuel"));
  $("mg-pron-next").addEventListener("click",()=>{
    stopRecognition();pronIndex++;
    if(pronIndex<currentTheme.words.length){drawPronunciation();return;}
    completeLesson();
  });
  $("mg-pron-exit").addEventListener("click",()=>{stopRecognition();showHome();});

  function completeLesson(){
    const quizScore=Math.round(correctAnswers/currentTheme.words.length*20);
    const passed=quizScore>=15&&pronScore>=3;
    const first=passed&&!data.lessons.includes(currentTheme.id);
    earnedXP=passed?Math.min(3,Math.max(1,correctAnswers-1)):1;
    if(first)data.lessons.push(currentTheme.id);
    if(passed)registerLessonCompletion();
    addXP(earnedXP);
    let badge=null;
    if(passed&&data.lessons.length>=1&&unlockBadge("first"))badge=BADGES.find(b=>b.id==="first");
    if(passed&&data.learned.length>=5&&unlockBadge("words5"))badge=BADGES.find(b=>b.id==="words5");
    if(passed&&correctAnswers===5&&unlockBadge("perfect"))badge=BADGES.find(b=>b.id==="perfect");
    if(passed&&data.lessons.length>=3&&unlockBadge("three"))badge=BADGES.find(b=>b.id==="three");
    saveData();
    $("result-xp").textContent="+"+earnedXP;
    $("result-correct").textContent=quizScore+"/20 · Oral "+pronScore+"/5";
    $("result-title").textContent=passed?"Étape validée !":"Encore un entraînement !";
    $("result-message").textContent=passed
      ?"Tu as réussi l'évaluation écrite et l'entraînement oral. La prochaine étape est débloquée."
      :"Il faut au moins 15/20 au quiz et 3/5 en prononciation pour débloquer la suite. Révise et recommence.";
    $("result-mascot").textContent=passed?"🐼📘":"🐼🎧";
    $("result-new-badge").classList.toggle("hidden",!badge);
    if(badge)$("result-new-badge").textContent=badge.icon+" Badge obtenu : "+badge.title;
    updateUI();renderBadges();renderThemes();showScreen("result-screen");
    if(passed)celebrate();
  }
  finishLesson=function(){
    pronIndex=0;pronScore=0;
    manualMode=!(window.SpeechRecognition||window.webkitSpeechRecognition);
    drawPronunciation();
    showScreen("mg-pronunciation-screen");
  };
})();

})();


/* MANDARIN GO — entraînement écrit, série quotidienne et accès Accueil */
(function(){
  /* La flamme ne progresse qu'après la validation complète d'une leçon. */
  const previousShowScreenForStreak=showScreen;
  showScreen=function(id){
    previousShowScreenForStreak(id);
    if(id==="result-screen" && $("result-title")?.textContent.includes("Étape validée")){
      registerLessonCompletion();
      updateUI();
    }
  };

  /* Étape d'écriture en caractères chinois, entre le quiz et l'oral. */
  const writeScreen=document.createElement("section");
  writeScreen.id="mg-writing-screen";
  writeScreen.className="screen";
  writeScreen.innerHTML=
    "<div class='lesson-top'><button class='icon-btn' id='mg-write-exit' type='button' aria-label='Quitter'>✕</button>"+
    "<div class='lesson-progress'><div id='mg-write-progress'></div></div><span id='mg-write-counter'>1/5</span></div>"+
    "<div class='lesson-content'><span class='eyebrow'>ENTRAÎNEMENT À L'ÉCRIT</span><h1>Écris en chinois !</h1>"+
    "<p class='explanation'>Lis la traduction, puis saisis les caractères chinois avec ton clavier Pinyin.</p>"+
    "<div class='mg-write-card'><div class='mg-write-meaning' id='mg-write-meaning'></div>"+
    "<button class='sound-btn' id='mg-write-listen' type='button'>🔊 Écouter le mot</button>"+
    "<label for='mg-write-answer'>Ta réponse en caractères chinois</label>"+
    "<input id='mg-write-answer' lang='zh-CN' inputmode='text' autocomplete='off' autocapitalize='off' spellcheck='false' placeholder='Écris ici : 你好'/>"+
    "<p id='mg-write-feedback' aria-live='polite'></p>"+
    "<div class='mg-write-actions'><button class='secondary-btn' id='mg-write-keyboard' type='button'>⌨️ Clavier chinois</button>"+
    "<button class='primary-btn' id='mg-write-check' type='button'>Vérifier →</button></div></div>"+
    "<p class='feature-hint' id='mg-write-score'>Réponses correctes : 0/5 · Il en faut au moins 3.</p></div>";
  const pronScreen=$("mg-pronunciation-screen");
  if(pronScreen)pronScreen.parentNode.insertBefore(writeScreen,pronScreen);

  const writeStyle=document.createElement("style");
  writeStyle.textContent=
    "#mg-writing-screen{max-width:760px;margin:0 auto}"+
    ".mg-write-card{padding:24px;margin:18px 0;background:#102541;border:1px solid #315579;border-radius:22px}"+
    ".mg-write-meaning{font-size:clamp(24px,6vw,34px);font-weight:900;text-align:center;margin:14px 0 20px}"+
    ".mg-write-card label{display:block;margin:20px 0 8px;font-weight:800}"+
    "#mg-write-answer{width:100%;box-sizing:border-box;padding:16px;border:2px solid #4779a8;border-radius:13px;background:#081a2e;color:#fff;font-size:26px;text-align:center;font-family:'Segoe UI',sans-serif}"+
    "#mg-write-feedback{min-height:26px;text-align:center;font-weight:800}"+
    ".mg-write-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px}"+
    ".mg-write-actions button{flex:1;min-width:140px}"+
    "@media(max-width:520px){.mg-write-card{padding:16px}.mg-write-actions button{width:100%}}";
  document.head.appendChild(writeStyle);

  let writeIndex=0,writeScore=0;
  const previousFinishLesson=finishLesson;
  function showWritingWord(){
    const word=currentTheme.words[writeIndex];
    $("mg-write-meaning").textContent=word[2];
    $("mg-write-counter").textContent=(writeIndex+1)+"/"+currentTheme.words.length;
    $("mg-write-progress").style.width=((writeIndex+1)/currentTheme.words.length*100)+"%";
    $("mg-write-answer").value="";
    $("mg-write-feedback").textContent="Écris le mot en caractères chinois.";
    $("mg-write-feedback").style.color="#c7dbf4";
    $("mg-write-score").textContent="Réponses correctes : "+writeScore+"/"+currentTheme.words.length+" · Il en faut au moins 3.";
    $("mg-write-answer").focus();
  }
  function submitWriting(){
    if(!currentTheme||writeIndex>=currentTheme.words.length)return;
    const expected=currentTheme.words[writeIndex][0].replace(/\s/g,"");
    const typed=$("mg-write-answer").value.trim().replace(/\s/g,"");
    if(!typed){$("mg-write-feedback").textContent="Écris d'abord ta réponse.";return;}
    if(typed===expected){
      writeScore++;
      $("mg-write-feedback").textContent="Exact ! "+expected+" ✓";
      $("mg-write-feedback").style.color="#70e0ae";
      $("mg-write-score").textContent="Réponses correctes : "+writeScore+"/"+currentTheme.words.length+" · Il en faut au moins 3.";
      $("mg-write-check").disabled=true;
      setTimeout(()=>{
        writeIndex++;
        if(writeIndex<currentTheme.words.length){$("mg-write-check").disabled=false;showWritingWord();return;}
        if(writeScore>=3){
          $("mg-write-feedback").textContent="Étape écrite réussie ! Passons à la prononciation.";
          previousFinishLesson();
        }else{
          $("mg-write-meaning").textContent="Entraînement à recommencer";
          $("mg-write-feedback").textContent="Tu as "+writeScore+"/5. Il faut au moins 3 bonnes réponses. Réessaie !";
          $("mg-write-answer").value="";
          $("mg-write-check").disabled=false;
          $("mg-write-check").textContent="Recommencer";
          $("mg-write-check").onclick=()=>{
            writeIndex=0;writeScore=0;$("mg-write-check").textContent="Vérifier →";
            $("mg-write-check").onclick=submitWriting;showWritingWord();
          };
        }
      },650);
    }else{
      $("mg-write-feedback").textContent="Pas encore. Vérifie les caractères et réessaie.";
      $("mg-write-feedback").style.color="#ffb0b0";
    }
  }
  $("mg-write-check").addEventListener("click",submitWriting);
  $("mg-write-answer").addEventListener("keydown",event=>{if(event.key==="Enter")submitWriting();});
  $("mg-write-listen").addEventListener("click",()=>speak(currentTheme.words[writeIndex][0]));
  $("mg-write-keyboard").addEventListener("click",()=>{$("mg-keyboard-help")?.classList.add("open");});
  $("mg-write-exit").addEventListener("click",()=>showHome());

  finishLesson=function(){
    if(!currentTheme)return;
    writeIndex=0;writeScore=0;
    $("mg-write-check").disabled=false;
    $("mg-write-check").textContent="Vérifier →";
    $("mg-write-check").onclick=submitWriting;
    showWritingWord();
    showScreen("mg-writing-screen");
  };

  /* Micro : demande d'autorisation, diagnostics et validation via le flux oral existant. */
  let mgRecognition=null;
  function mgNormalize(value){
    return String(value||"").normalize("NFKC").toLowerCase()
      .replace(/[\s，。！？、,.!?'"“”]/g,"")
      .normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  }
  const recordButton=$("mg-pron-record");
  if(recordButton){
    const fresh=recordButton.cloneNode(true);
    recordButton.replaceWith(fresh);
    fresh.addEventListener("click",async()=>{
      const API=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(!window.isSecureContext){
        $("mg-pron-manual").hidden=false;
        $("mg-pron-status").textContent="Le microphone nécessite une page sécurisée HTTPS. Utilise le mode manuel ici.";
        return;
      }
      if(!API){
        $("mg-pron-manual").hidden=false;
        $("mg-pron-status").textContent="Ce navigateur ne prend pas en charge la reconnaissance vocale. Écoute le modèle, répète à voix haute, puis valide en mode manuel.";
        return;
      }
      try{
        if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error("NoMediaAPI");
        const stream=await navigator.mediaDevices.getUserMedia({audio:true});
        stream.getTracks().forEach(track=>track.stop());
      }catch(error){
        $("mg-pron-manual").hidden=false;
        $("mg-pron-status").textContent=error.name==="NotAllowedError"
          ?"Accès au micro refusé. Clique sur le cadenas près de l'adresse du site, autorise le microphone, puis recharge la page."
          :"Micro introuvable ou inaccessible. Vérifie le micro sélectionné dans Windows et les autorisations du navigateur.";
        return;
      }
      if(mgRecognition){try{mgRecognition.abort();}catch(e){}}
      const rec=new API();mgRecognition=rec;rec.lang="zh-CN";rec.interimResults=false;rec.maxAlternatives=6;
      fresh.disabled=true;
      $("mg-pron-status").textContent="Micro autorisé. J'écoute… Prononce le mot en mandarin.";
      rec.onresult=event=>{
        const counter=$("mg-pron-counter").textContent.split("/");
        const index=Math.max(0,Number(counter[0])-1);
        const word=currentTheme.words[index];
        const alternatives=Array.from(event.results[0]||[]).map(item=>item.transcript||"");
        const han=mgNormalize(word[0]),pinyin=mgNormalize(word[1]);
        const match=alternatives.find(value=>{
          const heard=mgNormalize(value);
          return heard===han||heard.includes(han)||heard===pinyin||heard.includes(pinyin);
        });
        if(match){
          const manual=$("mg-pron-manual");
          manual.hidden=false;
          manual.click();
          manual.hidden=true;
          $("mg-pron-status").textContent="Reconnu : "+match+" ✓";
        }else{
          $("mg-pron-status").textContent="Je n'ai pas reconnu le mot. J'ai entendu : "+(alternatives[0]||"aucune réponse")+". Réessaie en articulant, ou utilise le mode manuel.";
          $("mg-pron-manual").hidden=false;
          $("mg-pron-next").disabled=true;
        }
      };
      rec.onerror=event=>{
        fresh.disabled=false;
        const messages={
          "not-allowed":"Le navigateur a bloqué le micro. Autorise-le avec le cadenas près de l'adresse du site.",
          "audio-capture":"Aucun microphone détecté. Vérifie le micro sélectionné dans Windows.",
          "network":"Le service de reconnaissance vocale rencontre un problème réseau.",
          "service-not-allowed":"Le navigateur ou le réseau de l'établissement bloque la reconnaissance vocale."
        };
        $("mg-pron-status").textContent=messages[event.error]||"Je n'ai pas bien entendu. Vérifie le micro et réessaie.";
        $("mg-pron-manual").hidden=false;
      };
      rec.onend=()=>{if(mgRecognition===rec)mgRecognition=null;fresh.disabled=false;};
      try{rec.start();}catch(error){
        fresh.disabled=false;
        $("mg-pron-status").textContent="Impossible de démarrer la reconnaissance. Vérifie les autorisations du micro ou utilise le mode manuel.";
        $("mg-pron-manual").hidden=false;
      }
    });
  }

  /* Après connexion, l'espace élève ouvre toujours l'accueil, jamais le profil. */
  const previousEnterApplication=enterApplication;
  enterApplication=async user=>{
    await previousEnterApplication(user);
    if(currentRole==="student")showHome();
  };
})();


/* =========================================================
   MANDARIN GO — Tableau de bord futuriste et statistiques
   Les statistiques sont calculées depuis les activités réelles
   enregistrées dans la progression du compte.
   ========================================================= */
(function(){
  const TOTAL_WORDS=themes.reduce((n,t)=>n+t.words.length,0);
  const todayKey=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
  function ensureStats(){
    if(!data.analytics||typeof data.analytics!=="object")data.analytics={};
    const a=data.analytics;
    if(!a.days||typeof a.days!=="object")a.days={};
    if(!a.skills||typeof a.skills!=="object")a.skills={reading:0,writing:0,listening:0,speaking:0};
    ["reading","writing","listening","speaking"].forEach(k=>{if(!Number.isFinite(a.skills[k]))a.skills[k]=0;});
    if(!Number.isFinite(a.totalSeconds))a.totalSeconds=0;
    if(!Number.isFinite(a.dailyGoal))a.dailyGoal=20;
    if(!Number.isFinite(a.lastTick))a.lastTick=Date.now();
    const key=todayKey();
    if(!a.days[key])a.days[key]={words:0,minutes:0,lessons:0};
    return a;
  }
  let stats=ensureStats();
  function recordSkill(skill){
    stats=ensureStats();
    if(stats.skills[skill]!==undefined)stats.skills[skill]++;
    saveData();
  }
  function tickStudyTime(){
    if(!currentUser||document.visibilityState==="hidden")return;
    stats=ensureStats();
    const now=Date.now();
    const elapsed=Math.max(0,Math.min(60,Math.floor((now-(stats.lastTick||now))/1000)));
    if(elapsed>0){
      stats.totalSeconds+=elapsed;
      const day=stats.days[todayKey()];
      day.seconds=(day.seconds||day.minutes*60)+elapsed;
      day.minutes=Math.floor(day.seconds/60);
      stats.lastTick=now;
      saveData();
      renderLearningDashboard();
    }
  }
  stats.lastTick=Date.now();
  setInterval(tickStudyTime,30000);
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")stats.lastTick=Date.now();});
  const oldNextWord=nextWord;
  nextWord=function(){
    const word=currentTheme&&currentTheme.words[wordIndex];
    if(word){
      stats=ensureStats();
      const day=stats.days[todayKey()];
      day.words++;
      recordSkill("reading");
    }
    return oldNextWord.apply(this,arguments);
  };
  const oldSpeak=speak;
  speak=function(){
    stats=ensureStats();
    recordSkill("listening");
    return oldSpeak.apply(this,arguments);
  };
  const oldShowScreen=showScreen;
  showScreen=function(id){
    const map={"lesson-screen":"reading","quiz-screen":"writing","mg-writing-screen":"writing","writing-screen":"writing","mg-pronunciation-screen":"speaking"};
    if(map[id])recordSkill(map[id]);
    return oldShowScreen.apply(this,arguments);
  };
  const oldFinishLesson=finishLesson;
  finishLesson=function(){
    stats=ensureStats();
    stats.days[todayKey()].lessons++;
    saveData();
    return oldFinishLesson.apply(this,arguments);
  };

  const panel=document.createElement("section");
  panel.id="mg-learning-dashboard";
  panel.className="mg-dashboard";
  panel.innerHTML=`
    <div class="mg-dash-head"><div><span class="mg-dash-kicker">NEURAL LEARNING ANALYTICS</span><h2>Centre de progression</h2><p>Ton évolution, mesurée au fil de tes entraînements.</p></div><span class="mg-dash-orb">◈</span></div>
    <div class="mg-dash-overview">
      <article class="mg-dash-card mg-dash-main"><small>PROGRESSION GLOBALE</small><strong id="mg-dash-progress">0%</strong><div class="mg-dash-track"><i id="mg-dash-progress-bar"></i></div><span id="mg-dash-level">Niveau 1 · Curieux</span></article>
      <article class="mg-dash-card"><small>MOTS MAÎTRISÉS</small><strong id="mg-dash-words">0</strong><span>sur <b id="mg-dash-total-words">0</b> mots du parcours</span></article>
      <article class="mg-dash-card"><small>CARACTÈRES CHINOIS</small><strong id="mg-dash-chars">0</strong><span>caractères uniques appris</span></article>
      <article class="mg-dash-card"><small>TEMPS D'APPRENTISSAGE</small><strong id="mg-dash-time">0 min</strong><span>temps cumulé sur ce compte</span></article>
    </div>
    <div class="mg-dash-grid">
      <article class="mg-dash-card"><div class="mg-dash-title"><h3>Objectif quotidien</h3><span>PERSONNALISABLE</span></div><div class="mg-dash-goal"><strong id="mg-dash-today">0</strong><span> / <input id="mg-dash-goal-input" type="number" min="5" max="240" step="5" aria-label="Objectif quotidien en minutes"> min</span></div><div class="mg-dash-track"><i id="mg-dash-goal-bar"></i></div><p id="mg-dash-goal-note">Temps d'apprentissage aujourd'hui</p></article>
      <article class="mg-dash-card"><div class="mg-dash-title"><h3>Activité du jour</h3><span>AUJOURD'HUI</span></div><strong class="mg-dash-big" id="mg-dash-revised">0</strong><p>mots révisés aujourd'hui</p><p><b id="mg-dash-lessons-today">0</b> leçons terminées</p></article>
    </div>
    <article class="mg-dash-card"><div class="mg-dash-title"><h3>Calendrier d'apprentissage</h3><span>35 DERNIERS JOURS</span></div><div class="mg-dash-calendar" id="mg-dash-calendar"></div><p class="mg-dash-legend">Plus la case est lumineuse, plus tu as étudié ce jour-là.</p></article>
    <div class="mg-dash-grid">
      <article class="mg-dash-card"><div class="mg-dash-title"><h3>Progression hebdomadaire</h3><span>7 JOURS</span></div><div class="mg-dash-bars" id="mg-dash-week"></div></article>
      <article class="mg-dash-card"><div class="mg-dash-title"><h3>Progression mensuelle</h3><span>6 MOIS</span></div><div class="mg-dash-bars" id="mg-dash-month"></div></article>
    </div>
    <article class="mg-dash-card"><div class="mg-dash-title"><h3>Tableau des compétences</h3><span>ACTIVITÉS ENREGISTRÉES</span></div><div id="mg-dash-skills"></div><p class="mg-dash-legend">Ces indicateurs reflètent les entraînements effectués, pas une certification de niveau.</p></article>
    <article class="mg-dash-card mg-dash-reco"><div class="mg-dash-title"><h3>Assistant de révision</h3><span>RECOMMANDATION AUTO</span></div><p id="mg-dash-recommendation">Continue tes entraînements pour obtenir une recommandation.</p></article>
  `;
  const css=document.createElement("style");
  css.textContent=`
    .mg-dashboard{margin:18px 0 24px;padding:clamp(14px,3vw,24px);border:1px solid #28527c;border-radius:24px;background:radial-gradient(ellipse at 90% 0%,#174b7b66,transparent 42%),linear-gradient(145deg,#091a31,#0b2340 58%,#101b38);color:#eaf4ff;box-shadow:0 18px 55px #0005;overflow:hidden}
    .mg-dash-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px}.mg-dash-head h2{margin:5px 0;font-size:clamp(22px,4vw,30px)}.mg-dash-head p,.mg-dash-legend{color:#91abc9;font-size:12px}.mg-dash-kicker,.mg-dash-title>span{font-size:9px;letter-spacing:1.6px;color:#67c9ff;font-weight:900}.mg-dash-orb{width:48px;height:48px;display:grid;place-items:center;border:1px solid #5cc9ff77;border-radius:50%;font-size:28px;color:#76d8ff;box-shadow:0 0 28px #39aaff55}
    .mg-dash-overview{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:10px}.mg-dash-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0}.mg-dash-card{min-width:0;padding:16px;border:1px solid #31577c;border-radius:17px;background:linear-gradient(145deg,#142f4d,#0d213a);box-shadow:inset 0 1px #ffffff08}.mg-dash-card small{display:block;color:#9bb7d5;font-size:9px;letter-spacing:1px;font-weight:900}.mg-dash-card>strong{display:block;font-size:clamp(25px,4vw,36px);color:#f2f8ff;margin:8px 0}.mg-dash-card>span,.mg-dash-card p{color:#a7bfd9;font-size:12px}.mg-dash-main{background:linear-gradient(130deg,#133c62,#102947)}.mg-dash-main>strong{color:#6ed4ff}.mg-dash-track{height:8px;background:#07182a;border-radius:20px;overflow:hidden;margin:12px 0}.mg-dash-track i{display:block;height:100%;width:0;background:linear-gradient(90deg,#398bfa,#56d8ff);border-radius:20px;box-shadow:0 0 12px #42c8ff88;transition:width .5s}.mg-dash-title{display:flex;justify-content:space-between;gap:10px;align-items:center}.mg-dash-title h3{margin:0;font-size:15px}.mg-dash-title>span{white-space:nowrap}.mg-dash-goal{margin:12px 0}.mg-dash-goal strong{font-size:32px;color:#75d5ff}.mg-dash-goal input{width:60px!important;display:inline-block!important;padding:5px!important;margin:0!important;text-align:center}.mg-dash-big{font-size:36px!important;color:#79d7ff!important}.mg-dash-calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin-top:14px}.mg-dash-day{aspect-ratio:1;border:1px solid #294968;border-radius:6px;background:#10243a;position:relative}.mg-dash-day[data-level="1"]{background:#15507a}.mg-dash-day[data-level="2"]{background:#1676a2}.mg-dash-day[data-level="3"]{background:#25a8c9;box-shadow:0 0 10px #27b8e566}.mg-dash-day[data-level="4"]{background:#66d9f4;box-shadow:0 0 14px #4bd7ff99}.mg-dash-bars{display:flex;align-items:end;gap:7px;height:125px;padding-top:12px}.mg-dash-bar{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:end;align-items:center;gap:6px}.mg-dash-bar i{width:100%;max-width:28px;min-height:3px;border-radius:6px 6px 2px 2px;background:linear-gradient(0deg,#398bfa,#62dcff);box-shadow:0 0 10px #398bfa55}.mg-dash-bar small{font-size:9px;color:#9bb7d5}.mg-dash-skill{display:grid;grid-template-columns:100px 1fr 32px;gap:10px;align-items:center;margin:14px 0;font-size:12px}.mg-dash-skill .mg-dash-track{margin:0}.mg-dash-skill b{text-align:right;color:#7bd8ff}.mg-dash-reco{border-color:#3a83b9;background:linear-gradient(120deg,#153b5c,#102844)}.mg-dash-reco p{font-size:14px;line-height:1.6;color:#d4eaff}.mg-dash-legend{margin-bottom:0}
    @media(max-width:680px){.mg-dash-overview{grid-template-columns:repeat(2,minmax(0,1fr))}.mg-dash-grid{grid-template-columns:1fr}.mg-dash-card{padding:13px}.mg-dash-skill{grid-template-columns:82px 1fr 28px}.mg-dash-title{align-items:flex-start;flex-wrap:wrap}}
  `;
  document.head.appendChild(css);
  const profile=$("profile-screen");
  if(profile){const anchor=profile.querySelector(".profile-stats");if(anchor)anchor.insertAdjacentElement("afterend",panel);else profile.append(panel);}
  function renderBars(target,items){
    const max=Math.max(1,...items.map(x=>x.value));
    target.replaceChildren();
    items.forEach(item=>{const bar=document.createElement("div");bar.className="mg-dash-bar";const fill=document.createElement("i");fill.style.height=Math.max(3,item.value/max*100)+"%";fill.title=item.value+" min";const label=document.createElement("small");label.textContent=item.label;bar.append(fill,label);target.append(bar);});
  }
  function renderLearningDashboard(){
    if(!panel.isConnected)return;
    stats=ensureStats();
    const learned=Array.isArray(data.learned)?data.learned:[];
    const characters=new Set(learned.join("").split("").filter(ch=>/\p{Script=Han}/u.test(ch)));
    const pct=Math.round(learned.length/TOTAL_WORDS*100);
    const level=typeof levelInfo==="function"?levelInfo():{number:1,name:"Curieux"};
    $("mg-dash-progress").textContent=pct+"%";
    $("mg-dash-progress-bar").style.width=Math.min(100,pct)+"%";
    $("mg-dash-level").textContent="Niveau "+level.number+" · "+level.name;
    $("mg-dash-words").textContent=learned.length;
    $("mg-dash-total-words").textContent=TOTAL_WORDS;
    $("mg-dash-chars").textContent=characters.size;
    const mins=Math.floor(stats.totalSeconds/60);
    $("mg-dash-time").textContent=mins<60?mins+" min":Math.floor(mins/60)+" h "+(mins%60)+" min";
    const day=stats.days[todayKey()]||{words:0,minutes:0,lessons:0};
    const goal=stats.dailyGoal;
    $("mg-dash-today").textContent=day.minutes;
    $("mg-dash-goal-input").value=goal;
    $("mg-dash-goal-bar").style.width=Math.min(100,day.minutes/goal*100)+"%";
    $("mg-dash-goal-note").textContent=day.minutes>=goal?"Objectif atteint — excellent travail !":"Encore "+Math.max(0,goal-day.minutes)+" min pour atteindre ton objectif.";
    $("mg-dash-revised").textContent=day.words;
    $("mg-dash-lessons-today").textContent=day.lessons;
    const calendar=$("mg-dash-calendar");calendar.replaceChildren();
    for(let i=34;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const key=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");const entry=stats.days[key]||{};const minutes=entry.minutes||0;const cell=document.createElement("div");cell.className="mg-dash-day";cell.dataset.level=minutes===0?0:minutes<10?1:minutes<20?2:minutes<40?3:4;cell.title=key+" · "+minutes+" min · "+(entry.words||0)+" mots révisés";calendar.append(cell);}
    const week=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const key=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");week.push({label:["Di","Lu","Ma","Me","Je","Ve","Sa"][d.getDay()],value:(stats.days[key]||{}).minutes||0});}renderBars($("mg-dash-week"),week);
    const months=[];for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);let value=0;Object.keys(stats.days).forEach(k=>{if(k.slice(0,7)===d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"))value+=stats.days[k].minutes||0;});months.push({label:["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"][d.getMonth()],value});}renderBars($("mg-dash-month"),months);
    const labels={reading:"Lecture",writing:"Écriture",listening:"Écoute",speaking:"Expression orale"};
    const max=Math.max(1,...Object.values(stats.skills));
    const skills=$("mg-dash-skills");skills.replaceChildren();
    Object.keys(labels).forEach(k=>{const row=document.createElement("div");row.className="mg-dash-skill";const name=document.createElement("span");name.textContent=labels[k];const track=document.createElement("div");track.className="mg-dash-track";const fill=document.createElement("i");fill.style.width=(stats.skills[k]/max*100)+"%";track.append(fill);const count=document.createElement("b");count.textContent=stats.skills[k];row.append(name,track,count);skills.append(row);});
    const weakest=Object.keys(labels).sort((a,b)=>stats.skills[a]-stats.skills[b])[0];
    const advice={reading:"Reprends une leçon et relis les caractères à voix haute pour consolider la lecture.",writing:"Entraîne-toi à saisir les caractères chinois avec le clavier Pinyin.",listening:"Lance davantage les modèles audio puis essaie de reconnaître les mots sans regarder.",speaking:"Fais une session de prononciation : écoute le modèle puis répète chaque mot."};
    $("mg-dash-recommendation").textContent=stats.skills[weakest]===0?"Commence par une courte session dans chaque compétence. "+advice[weakest]:"Compétence la moins entraînée : "+labels[weakest]+". "+advice[weakest];
  }
  $("mg-dash-goal-input").addEventListener("change",()=>{
    const value=Math.max(5,Math.min(240,Number($("mg-dash-goal-input").value)||20));
    stats=ensureStats();stats.dailyGoal=value;saveData();renderLearningDashboard();toast("Objectif quotidien réglé sur "+value+" minutes.");
  });
  const oldShowProfile=showProfile;
  showProfile=function(){oldShowProfile.apply(this,arguments);renderLearningDashboard();};
  const oldUpdateUI=updateUI;
  updateUI=function(){oldUpdateUI.apply(this,arguments);renderLearningDashboard();};
  renderLearningDashboard();
/* MANDARIN GO — profil d'apprentissage et test de positionnement initial */
(function addLearningOnboarding(){
  const style=document.createElement("style");
  style.textContent=`
    .mg-onboard-backdrop{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:#020914ef;overflow-y:auto}
    .mg-onboard-card{width:min(620px,100%);max-height:calc(100vh - 32px);overflow-y:auto;padding:clamp(18px,4vw,28px);border:1px solid #315779;border-radius:22px;background:linear-gradient(145deg,#102541,#091a30);color:#eaf2ff;box-shadow:0 24px 80px #0009}
    .mg-onboard-card h2{margin:6px 0 10px;font-size:clamp(22px,4vw,29px)}
    .mg-onboard-card p{color:#a9bfd9;line-height:1.55}
    .mg-onboard-kicker{font-size:11px;font-weight:900;letter-spacing:1.4px;color:#75baff}
    .mg-onboard-field{display:block;margin:15px 0}.mg-onboard-field span{display:block;margin-bottom:7px;font-size:13px;font-weight:900;color:#d9eaff}
    .mg-onboard-field select{width:100%;box-sizing:border-box;padding:12px;border:1px solid #365779;border-radius:11px;background:#091b30;color:#f1f7ff;font:inherit}
    .mg-onboard-actions{display:flex;justify-content:flex-end;gap:9px;flex-wrap:wrap;margin-top:20px}
    .mg-onboard-actions button,.mg-onboard-choice,.mg-onboard-audio{border:0;border-radius:11px;padding:12px 15px;background:#398bfa;color:white;font:800 14px Nunito,sans-serif;cursor:pointer}
    .mg-onboard-choice{display:block;width:100%;margin:9px 0;text-align:left;background:#173554;border:1px solid #365779;color:#eaf2ff}
    .mg-onboard-choice:disabled{opacity:.7;cursor:default}
    .mg-onboard-progress{height:7px;margin:15px 0;background:#07182a;border-radius:20px;overflow:hidden}.mg-onboard-progress i{display:block;height:100%;background:linear-gradient(90deg,#398bfa,#65d3ff)}
    .mg-onboard-feedback{min-height:42px;padding:10px 12px;border-radius:10px;background:#0a1b30;color:#b9d6f5;font-size:13px;line-height:1.5}
    .mg-onboard-result{padding:16px;border:1px solid #315779;border-radius:14px;background:#142e4b}
    @media(prefers-reduced-motion:reduce){.mg-onboard-progress i{transition:none}}
  `;
  document.head.appendChild(style);
  const questions=[
    {type:"Vocabulaire",prompt:"Que signifie « 你好 » ?",options:["Bonjour","Merci","Au revoir"],answer:0,why:"你好 (Nǐ hǎo) est une salutation qui signifie « bonjour »."},
    {type:"Vocabulaire",prompt:"Que signifie « 谢谢 » ?",options:["S'il te plaît","Merci","Bonne nuit"],answer:1,why:"谢谢 (Xièxie) signifie « merci »."},
    {type:"Vocabulaire",prompt:"Que signifie « 三 » ?",options:["Un","Deux","Trois"],answer:2,why:"三 (Sān) est le nombre trois."},
    {type:"Grammaire",prompt:"Quelle phrase signifie « Je ne comprends pas » ?",options:["我不懂","我是学生","再见"],answer:0,why:"我不懂 (Wǒ bù dǒng) signifie « je ne comprends pas »."},
    {type:"Lecture",prompt:"Lis cette phrase : « 我是学生 ».",options:["Je suis professeur","Je suis élève","Je suis à la maison"],answer:1,why:"我 (je) + 是 (être) + 学生 (élève) : « Je suis élève »."},
    {type:"Écoute",prompt:"Écoute le mot, puis choisis sa signification.",audio:"再见",options:["Bonjour","Au revoir","Merci"],answer:1,why:"再见 (Zàijiàn) signifie « au revoir »."}
  ];
  function openOnboarding(){
    $("mg-onboarding")?.remove();
    let index=0,score=0,locked=false;
    const overlay=document.createElement("div");overlay.id="mg-onboarding";overlay.className="mg-onboard-backdrop";
    overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-labelledby","mg-onboard-title");
    const card=document.createElement("div");card.className="mg-onboard-card";overlay.append(card);document.body.append(overlay);
    function renderProfile(){
      card.innerHTML=`
        <span class="mg-onboard-kicker">MANDARIN GO · TON PARCOURS</span><h2 id="mg-onboard-title">Préparons ton apprentissage 🐼</h2>
        <p>Quelques informations nous aideront à adapter tes séances. Tu pourras modifier tes objectifs plus tard.</p>
        <label class="mg-onboard-field"><span>Quelle langue parles-tu principalement ?</span><select id="mg-ob-native"><option>Français</option><option>Anglais</option><option>Espagnol</option><option>Autre</option></select></label>
        <label class="mg-onboard-field"><span>Quelle langue souhaites-tu apprendre ?</span><select id="mg-ob-target"><option>Chinois mandarin</option></select></label>
        <label class="mg-onboard-field"><span>Ton niveau actuel</span><select id="mg-ob-level"><option>Je débute complètement</option><option>Je connais quelques mots</option><option>Je peux faire des phrases simples</option><option>Je ne sais pas</option></select></label>
        <label class="mg-onboard-field"><span>Ton objectif principal</span><select id="mg-ob-goal"><option>Étudier</option><option>Voyager</option><option>Parler avec des proches</option><option>Comprendre des films et des chansons</option><option>Travailler</option><option>Préparer un examen</option><option>Apprendre par intérêt personnel</option></select></label>
        <label class="mg-onboard-field"><span>Temps disponible chaque jour</span><select id="mg-ob-minutes"><option value="5">5 minutes</option><option value="10" selected>10 minutes</option><option value="15">15 minutes</option><option value="20">20 minutes</option><option value="30">30 minutes</option></select></label>
        <label class="mg-onboard-field"><span>Fréquence souhaitée</span><select id="mg-ob-frequency"><option>Tous les jours</option><option>3 à 4 fois par semaine</option><option>À mon rythme</option></select></label>
        <div class="mg-onboard-actions"><button id="mg-ob-start">Enregistrer et commencer le test →</button></div>`;
      $("mg-ob-start").addEventListener("click",()=>{
        data.learningProfile={nativeLanguage:$("mg-ob-native").value,targetLanguage:$("mg-ob-target").value,selfLevel:$("mg-ob-level").value,goal:$("mg-ob-goal").value,dailyMinutes:Number($("mg-ob-minutes").value),frequency:$("mg-ob-frequency").value,createdAt:new Date().toISOString()};
        index=0;score=0;renderQuestion();
      });
    }
    function renderQuestion(){
      locked=false;const q=questions[index];
      card.innerHTML=`<span class="mg-onboard-kicker">TEST DE POSITIONNEMENT · ${index+1}/${questions.length}</span>
        <div class="mg-onboard-progress"><i style="width:${index/questions.length*100}%"></i></div><h2 id="mg-onboard-title">${q.type}</h2><p>${q.prompt}</p>
        ${q.audio?'<button class="mg-onboard-audio" id="mg-ob-audio" type="button">🔊 Écouter le modèle</button>':""}
        <div id="mg-ob-options"></div><div id="mg-ob-feedback" class="mg-onboard-feedback" aria-live="polite">Choisis la réponse qui te semble correcte.</div>
        <div class="mg-onboard-actions"><button id="mg-ob-next" disabled>Question suivante →</button></div>`;
      const options=$("mg-ob-options");
      q.options.forEach((label,choice)=>{
        const b=document.createElement("button");b.type="button";b.className="mg-onboard-choice";b.textContent=label;
        b.addEventListener("click",()=>{
          if(locked)return;locked=true;const correct=choice===q.answer;if(correct)score++;
          options.querySelectorAll("button").forEach((item,i)=>{item.disabled=true;if(i===q.answer)item.style.borderColor="#58d6a5";else if(i===choice&&!correct)item.style.borderColor="#ff9d9d";});
          $("mg-ob-feedback").textContent=(correct?"Bonne réponse ! ":"Pas tout à fait. ")+q.why;
          $("mg-ob-next").disabled=false;$("mg-ob-next").textContent=index===questions.length-1?"Voir mon résultat →":"Continuer →";
        });options.append(b);
      });
      if(q.audio)$("mg-ob-audio").addEventListener("click",()=>{
        if(!("speechSynthesis" in window)){toast("La lecture audio n'est pas disponible sur cet appareil.");return;}
        speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(q.audio);u.lang="zh-CN";u.rate=.78;speechSynthesis.speak(u);
      });
      $("mg-ob-next").addEventListener("click",()=>{if(!locked)return;index++;if(index<questions.length)renderQuestion();else renderResult();});
    }
    function renderResult(){
      const level=score>=5?"Débutant avec de bonnes bases":score>=3?"Débutant":"Débutant complet";
      const explanation=score>=5?"Tu reconnais déjà plusieurs mots et expressions simples. Nous allons consolider la grammaire et l'écoute.":score>=3?"Tu reconnais quelques mots chinois. Nous allons renforcer le vocabulaire essentiel et les phrases simples.":"C'est un bon point de départ. Nous allons commencer par les salutations, les nombres et les expressions du quotidien.";
      data.placementTest={score,total:questions.length,estimatedLevel:level,explanation,completedAt:new Date().toISOString(),version:1};
      data.learningProfile.completedAt=new Date().toISOString();data.learningProfile.estimatedLevel=level;saveData();
      card.innerHTML=`<span class="mg-onboard-kicker">TEST TERMINÉ · TON POINT DE DÉPART</span><h2 id="mg-onboard-title">Ton niveau estimé : ${level}</h2>
        <div class="mg-onboard-result"><strong>${score}/${questions.length} bonnes réponses</strong><p>${explanation}</p></div>
        <p>Cette évaluation est indicative et porte sur les premières notions de MANDARIN GO. Elle ne constitue pas une certification officielle.</p>
        <div class="mg-onboard-actions"><button id="mg-ob-finish">Accéder à mon tableau de bord →</button></div>`;
      $("mg-ob-finish").addEventListener("click",()=>{overlay.remove();updateUI();showHome();toast("Ton parcours d'apprentissage est prêt ! 🐼");});
    }
    renderProfile();
  }
  const previousEnterApplication=enterApplication;
  enterApplication=async function(user){
    await previousEnterApplication(user);
    if(currentRole==="student"&&(!data.learningProfile||!data.learningProfile.completedAt))openOnboarding();
  };
})();

})();


/* MANDARIN GO — répétition espacée des mots */
(function addSpacedRepetition(){
  const DAY=24*60*60*1000;
  const words=themes.flatMap(theme=>theme.words.map(w=>({han:w[0],pinyin:w[1],meaning:w[2],note:w[3],theme:theme.title})));
  const byHan=new Map(words.map(w=>[w.han,w]));
  function schedule(){
    if(!data.reviewSchedule||typeof data.reviewSchedule!=="object")data.reviewSchedule={};
    return data.reviewSchedule;
  }
  function dueItems(){
    const now=Date.now(),queue=schedule();
    return Object.keys(queue).map(key=>({word:byHan.get(key),entry:queue[key]}))
      .filter(x=>x.word&&x.entry&&Date.parse(x.entry.dueAt)<=now)
      .sort((a,b)=>Date.parse(a.entry.dueAt)-Date.parse(b.entry.dueAt));
  }
  function addWord(han){
    const queue=schedule();
    if(!byHan.has(han)||queue[han])return;
    queue[han]={intervalDays:1,repetitions:0,dueAt:new Date(Date.now()+DAY).toISOString(),lastResult:"new"};
    saveData();
  }
  function answerWord(han,correct){
    const queue=schedule(),entry=queue[han]||{intervalDays:1,repetitions:0};
    if(correct){
      const intervals=[1,3,7,14,30,60];
      entry.repetitions=(entry.repetitions||0)+1;
      entry.intervalDays=intervals[Math.min(entry.repetitions-1,intervals.length-1)];
      entry.lastResult="correct";
    }else{
      entry.repetitions=0;
      entry.intervalDays=1;
      entry.lastResult="retry";
    }
    entry.dueAt=new Date(Date.now()+entry.intervalDays*DAY).toISOString();
    entry.lastReviewedAt=new Date().toISOString();
    queue[han]=entry;
    saveData();
  }
  const css=document.createElement("style");
  css.textContent=".mg-review-panel{margin:18px 0;padding:18px;border:1px solid #315579;border-radius:18px;background:#102541;color:#eaf2ff}.mg-review-panel h3{margin:0 0 7px}.mg-review-muted{color:#a9bfd9;font-size:13px;line-height:1.5}.mg-review-btn{margin-top:12px;padding:11px 15px;border:0;border-radius:10px;background:#398bfa;color:white;font-weight:900;cursor:pointer}.mg-review-backdrop{position:fixed;inset:0;z-index:10001;display:grid;place-items:center;padding:16px;background:#020914ed}.mg-review-card{width:min(520px,100%);padding:24px;border:1px solid #315779;border-radius:20px;background:#102541;color:#eaf2ff;box-shadow:0 24px 80px #0009}.mg-review-card h2{font-size:clamp(28px,7vw,42px);text-align:center;margin:20px 0 5px}.mg-review-card .mg-review-option{display:block;width:100%;margin:8px 0;padding:12px;text-align:left;border:1px solid #365779;border-radius:10px;background:#173554;color:#eaf2ff;cursor:pointer}.mg-review-card .mg-review-option:disabled{opacity:.8}.mg-review-feedback{min-height:44px;margin-top:12px;padding:10px;border-radius:10px;background:#091b30;color:#c7dbf4;font-size:13px;line-height:1.5}";
  document.head.appendChild(css);
  const panel=document.createElement("section");
  panel.className="mg-review-panel";
  panel.innerHTML='<h3>🧠 Révision intelligente</h3><p class="mg-review-muted" id="mg-review-summary">Tes mots difficiles reviendront au bon moment.</p><button class="mg-review-btn" id="mg-review-start">Réviser mes mots</button>';
  const profile=$("profile-screen");
  const dashboard=$("mg-learning-dashboard");
  if(dashboard&&dashboard.isConnected)dashboard.insertAdjacentElement("afterend",panel);
  else if(profile)profile.append(panel);
  function refresh(){
    if(!panel.isConnected)return;
    const due=dueItems();
    const total=Object.keys(schedule()).length;
    $("mg-review-summary").textContent=due.length
      ?due.length+" mot(s) à revoir maintenant · "+total+" mot(s) suivis au total."
      :"Aucun mot en retard. "+total+" mot(s) sont programmés pour une prochaine révision.";
    $("mg-review-start").disabled=!due.length;
    $("mg-review-start").style.opacity=due.length? "1":".55";
  }
  let index=0,queue=[],locked=false,overlay=null;
  function openReview(){
    queue=dueItems().slice(0,10);index=0;
    if(!queue.length){refresh();return;}
    overlay=document.createElement("div");overlay.className="mg-review-backdrop";
    overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");
    const card=document.createElement("div");card.className="mg-review-card";overlay.append(card);
    document.body.append(overlay);
    render();
  }
  function render(){
    locked=false;
    const card=overlay.querySelector(".mg-review-card");
    const item=queue[index],word=item.word;
    card.replaceChildren();
    const kicker=document.createElement("p");kicker.className="mg-review-muted";kicker.textContent="RÉVISION · "+(index+1)+"/"+queue.length;
    const title=document.createElement("h2");title.textContent=word.han;
    const pinyin=document.createElement("p");pinyin.className="mg-review-muted";pinyin.style.textAlign="center";pinyin.textContent="Retrouve la signification de ce mot.";
    const listen=document.createElement("button");listen.className="mg-review-option";listen.textContent="🔊 Écouter la prononciation";listen.addEventListener("click",()=>speak(word.han));
    const options=document.createElement("div");
    const distractors=shuffle(words.filter(w=>w.han!==word.han&&w.meaning!==word.meaning)).slice(0,3);
    const choices=shuffle([word,...distractors.slice(0,2)]);
    const feedback=document.createElement("div");feedback.className="mg-review-feedback";feedback.setAttribute("aria-live","polite");
    const next=document.createElement("button");next.className="mg-review-btn";next.textContent="Continuer";next.disabled=true;
    choices.forEach(choice=>{
      const button=document.createElement("button");button.className="mg-review-option";button.textContent=choice.meaning;
      button.addEventListener("click",()=>{
        if(locked)return;locked=true;
        const correct=choice.han===word.han;
        answerWord(word.han,correct);
        [...options.children].forEach(b=>{b.disabled=true;if(b.textContent===word.meaning)b.style.borderColor="#55c58a";});
        feedback.textContent=correct
          ?"Bonne réponse ! "+word.han+" ("+word.pinyin+") signifie « "+word.meaning+" ». Prochaine révision dans "+schedule()[word.han].intervalDays+" jour(s)."
          :"On reprend ce mot demain. "+word.han+" ("+word.pinyin+") signifie « "+word.meaning+" ». "+word.note;
        next.disabled=false;refresh();
      });
      options.append(button);
    });
    next.addEventListener("click",()=>{
      index++;
      if(index<queue.length)render();
      else{overlay.remove();overlay=null;refresh();showToast("Révisions terminées. Bravo ! 🐼");}
    });
    const close=document.createElement("button");close.className="mg-review-option";close.textContent="Fermer";close.addEventListener("click",()=>{overlay.remove();overlay=null;refresh();});
    card.append(kicker,title,pinyin,listen,options,feedback,next,close);
  }
  $("mg-review-start").addEventListener("click",openReview);
  const previousNextWord=nextWord;
  nextWord=function(){
    const word=currentTheme&&currentTheme.words[wordIndex];
    if(word)addWord(word[0]);
    const result=previousNextWord.apply(this,arguments);
    refresh();
    return result;
  };
  const previousSelectAnswer=selectAnswer;
  selectAnswer=function(button,choice,answer){
    const word=currentTheme&&currentTheme.words[questionIndex];
    const result=previousSelectAnswer.apply(this,arguments);
    if(word&&byHan.has(word[0]))answerWord(word[0],choice===answer);
    refresh();
    return result;
  };
  const previousUpdateUI=updateUI;
  updateUI=function(){previousUpdateUI.apply(this,arguments);refresh();};
  refresh();
})();


/* MANDARIN GO — atelier d'exercices variés avec corrections */
(function addPracticeWorkshop(){
  const bank=themes.flatMap(theme=>theme.words.map(w=>({han:w[0],pinyin:w[1],meaning:w[2],note:w[3],theme:theme.title})));
  const phrases=[
    {target:"你好",parts:["你","好"],meaning:"Bonjour"},
    {target:"谢谢",parts:["谢","谢"],meaning:"Merci"},
    {target:"再见",parts:["见","再"],meaning:"Au revoir"},
    {target:"我不懂",parts:["懂","我","不"],meaning:"Je ne comprends pas"}
  ];
  const css=document.createElement("style");
  css.textContent=".mg-workshop{margin:18px 0;padding:18px;border:1px solid #315579;border-radius:18px;background:#102541;color:#eaf2ff}.mg-workshop p{color:#a9bfd9;font-size:13px;line-height:1.5}.mg-workshop button{cursor:pointer}.mg-workshop-launch{padding:11px 15px;border:0;border-radius:10px;background:#398bfa;color:white;font-weight:900}.mg-workshop-backdrop{position:fixed;inset:0;z-index:10002;display:grid;place-items:center;padding:16px;background:#020914ed}.mg-workshop-card{width:min(560px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:23px;border:1px solid #315779;border-radius:20px;background:#102541;color:#eaf2ff;box-shadow:0 24px 80px #0009}.mg-workshop-card h2{margin:12px 0;font-size:clamp(25px,6vw,36px)}.mg-workshop-option{display:block;width:100%;margin:8px 0;padding:12px;text-align:left;border:1px solid #365779;border-radius:10px;background:#173554;color:#eaf2ff}.mg-workshop-option:disabled{opacity:.85}.mg-workshop-feedback{min-height:44px;margin:12px 0;padding:11px;border-radius:10px;background:#091b30;color:#c7dbf4;font-size:13px;line-height:1.55}.mg-workshop-next{padding:11px 15px;border:0;border-radius:10px;background:#398bfa;color:white;font-weight:900}.mg-workshop-next:disabled{opacity:.45}.mg-workshop-muted{color:#a9bfd9;font-size:12px}";
  document.head.appendChild(css);
  const panel=document.createElement("section");panel.className="mg-workshop";
  panel.innerHTML='<h3>✏️ Atelier d’exercices</h3><p>Entraîne-toi avec des traductions, des phrases à remettre dans l’ordre et des associations mot-signification.</p><button class="mg-workshop-launch" id="mg-workshop-open">Commencer un entraînement</button>';
  const review=document.querySelector(".mg-review-panel");
  const profile=$("profile-screen");
  if(review&&review.isConnected)review.insertAdjacentElement("afterend",panel);else if(profile)profile.append(panel);
  const tasks=[];
  bank.forEach((w,i)=>{
    const distractors=shuffle(bank.filter(x=>x.han!==w.han&&x.meaning!==w.meaning)).slice(0,2);
    tasks.push({type:"Vocabulaire",prompt:"Que signifie « "+w.han+" » ?",answer:w.meaning,choices:shuffle([w.meaning,...distractors.map(x=>x.meaning)]),explanation:w.han+" se prononce "+w.pinyin+" et signifie « "+w.meaning+" ». "+w.note,skill:"reading",word:w.han});
    tasks.push({type:"Traduction",prompt:"Quel mot chinois correspond à « "+w.meaning+" » ?",answer:w.han,choices:shuffle([w.han,...distractors.map(x=>x.han)]),explanation:w.meaning+" se dit "+w.han+" ("+w.pinyin+"). "+w.note,skill:"writing",word:w.han});
  });
  phrases.forEach(p=>tasks.push({type:"Remettre dans l’ordre",prompt:"Remets les caractères dans le bon ordre pour former : "+p.meaning,answer:p.target,choices:shuffle([p.parts.join(" "),p.parts.slice().reverse().join(" "),p.parts.slice(1).concat(p.parts[0]).join(" ")]),explanation:"La bonne expression est "+p.target+" : "+p.meaning+".",skill:"writing",word:p.target}));
  let session=[],index=0,score=0,locked=false,overlay=null;
  function open(){
    session=shuffle(tasks).slice(0,8);index=0;score=0;locked=false;
    overlay=document.createElement("div");overlay.className="mg-workshop-backdrop";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");
    const card=document.createElement("div");card.className="mg-workshop-card";overlay.append(card);document.body.append(overlay);render();
  }
  function render(){
    locked=false;
    const card=overlay.querySelector(".mg-workshop-card"),task=session[index];
    card.replaceChildren();
    const label=document.createElement("div");label.className="mg-workshop-muted";label.textContent="ENTRAÎNEMENT · "+(index+1)+"/"+session.length+" · "+task.type;
    const title=document.createElement("h2");title.textContent=task.prompt;
    const hint=document.createElement("p");hint.className="mg-workshop-muted";hint.textContent="Prends ton temps. Une explication sera affichée après ta réponse.";
    const options=document.createElement("div"),feedback=document.createElement("div");feedback.className="mg-workshop-feedback";feedback.setAttribute("aria-live","polite");feedback.textContent="Choisis une réponse.";
    const next=document.createElement("button");next.className="mg-workshop-next";next.textContent=index===session.length-1?"Voir mon résultat":"Question suivante";next.disabled=true;
    const close=document.createElement("button");close.className="mg-workshop-option";close.textContent="Quitter l'entraînement";close.addEventListener("click",()=>{overlay.remove();overlay=null;});
    task.choices.forEach(choice=>{
      const b=document.createElement("button");b.className="mg-workshop-option";b.textContent=choice;
      b.addEventListener("click",()=>{
        if(locked)return;locked=true;
        const correct=choice===task.answer;if(correct)score++;
        [...options.children].forEach(x=>{x.disabled=true;if(x.textContent===task.answer)x.style.borderColor="#55c58a";});
        if(!correct)b.style.borderColor="#e28b8b";
        feedback.textContent=(correct?"Bonne réponse ! ":"Pas tout à fait. La bonne réponse est « "+task.answer+" ». ")+task.explanation;
        if(typeof recordSkill==="function")recordSkill(task.skill);
        if(task.word&&data.reviewSchedule&&data.reviewSchedule[task.word]&&!correct){
          data.reviewSchedule[task.word].dueAt=new Date(Date.now()+24*60*60*1000).toISOString();
          data.reviewSchedule[task.word].lastResult="retry";data.reviewSchedule[task.word].repetitions=0;data.reviewSchedule[task.word].intervalDays=1;
        }
        saveData();next.disabled=false;
      });
      options.append(b);
    });
    next.addEventListener("click",()=>{
      index++;
      if(index<session.length){render();return;}
      card.replaceChildren();
      const done=document.createElement("div");done.className="mg-workshop-muted";done.textContent="ATELIER TERMINÉ";
      const result=document.createElement("h2");result.textContent=score+"/"+session.length+" bonnes réponses";
      const message=document.createElement("p");message.textContent=score===session.length?"Excellent travail ! Tu maîtrises bien ces notions.":score>=5?"Bon travail ! Revois les explications des réponses manquées.":"Continue à pratiquer : les erreurs t'aident à savoir quoi réviser.";
      const finish=document.createElement("button");finish.className="mg-workshop-next";finish.textContent="Terminer";finish.addEventListener("click",()=>{overlay.remove();overlay=null;});
      card.append(done,result,message,finish);
    });
    card.append(label,title,hint,options,feedback,next,close);
  }
  $("mg-workshop-open").addEventListener("click",open);
})();


/* MANDARIN GO — suivi des erreurs fréquentes et révisions ciblées */
(function addMistakeTracking(){
  const allWords=new Map(themes.flatMap(theme=>theme.words.map(w=>[w[0],{han:w[0],pinyin:w[1],meaning:w[2],note:w[3],theme:theme.title}])));
  function errors(){
    if(!data.analytics||typeof data.analytics!=="object")data.analytics={};
    if(!data.analytics.errors||typeof data.analytics.errors!=="object")data.analytics.errors={};
    return data.analytics.errors;
  }
  const panel=document.createElement("article");
  panel.className="mg-dash-card";
  panel.innerHTML="<div class='mg-dash-title'><h3>À retravailler</h3><span>ERREURS FRÉQUENTES</span></div><div id='mg-dash-errors'><p class='mg-dash-legend'>Les mots à revoir apparaîtront ici après tes entraînements.</p></div>";
  const dashboard=$("mg-learning-dashboard");
  if(dashboard)dashboard.append(panel);
  function render(){
    const target=$("mg-dash-errors");
    if(!target)return;
    const items=Object.entries(errors())
      .map(([han,entry])=>({word:allWords.get(han),count:Number(entry&&entry.count)||0,lastAt:entry&&entry.lastAt}))
      .filter(x=>x.word&&x.count>0)
      .sort((a,b)=>b.count-a.count||(Date.parse(b.lastAt||0)-Date.parse(a.lastAt||0)))
      .slice(0,5);
    target.replaceChildren();
    if(!items.length){
      const empty=document.createElement("p");empty.className="mg-dash-legend";empty.textContent="Aucune erreur enregistrée pour le moment. Continue tes exercices !";target.append(empty);return;
    }
    items.forEach(item=>{
      const row=document.createElement("div");row.className="feature-row";
      const title=document.createElement("strong");title.textContent=item.word.han+" · "+item.word.meaning;
      const detail=document.createElement("p");detail.className="mg-dash-legend";detail.textContent=item.word.pinyin+" · "+item.word.theme+" · "+item.count+" erreur(s)";
      row.append(title,detail);target.append(row);
    });
  }
  const previousSelectAnswer=selectAnswer;
  selectAnswer=function(button,choice,answer){
    const word=currentTheme&&currentTheme.words[questionIndex];
    const wasWrong=choice!==answer;
    const result=previousSelectAnswer.apply(this,arguments);
    if(word&&wasWrong){
      const list=errors(),entry=list[word[0]]||{count:0};
      entry.count=(Number(entry.count)||0)+1;
      entry.lastAt=new Date().toISOString();
      list[word[0]]=entry;
      saveData();
    }
    render();
    return result;
  };
  const previousUpdateUI=updateUI;
  updateUI=function(){previousUpdateUI.apply(this,arguments);render();};
  render();
})();


/* MANDARIN GO — atelier dédié à la compréhension orale */
(function addListeningWorkshop(){
  if(document.getElementById("mg-listening-panel"))return;
  const panel=document.createElement("section");
  panel.id="mg-listening-panel";
  panel.className="feature-panel";
  panel.innerHTML="<h3>🎧 Compréhension orale</h3><p class='feature-hint'>Écoute un mot en mandarin, puis retrouve sa signification. Tu peux réécouter autant de fois que nécessaire.</p><button id='mg-listening-start' type='button'>Commencer l'écoute</button><p class='feature-hint' id='mg-listening-status' aria-live='polite'></p>";
  const dashboard=document.getElementById("mg-learning-dashboard");
  const profile=document.getElementById("profile-screen");
  if(dashboard)dashboard.append(panel);else if(profile)profile.append(panel);else return;
  const css=document.createElement("style");
  css.textContent=".mg-listen-backdrop{position:fixed;inset:0;z-index:10003;display:grid;place-items:center;padding:16px;background:#020914ed}.mg-listen-card{width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:22px;border:1px solid #315779;border-radius:20px;background:#102541;color:#eaf2ff;box-shadow:0 24px 80px #0009}.mg-listen-card h2{font-size:clamp(25px,6vw,34px)}.mg-listen-choice{display:block;width:100%;margin:8px 0;padding:12px;text-align:left;border:1px solid #365779;border-radius:10px;background:#173554;color:#eaf2ff;cursor:pointer}.mg-listen-choice:disabled{opacity:.85}.mg-listen-feedback{min-height:44px;margin:12px 0;padding:11px;border-radius:10px;background:#091b30;color:#c7dbf4;font-size:13px;line-height:1.5}.mg-listen-actions{display:flex;gap:8px;flex-wrap:wrap}.mg-listen-actions button{padding:10px 14px;border:0;border-radius:10px;background:#398bfa;color:white;font-weight:900}";
  document.head.append(css);
  const start=document.getElementById("mg-listening-start");
  const status=document.getElementById("mg-listening-status");
  let overlay=null,session=[],index=0,score=0,locked=false;
  function availableWords(){
    return themes.filter((theme,i)=>typeof isThemeUnlocked!=="function"||isThemeUnlocked(i))
      .flatMap(theme=>theme.words.map(w=>({han:w[0],pinyin:w[1],meaning:w[2],note:w[3]})));
  }
  function play(word){
    if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){
      status.textContent="La lecture audio n'est pas prise en charge par ce navigateur.";
      return;
    }
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(word);
    utterance.lang="zh-CN";utterance.rate=.72;
    speechSynthesis.speak(utterance);
  }
  function open(){
    const bank=availableWords();
    if(bank.length<3){status.textContent="Débloque d'abord quelques mots pour accéder à cet entraînement.";return;}
    session=(typeof shuffle==="function"?shuffle(bank.slice()):bank.slice().sort(()=>Math.random()-.5)).slice(0,6);
    index=0;score=0;locked=false;
    overlay=document.createElement("div");overlay.className="mg-listen-backdrop";
    overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");
    const card=document.createElement("div");card.className="mg-listen-card";overlay.append(card);document.body.append(overlay);
    render();
  }
  function render(){
    locked=false;
    const card=overlay.querySelector(".mg-listen-card"),word=session[index];
    card.replaceChildren();
    const kicker=document.createElement("p");kicker.className="feature-hint";kicker.textContent="ÉCOUTE · "+(index+1)+"/"+session.length;
    const title=document.createElement("h2");title.textContent="Quel mot viens-tu d'entendre ?";
    const listen=document.createElement("button");listen.className="mg-listen-choice";listen.textContent="🔊 Écouter le mot";listen.addEventListener("click",()=>play(word.han));
    const hint=document.createElement("p");hint.className="feature-hint";hint.textContent="Essaie d'abord sans regarder les caractères chinois.";
    const choices=document.createElement("div"),feedback=document.createElement("div");feedback.className="mg-listen-feedback";feedback.setAttribute("aria-live","polite");feedback.textContent="Écoute puis sélectionne la bonne signification.";
    const actions=document.createElement("div");actions.className="mg-listen-actions";
    const next=document.createElement("button");next.textContent=index===session.length-1?"Voir le résultat":"Continuer";next.disabled=true;
    const close=document.createElement("button");close.textContent="Quitter";close.addEventListener("click",()=>{speechSynthesis?.cancel?.();overlay.remove();overlay=null;});
    const options=(typeof shuffle==="function"?shuffle([word,...session.filter(x=>x.han!==word.han)].slice(0,3)): [word,...session.filter(x=>x.han!==word.han)].slice(0,3));
    options.forEach(option=>{
      const button=document.createElement("button");button.className="mg-listen-choice";button.textContent=option.meaning;
      button.addEventListener("click",()=>{
        if(locked)return;locked=true;
        const correct=option.han===word.han;if(correct)score++;
        [...choices.children].forEach(b=>{b.disabled=true;if(b.textContent===word.meaning)b.style.borderColor="#58d6a5";});
        if(!correct)button.style.borderColor="#ff9d9d";
        feedback.textContent=(correct?"Bonne réponse ! ":"Pas tout à fait. La bonne réponse est « "+word.meaning+" ». ")+word.han+" se prononce "+word.pinyin+". "+word.note;
        if(!data.analytics||typeof data.analytics!=="object")data.analytics={};
        data.analytics.listening=data.analytics.listening||{attempts:0,correct:0};
        data.analytics.listening.attempts++;
        if(correct)data.analytics.listening.correct++;
        if(typeof recordSkill==="function")recordSkill("listening");
        saveData();next.disabled=false;
      });
      choices.append(button);
    });
    next.addEventListener("click",()=>{
      index++;
      if(index<session.length){render();return;}
      card.replaceChildren();
      const result=document.createElement("h2");result.textContent=score+"/"+session.length+" bonnes réponses";
      const message=document.createElement("p");message.textContent=score>=5?"Très bonne écoute ! Continue à pratiquer pour mémoriser les sons.": "Bon entraînement. Réécoute les mots manqués et réessaie plus tard.";
      const done=document.createElement("button");done.textContent="Terminer";done.addEventListener("click",()=>{overlay.remove();overlay=null;status.textContent="Dernier résultat : "+score+"/"+session.length+" · Tu peux refaire un entraînement quand tu veux.";});
      card.append(result,message,done);
    });
    actions.append(next,close);
    card.append(kicker,title,listen,hint,choices,feedback,actions);
    play(word.han);
  }
  start.addEventListener("click",open);
})();


/* MANDARIN GO — dictée de caractères chinois */
(function addChineseDictation(){
  if(document.getElementById("mg-dictation-panel"))return;
  const panel=document.createElement("section");
  panel.id="mg-dictation-panel";panel.className="feature-panel";
  panel.innerHTML="<h3>📝 Dictée de chinois</h3><p class='feature-hint'>Écoute un mot, puis écris les caractères chinois que tu entends. Le pinyin et la traduction t'aideront à comprendre tes erreurs.</p><button id='mg-dictation-start' type='button'>Commencer la dictée</button><p class='feature-hint' id='mg-dictation-summary' aria-live='polite'></p>";
  const dashboard=document.getElementById("mg-learning-dashboard"),profile=document.getElementById("profile-screen");
  if(dashboard)dashboard.append(panel);else if(profile)profile.append(panel);else return;
  const css=document.createElement("style");
  css.textContent=".mg-dict-backdrop{position:fixed;inset:0;z-index:10004;display:grid;place-items:center;padding:16px;background:#020914ed}.mg-dict-card{width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:22px;border:1px solid #315779;border-radius:20px;background:#102541;color:#eaf2ff;box-shadow:0 24px 80px #0009}.mg-dict-card h2{font-size:clamp(25px,6vw,34px)}.mg-dict-input{box-sizing:border-box;width:100%;padding:13px;border:1px solid #47709a;border-radius:10px;background:#091b30;color:#fff;font-size:23px;text-align:center}.mg-dict-btn{margin:8px 6px 8px 0;padding:11px 15px;border:0;border-radius:10px;background:#398bfa;color:white;font-weight:900}.mg-dict-feedback{min-height:44px;margin:12px 0;padding:11px;border-radius:10px;background:#091b30;color:#c7dbf4;font-size:13px;line-height:1.5}";
  document.head.append(css);
  const start=document.getElementById("mg-dictation-start"),summary=document.getElementById("mg-dictation-summary");
  let overlay=null,session=[],index=0,score=0,locked=false;
  function play(han){
    if(!("speechSynthesis" in window)){summary.textContent="La lecture audio n'est pas disponible sur ce navigateur.";return;}
    speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(han);u.lang="zh-CN";u.rate=.7;speechSynthesis.speak(u);
  }
  function open(){
    const bank=themes.filter((theme,i)=>typeof isThemeUnlocked!=="function"||isThemeUnlocked(i)).flatMap(t=>t.words.map(w=>({han:w[0],pinyin:w[1],meaning:w[2],note:w[3]})));
    if(!bank.length){summary.textContent="Débloque une leçon pour commencer la dictée.";return;}
    session=(typeof shuffle==="function"?shuffle(bank.slice()):bank.slice().sort(()=>Math.random()-.5)).slice(0,5);
    index=0;score=0;overlay=document.createElement("div");overlay.className="mg-dict-backdrop";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");
    const card=document.createElement("div");card.className="mg-dict-card";overlay.append(card);document.body.append(overlay);render();
  }
  function render(){
    locked=false;const word=session[index],card=overlay.querySelector(".mg-dict-card");card.replaceChildren();
    const label=document.createElement("p");label.className="feature-hint";label.textContent="DICTÉE · "+(index+1)+"/"+session.length;
    const title=document.createElement("h2");title.textContent="Écris ce que tu entends";
    const listen=document.createElement("button");listen.className="mg-dict-btn";listen.textContent="🔊 Réécouter";listen.addEventListener("click",()=>play(word.han));
    const input=document.createElement("input");input.className="mg-dict-input";input.lang="zh-CN";input.autocomplete="off";input.placeholder="Écris les caractères chinois";input.setAttribute("aria-label","Réponse en caractères chinois");
    const hint=document.createElement("p");hint.className="feature-hint";hint.textContent="Traduction : "+word.meaning;
    const feedback=document.createElement("div");feedback.className="mg-dict-feedback";feedback.setAttribute("aria-live","polite");feedback.textContent="Écoute le mot puis saisis ta réponse.";
    const validate=document.createElement("button");validate.className="mg-dict-btn";validate.textContent="Vérifier";
    const next=document.createElement("button");next.className="mg-dict-btn";next.textContent=index===session.length-1?"Voir le résultat":"Mot suivant";next.hidden=true;
    const close=document.createElement("button");close.className="mg-dict-btn";close.textContent="Quitter";close.addEventListener("click",()=>{speechSynthesis?.cancel?.();overlay.remove();overlay=null;});
    validate.addEventListener("click",()=>{
      if(locked)return;const answer=input.value.replace(/\s/g,"").trim();if(!answer){feedback.textContent="Écris d'abord ta réponse.";return;}
      locked=true;const correct=answer===word.han;if(correct)score++;
      feedback.textContent=(correct?"Bonne réponse ! ":"La bonne réponse est « "+word.han+" ». ")+word.pinyin+" signifie « "+word.meaning+" ». "+word.note;
      if(typeof recordSkill==="function")recordSkill("writing");
      if(!correct){if(!data.analytics||typeof data.analytics!=="object")data.analytics={};data.analytics.dictationErrors=(Number(data.analytics.dictationErrors)||0)+1;}
      saveData();input.disabled=true;validate.disabled=true;next.hidden=false;
    });
    next.addEventListener("click",()=>{
      index++;if(index<session.length){render();return;}
      card.replaceChildren();const result=document.createElement("h2");result.textContent=score+"/"+session.length+" mots correctement écrits";
      const message=document.createElement("p");message.textContent=score>=4?"Très bonne dictée !":"Continue à associer les sons aux caractères. Réécoute les mots manqués.";
      const done=document.createElement("button");done.className="mg-dict-btn";done.textContent="Terminer";done.addEventListener("click",()=>{overlay.remove();overlay=null;summary.textContent="Dernier résultat : "+score+"/"+session.length+" · Erreurs de dictée enregistrées pour guider tes révisions.";});
      card.append(result,message,done);
    });
    card.append(label,title,listen,hint,input,feedback,validate,next,close);play(word.han);input.focus();
  }
  start.addEventListener("click",open);
})();


/* MANDARIN GO — dialogues guidés en situations quotidiennes */
(function addGuidedDialogues(){
  if(document.getElementById("mg-dialogue-panel"))return;
  const panel=document.createElement("section");panel.id="mg-dialogue-panel";panel.className="feature-panel";
  panel.innerHTML="<h3>💬 Dialogues pratiques</h3><p class='feature-hint'>Entraîne-toi dans de petites situations de la vie quotidienne et choisis la réponse chinoise la plus adaptée.</p><button id='mg-dialogue-start' type='button'>Lancer un dialogue</button><p class='feature-hint' id='mg-dialogue-summary' aria-live='polite'></p>";
  const dashboard=document.getElementById("mg-learning-dashboard"),profile=document.getElementById("profile-screen");
  if(dashboard)dashboard.append(panel);else if(profile)profile.append(panel);else return;
  const css=document.createElement("style");
  css.textContent=".mg-dialog-backdrop{position:fixed;inset:0;z-index:10005;display:grid;place-items:center;padding:16px;background:#020914ed}.mg-dialog-card{width:min(560px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:22px;border:1px solid #315779;border-radius:20px;background:#102541;color:#eaf2ff;box-shadow:0 24px 80px #0009}.mg-dialog-card h2{font-size:clamp(24px,6vw,32px)}.mg-dialog-line{padding:14px;border-radius:12px;background:#091b30;color:#d9eaff;line-height:1.6}.mg-dialog-option{display:block;width:100%;margin:8px 0;padding:12px;text-align:left;border:1px solid #365779;border-radius:10px;background:#173554;color:#eaf2ff;cursor:pointer}.mg-dialog-option:disabled{opacity:.85}.mg-dialog-feedback{min-height:44px;margin:12px 0;padding:11px;border-radius:10px;background:#091b30;color:#c7dbf4;font-size:13px;line-height:1.5}.mg-dialog-next{padding:11px 15px;border:0;border-radius:10px;background:#398bfa;color:white;font-weight:900}";
  document.head.append(css);
  const scenarios=[
    {title:"Faire connaissance",goal:"Saluer quelqu'un et dire son nom.",turns:[
      {speaker:"Ami",line:"你好！",translation:"Bonjour !",options:[{text:"你好！",han:"你好！",why:"你好 (Nǐ hǎo) signifie « bonjour »."},{text:"谢谢！",han:"谢谢！",why:"谢谢 signifie « merci »."},{text:"再见！",han:"再见！",why:"再见 signifie « au revoir »."}],answer:0},
      {speaker:"Ami",line:"你叫什么名字？",translation:"Comment t'appelles-tu ?",options:[{text:"我叫安娜。",han:"我叫安娜。",why:"我叫… (Wǒ jiào…) signifie « Je m'appelle… »."},{text:"我很好。",han:"我很好。",why:"我很好 signifie « Je vais bien »."},{text:"再见。",han:"再见。",why:"再见 signifie « au revoir »."}],answer:0},
      {speaker:"Ami",line:"很高兴认识你！",translation:"Ravi de te rencontrer !",options:[{text:"我也是！",han:"我也是！",why:"我也是 (Wǒ yě shì) signifie « Moi aussi ! »."},{text:"我不喝水。",han:"我不喝水。",why:"Cette phrase signifie « Je ne bois pas d'eau »."},{text:"多少钱？",han:"多少钱？",why:"Cette question signifie « Combien ça coûte ? »."}],answer:0}
    ]},
    {title:"Au restaurant",goal:"Commander poliment une boisson.",turns:[
      {speaker:"Serveur",line:"您好！您想喝什么？",translation:"Bonjour ! Que souhaitez-vous boire ?",options:[{text:"我想喝水。",han:"我想喝水。",why:"我想喝… signifie « Je voudrais boire… »."},{text:"我叫小明。",han:"我叫小明。",why:"Cela signifie « Je m'appelle Xiaoming »."},{text:"我去学校。",han:"我去学校。",why:"Cela signifie « Je vais à l'école »."}],answer:0},
      {speaker:"Serveur",line:"好的。还要别的吗？",translation:"D'accord. Autre chose ?",options:[{text:"不要了，谢谢。",han:"不要了，谢谢。",why:"不要了，谢谢 signifie « Non merci, ce sera tout »."},{text:"我不认识你。",han:"我不认识你。",why:"Cela signifie « Je ne te connais pas »."},{text:"今天星期一。",han:"今天星期一。",why:"Cela signifie « Aujourd'hui, nous sommes lundi »."}],answer:0},
      {speaker:"Serveur",line:"一共十块钱。",translation:"Cela fait dix yuans au total.",options:[{text:"谢谢！",han:"谢谢！",why:"谢谢 (Xièxie) signifie « merci »."},{text:"早上好！",han:"早上好！",why:"早上好 signifie « bonjour » le matin."},{text:"我叫小红。",han:"我叫小红。",why:"Cela signifie « Je m'appelle Xiaohong »."}],answer:0}
    ]}
  ];
  const start=document.getElementById("mg-dialogue-start"),summary=document.getElementById("mg-dialogue-summary");
  let overlay=null,scenario=null,index=0,score=0,locked=false;
  function speak(han){if(!("speechSynthesis" in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(han);u.lang="zh-CN";u.rate=.78;speechSynthesis.speak(u);}
  function open(){
    scenario=scenarios[Math.floor(Math.random()*scenarios.length)];index=0;score=0;
    overlay=document.createElement("div");overlay.className="mg-dialog-backdrop";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");
    const card=document.createElement("div");card.className="mg-dialog-card";overlay.append(card);document.body.append(overlay);render();
  }
  function render(){
    locked=false;const turn=scenario.turns[index],card=overlay.querySelector(".mg-dialog-card");card.replaceChildren();
    const label=document.createElement("p");label.className="feature-hint";label.textContent="DIALOGUE · "+scenario.title+" · "+(index+1)+"/"+scenario.turns.length;
    const title=document.createElement("h2");title.textContent=scenario.goal;
    const line=document.createElement("div");line.className="mg-dialog-line";line.textContent=turn.speaker+" : "+turn.line+"  —  "+turn.translation;
    const listen=document.createElement("button");listen.className="mg-dialog-option";listen.textContent="🔊 Écouter la phrase";listen.addEventListener("click",()=>speak(turn.line));
    const prompt=document.createElement("p");prompt.textContent="Que répondrais-tu ?";
    const choices=document.createElement("div"),feedback=document.createElement("div");feedback.className="mg-dialog-feedback";feedback.setAttribute("aria-live","polite");feedback.textContent="Choisis la réponse la plus adaptée.";
    const next=document.createElement("button");next.className="mg-dialog-next";next.textContent=index===scenario.turns.length-1?"Voir le résultat":"Continuer";next.disabled=true;
    const quit=document.createElement("button");quit.className="mg-dialog-option";quit.textContent="Quitter le dialogue";quit.addEventListener("click",()=>{speechSynthesis?.cancel?.();overlay.remove();overlay=null;});
    turn.options.forEach((option,i)=>{
      const b=document.createElement("button");b.className="mg-dialog-option";b.textContent=option.text;
      b.addEventListener("click",()=>{
        if(locked)return;locked=true;const correct=i===turn.answer;if(correct)score++;
        [...choices.children].forEach((el,j)=>{el.disabled=true;if(j===turn.answer)el.style.borderColor="#58d6a5";});
        if(!correct)b.style.borderColor="#ff9d9d";
        feedback.textContent=(correct?"Bonne réponse ! ":"Pas tout à fait. La réponse attendue est « "+turn.options[turn.answer].text+" ». ")+option.why;
        if(typeof recordSkill==="function")recordSkill("speaking");saveData();next.disabled=false;
      });choices.append(b);
    });
    next.addEventListener("click",()=>{
      index++;if(index<scenario.turns.length){render();return;}
      card.replaceChildren();const result=document.createElement("h2");result.textContent=score+"/"+scenario.turns.length+" réponses adaptées";
      const message=document.createElement("p");message.textContent=score===scenario.turns.length?"Excellent ! Tu as suivi le dialogue avec succès.":"Relis les explications, puis rejoue le dialogue pour mémoriser les expressions.";
      const done=document.createElement("button");done.className="mg-dialog-next";done.textContent="Terminer";done.addEventListener("click",()=>{overlay.remove();overlay=null;summary.textContent="Dernier dialogue : "+scenario.title+" · "+score+"/"+scenario.turns.length+". Tu peux recommencer pour t'entraîner.";});
      card.append(result,message,done);
    });
    card.append(label,title,line,listen,prompt,choices,feedback,next,quit);
  }
  start.addEventListener("click",open);
})();
