/* =========================================================
   MANDARIN GO — Application + Supabase
   ========================================================= */

const SUPABASE_URL = "https://nlvqbkquceubldwogtha.supabase.co";
const SUPABASE_KEY = "sb_publishable_zytvbKFv53jm9jVEnu8X2Q_wVs21p3O";

if (!window.supabase) {
  alert("Impossible de charger Supabase. Vérifie ta connexion Internet.");
  throw new Error("Supabase JS non chargé.");
}

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

/* -------------------- DONNÉES -------------------- */

const themes = [
  {id:"salutations",title:"Salutations",emoji:"👋",description:"Apprends à saluer et à remercier.",words:[
    ["你好","Nǐ hǎo","Bonjour","Une façon courante de saluer quelqu'un."],
    ["谢谢","Xièxie","Merci","Pour remercier une personne."],
    ["再见","Zàijiàn","Au revoir","Pour dire au revoir."],
    ["早上好","Zǎoshang hǎo","Bonjour (le matin)","Une salutation utilisée le matin."],
    ["晚安","Wǎn'ān","Bonne nuit","Pour souhaiter une bonne nuit."]
  ]},
  {id:"nombres",title:"Les nombres",emoji:"🔢",description:"Découvre les chiffres chinois.",words:[
    ["一","Yī","Un","Le chiffre un."],["二","Èr","Deux","Le chiffre deux."],
    ["三","Sān","Trois","Le chiffre trois."],["四","Sì","Quatre","Le chiffre quatre."],
    ["五","Wǔ","Cinq","Le chiffre cinq."]
  ]},
  {id:"famille",title:"La famille",emoji:"👨‍👩‍👧",description:"Apprends à parler de ta famille.",words:[
    ["妈妈","Māma","Maman","Le mot pour désigner sa maman."],
    ["爸爸","Bàba","Papa","Le mot pour désigner son papa."],
    ["哥哥","Gēge","Grand frère","Un frère plus âgé."],
    ["姐姐","Jiějie","Grande sœur","Une sœur plus âgée."],
    ["家","Jiā","Maison / famille","Peut désigner la maison ou la famille."]
  ]},
  {id:"nourriture",title:"La nourriture",emoji:"🥢",description:"Découvre le vocabulaire des repas.",words:[
    ["米饭","Mǐfàn","Riz cuit","Un aliment très courant."],
    ["水","Shuǐ","Eau","Pour demander de l'eau."],
    ["茶","Chá","Thé","Une boisson populaire."],
    ["苹果","Píngguǒ","Pomme","Le fruit : pomme."],
    ["面条","Miàntiáo","Nouilles","Un plat à base de nouilles."]
  ]},
  {id:"ecole",title:"L'école",emoji:"🎒",description:"Apprends les mots de la classe.",words:[
    ["学校","Xuéxiào","École","Le lieu où l'on étudie."],
    ["老师","Lǎoshī","Professeur","Une personne qui enseigne."],
    ["学生","Xuésheng","Élève","Une personne qui apprend."],
    ["书","Shū","Livre","Un livre."],["笔","Bǐ","Stylo","Un instrument pour écrire."]
  ]},
  {id:"couleurs",title:"Les couleurs",emoji:"🎨",description:"Découvre les couleurs en chinois.",words:[
    ["红色","Hóngsè","Rouge","La couleur rouge."],
    ["蓝色","Lánsè","Bleu","La couleur bleue."],
    ["绿色","Lǜsè","Vert","La couleur verte."],
    ["黄色","Huángsè","Jaune","La couleur jaune."],
    ["白色","Báisè","Blanc","La couleur blanche."]
  ]}
];

const defaultData = {
  xp:0,gems:0,streak:0,lessons:[],learned:[],
  dailyXP:0,lastDay:"",name:"Explorateur",
  avatar:"🐼",companion:"🐼",badges:[]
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
  } catch(e) {
    console.warn("Données locales illisibles :",e);
  }

  const d = {
    ...defaultData,
    ...(saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {})
  };

  if (!Array.isArray(d.lessons)) d.lessons=[];
  if (!Array.isArray(d.learned)) d.learned=[];
  if (!Array.isArray(d.badges)) d.badges=[];
  ["xp","gems","streak","dailyXP"].forEach(k=>{
    if (typeof d[k] !== "number") d[k]=0;
  });
  if (typeof d.name !== "string") d.name="Explorateur";
  if (typeof d.avatar !== "string") d.avatar="🐼";
  if (typeof d.companion !== "string") d.companion="🐼";
  if (typeof d.lastDay !== "string") d.lastDay="";
  return d;
}

let data = loadData();
let currentUser = null;
let currentRole = "student";
let currentClass = null;
let currentTheme = null;
let wordIndex=0,questionIndex=0,correctAnswers=0,answered=false,earnedXP=0;
let memoryPairs=[],memorySelected=[],memoryMatched=0,memoryLocked=false;
let syncTimer=null;
let revealObserver=null;

const $ = id => document.getElementById(id);

/* -------------------- SAUVEGARDE -------------------- */

function saveData(){
  const localKey=currentUser
    ? `mandarinGoData_${currentUser.id}`
    : "mandarinGoData";
  localStorage.setItem(localKey,JSON.stringify(data));

  if(!currentUser) return;

  const userId=currentUser.id;
  const progressSnapshot=JSON.parse(JSON.stringify(data));
  clearTimeout(syncTimer);
  syncTimer=setTimeout(async()=>{
    const {error}=await db.from("student_progress").upsert({
      student_id:userId,
      data:progressSnapshot,
      updated_at:new Date().toISOString()
    },{onConflict:"student_id"});

    if(error) console.warn("Synchronisation :",error.message);
  },700);
}

async function loadCloudProgress(){
  const userId=currentUser.id;
  const {data:row,error}=await db
    .from("student_progress")
    .select("data")
    .eq("student_id",userId)
    .maybeSingle();

  if(error) throw error;

  const accountKey=`mandarinGoData_${userId}`;

  if(row && row.data && typeof row.data==="object"){
    data={
      ...defaultData,
      ...row.data
    };
  }else{
    // Chaque compte possède son propre cache local.
    let savedForAccount=null;
    try{
      savedForAccount=JSON.parse(localStorage.getItem(accountKey)||"null");
    }catch(e){
      console.warn("Cache local du compte illisible :",e);
    }

    // Ancienne progression : importée une seule fois sur cet appareil.
    if(savedForAccount && typeof savedForAccount==="object"){
      data={...defaultData,...savedForAccount};
    }else if(localStorage.getItem("mandarinGoLegacyImported")!=="yes"){
      data=loadData();
      localStorage.setItem("mandarinGoLegacyImported","yes");
    }else{
      data={...defaultData};
    }

    const {error:insertError}=await db.from("student_progress").insert({
      student_id:userId,
      data:data
    });
    if(insertError) throw insertError;
  }

  if(!Array.isArray(data.lessons)) data.lessons=[];
  if(!Array.isArray(data.learned)) data.learned=[];
  if(!Array.isArray(data.badges)) data.badges=[];
  ["xp","gems","streak","dailyXP"].forEach(key=>{
    if(typeof data[key]!=="number") data[key]=0;
  });
  if(typeof data.name!=="string") data.name="Explorateur";
  if(typeof data.avatar!=="string") data.avatar="🐼";
  if(typeof data.companion!=="string") data.companion="🐼";
  if(typeof data.lastDay!=="string") data.lastDay="";

  localStorage.setItem(accountKey,JSON.stringify(data));
}

/* -------------------- AUTHENTIFICATION -------------------- */

function createAuthInterface(){
  const style=document.createElement("style");
  style.textContent=`
    #auth-gate{position:fixed;inset:0;z-index:10000;background:#071326;
      display:none;align-items:center;justify-content:center;padding:22px;
      overflow:auto;font-family:Nunito,sans-serif;color:#eef5ff}
    #auth-gate.visible{display:flex}
    .auth-box{width:min(440px,100%);background:#102541;border:1px solid #294666;
      border-radius:25px;padding:30px;box-shadow:0 25px 80px #0007}
    .auth-logo{text-align:center;font-size:48px;margin-bottom:8px}
    .auth-box h2{text-align:center;margin:5px 0 8px;font-size:27px}
    .auth-sub{text-align:center;color:#a8bdd5;margin:0 0 22px}
    .auth-tabs{display:flex;gap:8px;margin-bottom:20px}
    .auth-tabs button{flex:1;padding:11px;border:1px solid #355477;border-radius:12px;
      color:#dceaff;background:#183454;font-weight:800;cursor:pointer}
    .auth-tabs button.active{background:#398bfa;border-color:#398bfa;color:white}
    .auth-box label{display:block;font-weight:800;margin:13px 0 6px}
    .auth-box input{width:100%;padding:13px 14px;border:1px solid #365577;
      border-radius:12px;background:#091b30;color:white;font:inherit;box-sizing:border-box}
    .auth-submit{width:100%;border:0;border-radius:13px;padding:14px;margin-top:20px;
      background:#398bfa;color:white;font:900 16px Nunito;cursor:pointer}
    .auth-switch{width:100%;margin-top:13px;background:none;border:0;color:#9fcaff;
      cursor:pointer;font:700 14px Nunito}
    .auth-error{min-height:20px;color:#ff9e9e;font-size:13px;margin-top:12px}
    .auth-link{display:block;width:100%;margin-top:12px;background:none;border:0;
      color:#9fcaff;text-decoration:underline;cursor:pointer;font:700 13px Nunito}
    .auth-success{color:#8ee6b0;font-size:13px;line-height:1.5;margin-top:12px}
    .auth-note{font-size:12px;line-height:1.5;color:#9db2cb;margin-top:18px}
    .auth-hidden{display:none!important}
    #teacher-screen{display:none}
    #teacher-screen.active{display:block}
    .teacher-panel{background:#102541;border:1px solid #294666;border-radius:20px;
      padding:22px;margin:18px 0}
    .teacher-panel input{padding:12px;border-radius:10px;border:1px solid #365577;
      background:#091b30;color:white;font:inherit;max-width:100%}
    .teacher-panel button{padding:11px 15px;border:0;border-radius:10px;
      background:#398bfa;color:white;font-weight:800;cursor:pointer;margin:5px}
    .teacher-class{padding:14px;margin:10px 0;border:1px solid #365577;border-radius:12px}
    .teacher-student{display:flex;justify-content:space-between;align-items:center;gap:12px;
      padding:10px;border-bottom:1px solid #294666}
    .creator-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
    .creator-stats .teacher-panel{margin:0;text-align:center}
    .creator-stats strong{font-size:26px;color:#8fc2ff}
    #creator-users select:disabled{opacity:.65}
  `;
  document.head.appendChild(style);

  const gate=document.createElement("div");
  gate.id="auth-gate";
  gate.innerHTML=`
    <div class="auth-box">
      <div class="auth-logo">🐼</div>
      <h2>Bienvenue sur MANDARIN GO</h2>
      <p class="auth-sub">Connecte-toi pour retrouver ta progression.</p>
      <div class="auth-tabs" id="auth-tabs">
        <button id="auth-login-tab" class="active">Connexion</button>
        <button id="auth-signup-tab">Créer un compte</button>
      </div>
      <form id="auth-form">
        <div id="auth-name-wrap" class="auth-hidden">
          <label for="auth-name">Ton prénom ou pseudo</label>
          <input id="auth-name" maxlength="24" autocomplete="nickname" placeholder="Ex. Panda42">
        </div>
        <label for="auth-email">Adresse e-mail</label>
        <input id="auth-email" type="email" required autocomplete="email" placeholder="eleve@exemple.fr">
        <label for="auth-password">Mot de passe</label>
        <input id="auth-password" type="password" required minlength="6"
          autocomplete="current-password" placeholder="6 caractères minimum">
        <button class="auth-submit" id="auth-submit" type="submit">Se connecter</button>
      </form>
      <button id="auth-forgot" class="auth-link" type="button">Mot de passe oublié ?</button>
      <form id="auth-recovery-form" class="auth-hidden">
        <label for="auth-new-password">Nouveau mot de passe</label>
        <input id="auth-new-password" type="password" required minlength="6"
          autocomplete="new-password" placeholder="6 caractères minimum">
        <button class="auth-submit" type="submit">Enregistrer le nouveau mot de passe</button>
      </form>
      <button id="auth-class-toggle" class="auth-switch">J'ai un code de classe</button>
      <div id="auth-class-wrap" class="auth-hidden">
        <label for="auth-class-code">Code de classe</label>
        <input id="auth-class-code" maxlength="20" placeholder="Ex. CHINOIS2026">
      </div>
      <div id="auth-error" class="auth-error" role="alert"></div>
      <p class="auth-note">Pour protéger les élèves, utilise un pseudo plutôt que des informations personnelles inutiles.</p>
    </div>`;
  document.body.appendChild(gate);

  let mode="login";
  let showClass=false;

  const loginTab=$("auth-login-tab");
  const signupTab=$("auth-signup-tab");
  const nameWrap=$("auth-name-wrap");
  const classWrap=$("auth-class-wrap");
  const classToggle=$("auth-class-toggle");

  function updateAuthMode(){
    const signup=mode==="signup";
    loginTab.classList.toggle("active",!signup);
    signupTab.classList.toggle("active",signup);
    nameWrap.classList.toggle("auth-hidden",!signup);
    $("auth-forgot").classList.toggle("auth-hidden",signup);
    $("auth-submit").textContent=signup?"Créer mon compte":"Se connecter";
    $("auth-password").autocomplete=signup?"new-password":"current-password";
    $("auth-error").textContent="";
  }

  loginTab.addEventListener("click",()=>{mode="login";updateAuthMode();});
  signupTab.addEventListener("click",()=>{mode="signup";updateAuthMode();});

  $("auth-forgot").addEventListener("click",async()=>{
    const email=$("auth-email").value.trim();
    const errorBox=$("auth-error");
    errorBox.textContent="";
    if(!email){
      errorBox.textContent="Entre d'abord ton adresse e-mail.";
      $("auth-email").focus();
      return;
    }
    const button=$("auth-forgot");
    button.disabled=true;
    button.textContent="Envoi en cours...";
    try{
      const redirectTo=window.location.origin+window.location.pathname;
      const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo});
      if(error) throw error;
      errorBox.className="auth-success";
      errorBox.textContent="Si un compte correspond à cette adresse, un e-mail de réinitialisation vient d'être envoyé. Vérifie aussi tes courriers indésirables.";
    }catch(error){
      errorBox.className="auth-error";
      errorBox.textContent=translateAuthError(error.message);
    }finally{
      button.disabled=false;
      button.textContent="Mot de passe oublié ?";
    }
  });

  $("auth-recovery-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const password=$("auth-new-password").value;
    const errorBox=$("auth-error");
    const button=$("auth-recovery-form").querySelector("button");
    errorBox.className="auth-error";
    errorBox.textContent="";
    button.disabled=true;
    button.textContent="Enregistrement...";
    try{
      const {error}=await db.auth.updateUser({password});
      if(error) throw error;
      $("auth-recovery-form").classList.add("auth-hidden");
      $("auth-form").classList.remove("auth-hidden");
      $("auth-forgot").classList.remove("auth-hidden");
      $("auth-tabs").classList.remove("auth-hidden");
      $("auth-class-toggle").classList.remove("auth-hidden");
      $("auth-class-wrap").classList.add("auth-hidden");
      errorBox.className="auth-success";
      errorBox.textContent="Ton mot de passe a été modifié. Tu peux maintenant te connecter.";
      $("auth-password").value="";
      $("auth-new-password").value="";
      history.replaceState(null,"",window.location.pathname+window.location.search);
    }catch(error){
      errorBox.textContent=translateAuthError(error.message);
    }finally{
      button.disabled=false;
      button.textContent="Enregistrer le nouveau mot de passe";
    }
  });

  classToggle.addEventListener("click",()=>{
    showClass=!showClass;
    classWrap.classList.toggle("auth-hidden",!showClass);
  });

  $("auth-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const email=$("auth-email").value.trim();
    const password=$("auth-password").value;
    const displayName=$("auth-name").value.trim()||"Élève";
    const button=$("auth-submit");
    const errorBox=$("auth-error");
    button.disabled=true;
    button.textContent="Chargement...";
    errorBox.textContent="";

    try{
      let result;

      if(mode==="signup"){
        result=await db.auth.signUp({
          email,password,
          options:{data:{display_name:displayName}}
        });
      }else{
        result=await db.auth.signInWithPassword({email,password});
      }

      if(result.error) throw result.error;

      if(!result.data.session){
        errorBox.textContent="Compte créé ! Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.";
        mode="login";
        updateAuthMode();
        return;
      }

      await enterApplication(result.data.user);

      if(showClass && $("auth-class-code").value.trim()){
        await joinClass($("auth-class-code").value.trim());
      }
    }catch(error){
      errorBox.textContent=translateAuthError(error.message);
    }finally{
      button.disabled=false;
      button.textContent=mode==="signup"?"Créer mon compte":"Se connecter";
    }
  });
}

function translateAuthError(message){
  const m=(message||"").toLowerCase();
  if(m.includes("invalid login")) return "Adresse e-mail ou mot de passe incorrect.";
  if(m.includes("already registered")) return "Cette adresse e-mail possède déjà un compte.";
  if(m.includes("password")) return "Le mot de passe doit contenir au moins 6 caractères.";
  if(m.includes("email")) return "Vérifie ton adresse e-mail.";
  return message||"Une erreur est survenue. Réessaie.";
}

async function enterApplication(user){
  currentUser=user;

  const {data:profile,error}=await db.from("profiles")
    .select("display_name,role")
    .eq("id",user.id)
    .single();

  if(error) throw error;

  currentRole=profile.role;
  if(profile.display_name) data.name=profile.display_name;

  await loadCloudProgress();

  $("auth-gate").classList.remove("visible");
  $("intro").classList.add("hide");
  $("application").classList.remove("hidden");

  removeTeacherNavigation();
  removeCreatorNavigation();

  if(currentRole==="creator"){
    addCreatorNavigation();
    showCreatorDashboard();
  }else if(currentRole==="teacher"){
    addTeacherNavigation();
    showTeacherDashboard();
  }else{
    showHome();
  }
}

async function joinClass(code){
  const {error}=await db.rpc("join_class",{p_code:code});
  if(error) throw error;
  showToast("Tu as rejoint la classe ! 🎒");
  currentClass=code;
}

async function signOut(){
  clearTimeout(syncTimer);
  const {error}=await db.auth.signOut();
  if(error){showToast(error.message);return;}
  currentUser=null;
  currentRole="student";
  currentClass=null;
  removeTeacherNavigation();
  removeCreatorNavigation();
  $("application").classList.add("hidden");
  $("intro").classList.remove("hide");
  $("auth-gate").classList.add("visible");
}

/* -------------------- ESPACE CRÉATEUR -------------------- */

function addCreatorNavigation(){
  if($("creator-nav-button")) return;
  const nav=document.createElement("button");
  nav.id="creator-nav-button";
  nav.className="profile-chip";
  nav.textContent="👑 Créateur";
  nav.style.marginLeft="8px";
  nav.addEventListener("click",showCreatorDashboard);
  const topRight=document.querySelector(".topbar-right");
  if(topRight) topRight.appendChild(nav);
}

function removeCreatorNavigation(){
  $("creator-nav-button")?.remove();
}

function ensureCreatorScreen(){
  if($("creator-screen")) return;
  const section=document.createElement("section");
  section.id="creator-screen";
  section.className="screen";
  section.innerHTML=`
    <div class="page-heading">
      <span class="eyebrow">ADMINISTRATION GÉNÉRALE</span>
      <h1>Centre de contrôle 👑</h1>
      <p class="subtitle">Gère les comptes, les classes et le suivi global de MANDARIN GO.</p>
    </div>
    <div class="creator-stats" id="creator-stats">
      <div class="teacher-panel"><strong id="creator-students-count">—</strong><p>Comptes</p></div>
      <div class="teacher-panel"><strong id="creator-teachers-count">—</strong><p>Professeurs</p></div>
      <div class="teacher-panel"><strong id="creator-classes-count">—</strong><p>Classes</p></div>
      <div class="teacher-panel"><strong id="creator-xp-total">—</strong><p>XP cumulés</p></div>
    </div>
    <div class="teacher-panel">
      <h3>Créer une classe</h3>
      <input id="new-class-name" maxlength="50" placeholder="Nom de la classe">
      <button id="create-class-button">Créer la classe</button>
    </div>
    <div class="teacher-panel">
      <h3>Toutes les classes</h3>
      <div id="creator-classes">Chargement...</div>
    </div>
    <div class="teacher-panel">
      <h3>Gestion des comptes</h3>
      <p class="auth-note">Tu peux attribuer le rôle Professeur ou Élève. Le rôle Créateur ne peut être attribué que depuis Supabase.</p>
      <div id="creator-users">Chargement...</div>
    </div>
    <button id="creator-signout" class="secondary-btn">Se déconnecter</button>`;
  document.querySelector("main").appendChild(section);
  $("create-class-button").addEventListener("click",createClass);
  $("creator-signout").addEventListener("click",signOut);
}

async function changeUserRole(userId, role){
  if(currentRole!=="creator") return;
  if(!["student","teacher"].includes(role)) return;
  const {error}=await db.rpc("set_user_role",{
    target_user:userId,
    new_role:role
  });
  if(error){
    showToast("Impossible de modifier ce rôle : "+error.message);
    return;
  }
  showToast(role==="teacher"?"Rôle Professeur attribué 🎓":"Rôle Élève attribué.");
  loadCreatorDashboard();
}

async function loadCreatorDashboard(){
  const classesTarget=$("creator-classes");
  const usersTarget=$("creator-users");
  if(!classesTarget || !usersTarget) return;
  classesTarget.textContent="Chargement...";
  usersTarget.textContent="Chargement...";

  const [classesResult,profilesResult,progressResult]=await Promise.all([
    db.from("classes").select("id,name,join_code,teacher_id,created_at").order("created_at",{ascending:false}),
    db.from("profiles").select("id,display_name,role").order("display_name"),
    db.from("student_progress").select("student_id,data")
  ]);

  const failure=classesResult.error||profilesResult.error||progressResult.error;
  if(failure){
    classesTarget.textContent="Erreur de chargement : "+failure.message;
    usersTarget.textContent="Vérifie les autorisations SQL du rôle Créateur.";
    return;
  }

  const classes=classesResult.data||[];
  const profiles=profilesResult.data||[];
  const progresses=progressResult.data||[];
  const progressByUser=new Map(progresses.map(p=>[p.student_id,p.data||{}]));
  const totalXP=progresses.reduce((sum,p)=>sum+Number(p.data?.xp||0),0);
  const teachers=profiles.filter(p=>p.role==="teacher");

  $("creator-students-count").textContent=profiles.length;
  $("creator-teachers-count").textContent=teachers.length;
  $("creator-classes-count").textContent=classes.length;
  $("creator-xp-total").textContent=totalXP.toLocaleString("fr-FR");

  classesTarget.innerHTML="";
  if(!classes.length){
    classesTarget.textContent="Aucune classe créée pour le moment.";
  }else{
    for(const classroom of classes){
      const owner=profiles.find(p=>p.id===classroom.teacher_id);
      const card=document.createElement("div");
      card.className="teacher-class";
      const title=document.createElement("h3");
      title.textContent=classroom.name;
      const details=document.createElement("p");
      details.textContent=`Code : ${classroom.join_code} · Responsable : ${owner?.display_name||"Compte inconnu"}`;
      const copy=document.createElement("button");
      copy.textContent="Copier le code";
      copy.addEventListener("click",async()=>{
        try{
          await navigator.clipboard.writeText(classroom.join_code);
          showToast("Code copié !");
        }catch(e){showToast("Copie impossible sur ce navigateur.");}
      });
      card.append(title,details,copy);
      classesTarget.appendChild(card);
    }
  }

  usersTarget.innerHTML="";
  if(!profiles.length){
    usersTarget.textContent="Aucun compte trouvé.";
    return;
  }

  profiles.forEach(profile=>{
    const row=document.createElement("div");
    row.className="teacher-student";
    const identity=document.createElement("div");
    identity.style.minWidth="0";
    const name=document.createElement("strong");
    name.textContent=profile.display_name||"Utilisateur";
    const meta=document.createElement("small");
    meta.style.display="block";
    meta.style.color="#9db2cb";
    meta.textContent=`${profile.role==="creator"?"Créateur":profile.role==="teacher"?"Professeur":"Élève"} · ${progressByUser.get(profile.id)?.xp||0} XP`;
    identity.append(name,meta);

    const actions=document.createElement("div");
    actions.style.display="flex";
    actions.style.alignItems="center";
    actions.style.gap="6px";
    const select=document.createElement("select");
    select.style.maxWidth="145px";
    select.style.padding="8px";
    select.style.borderRadius="9px";
    select.style.background="#091b30";
    select.style.color="white";
    select.style.border="1px solid #365577";
    [["student","Élève"],["teacher","Professeur"]].forEach(([value,label])=>{
      const option=document.createElement("option");
      option.value=value;
      option.textContent=label;
      select.appendChild(option);
    });
    if(profile.role==="creator"){
      select.disabled=true;
      select.title="Le rôle Créateur est protégé.";
    }else{
      select.value=profile.role;
      select.addEventListener("change",()=>changeUserRole(profile.id,select.value));
    }
    actions.appendChild(select);
    row.append(identity,actions);
    usersTarget.appendChild(row);
  });
}

function showCreatorDashboard(){
  if(currentRole!=="creator") return;
  ensureCreatorScreen();
  document.querySelectorAll(".screen").forEach(screen=>screen.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(button=>button.classList.remove("active"));
  $("creator-screen").classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});
  loadCreatorDashboard();
}

/* -------------------- ESPACE PROFESSEUR -------------------- */

function addTeacherNavigation(){
  if($("teacher-nav-button")) return;
  const nav=document.createElement("button");
  nav.id="teacher-nav-button";
  nav.className="profile-chip";
  nav.textContent="🎓 Classe";
  nav.style.marginLeft="8px";
  nav.addEventListener("click",showTeacherDashboard);
  $("topbar-profile")?.appendChild(nav);
  const topRight=document.querySelector(".topbar-right");
  if(topRight && !topRight.contains(nav)) topRight.appendChild(nav);
}

function removeTeacherNavigation(){
  $("teacher-nav-button")?.remove();
}

function ensureTeacherScreen(){
  if($("teacher-screen")) return;
  const section=document.createElement("section");
  section.id="teacher-screen";
  section.className="screen";
  section.innerHTML=`
    <div class="page-heading">
      <span class="eyebrow">ESPACE ENSEIGNANT</span>
      <h1>Mon espace classe 🎓</h1>
      <p class="subtitle">Crée une classe et suis les progrès de tes élèves.</p>
    </div>
    <div class="teacher-panel">
      <h3>Créer une classe</h3>
      <input id="new-class-name" maxlength="50" placeholder="Nom de la classe">
      <button id="create-class-button">Créer la classe</button>
    </div>
    <div class="teacher-panel">
      <h3>Mes classes</h3>
      <div id="teacher-classes">Chargement...</div>
    </div>
    <button id="teacher-signout" class="secondary-btn">Se déconnecter</button>`;
  document.querySelector("main").appendChild(section);
  $("create-class-button").addEventListener("click",createClass);
  $("teacher-signout").addEventListener("click",signOut);
}

async function createClass(){
  const name=$("new-class-name").value.trim();

  if(!name){
    showToast("Entre un nom de classe.");
    return;
  }

  const code="MG"+Math.random().toString(36).slice(2,8).toUpperCase();

  const {error}=await db.from("classes").insert({
    name:name,
    join_code:code,
    teacher_id:currentUser.id
  });

  if(error){
    showToast("Erreur : "+error.message);
    return;
  }

  $("new-class-name").value="";
  showToast("Classe créée ! Code : "+code);

  if(currentRole==="creator"){
    loadCreatorDashboard();
  }else{
    loadTeacherClasses();
  }
}

async function loadTeacherClasses(){
  const target=$("teacher-classes");
  if(!target) return;
  target.textContent="Chargement...";

  const {data:classes,error}=await db.from("classes")
    .select("id,name,join_code,created_at")
    .eq("teacher_id",currentUser.id)
    .order("created_at",{ascending:false});

  if(error){target.textContent="Erreur : "+error.message;return;}
  target.innerHTML="";

  if(!classes.length){
    target.textContent="Tu n'as pas encore créé de classe.";
    return;
  }

  classes.forEach(classroom=>{
    const card=document.createElement("div");
    card.className="teacher-class";
    const title=document.createElement("h3");
    title.textContent=classroom.name;
    const code=document.createElement("p");
    code.textContent="Code de classe : "+classroom.join_code;
    const copy=document.createElement("button");
    copy.textContent="Copier le code";
    copy.addEventListener("click",async()=>{
      try{
        await navigator.clipboard.writeText(classroom.join_code);
        showToast("Code copié !");
      }catch(e){showToast("Copie impossible sur ce navigateur.");}
    });
    card.append(title,code,copy);
    target.appendChild(card);
  });
}

function showTeacherDashboard(){
  if(currentRole!=="teacher") return;
  ensureTeacherScreen();
  document.querySelectorAll(".screen").forEach(screen=>screen.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(button=>button.classList.remove("active"));
  $("teacher-screen").classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});
  loadTeacherClasses();
}
async function loadTeacherClasses(){
  const target=$("teacher-classes");
  target.textContent="Chargement...";

  const {data:classes,error}=await db.from("classes")
    .select("id,name,join_code,created_at")
    .eq("teacher_id",currentUser.id)
    .order("created_at",{ascending:false});

  if(error){target.textContent="Impossible de charger les classes : "+error.message;return;}
  if(!classes.length){target.textContent="Tu n'as pas encore créé de classe.";return;}

  target.innerHTML="";

  for(const classroom of classes){
    const card=document.createElement("div");
    card.className="teacher-class";

    const title=document.createElement("h3");
    title.textContent=classroom.name;

    const code=document.createElement("p");
    code.textContent="Code de classe : "+classroom.join_code;

    const copy=document.createElement("button");
    copy.textContent="Copier le code";
    copy.addEventListener("click",()=>{
      navigator.clipboard?.writeText(classroom.join_code);
      showToast("Code copié !");
    });

    const roster=document.createElement("div");
    roster.textContent="Chargement des élèves...";

    card.append(title,code,copy,roster);
    target.appendChild(card);

    const {data:members,error:memberError}=await db.from("class_members")
      .select("student_id")
      .eq("class_id",classroom.id);

    if(memberError){roster.textContent="Impossible de charger les élèves.";continue;}
    if(!members.length){roster.textContent="Aucun élève pour le moment.";continue;}

    roster.innerHTML="<h4>Élèves inscrits</h4>";

    for(const member of members){
      const {data:student}=await db.from("profiles")
        .select("display_name")
        .eq("id",member.student_id)
        .single();

      const {data:progress}=await db.from("student_progress")
        .select("data")
        .eq("student_id",member.student_id)
        .maybeSingle();

      const row=document.createElement("div");
      row.className="teacher-student";
      const studentName=document.createElement("span");
      studentName.textContent=student?.display_name||"Élève";
      const xp=document.createElement("strong");
      xp.textContent=(progress?.data?.xp||0)+" XP";
      row.append(studentName,xp);
      roster.appendChild(row);
    }
  }
}

function showTeacherDashboard(){
  ensureTeacherScreen();
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.remove("active"));
  $("teacher-screen").classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});
  loadTeacherClasses();
}

/* -------------------- JEU ET APPRENTISSAGE -------------------- */

function localDay(date=new Date()){
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}

function checkDay(){
  const today=localDay();
  if(data.lastDay!==today){
    const yesterday=new Date();
    yesterday.setDate(yesterday.getDate()-1);
    data.streak=data.lastDay===localDay(yesterday)?data.streak+1:1;
    data.dailyXP=0;
    data.lastDay=today;
    saveData();
  }
}

function levelInfo(){
  const level=Math.floor(data.xp/100);
  return {
    number:level+1,
    name:LEVELS[Math.min(level,LEVELS.length-1)],
    progress:data.xp%100
  };
}

function updateUI(){
  ["xp","gems","streak"].forEach(id=>{
    if($(id)) $(id).textContent=data[id];
  });

  if($("daily-fill")) $("daily-fill").style.width=Math.min(100,data.dailyXP/20*100)+"%";
  if($("daily-count")) $("daily-count").textContent=Math.min(20,data.dailyXP)+"/20 XP";
  if($("daily-message")) $("daily-message").textContent=data.dailyXP>=20?"Objectif atteint ! 🎉":"Encore un petit effort !";
  if($("home-streak")) $("home-streak").textContent=data.streak;
  if($("profile-xp")) $("profile-xp").textContent=data.xp;
  if($("profile-streak")) $("profile-streak").textContent=data.streak;
  if($("profile-lessons")) $("profile-lessons").textContent=data.lessons.length;
  if($("top-avatar")) $("top-avatar").textContent=data.avatar;
  if($("top-name")) $("top-name").textContent=data.name;
  if($("welcome-name")) $("welcome-name").textContent=data.name;
  if($("home-mascot")) $("home-mascot").textContent=data.companion;
  if($("profile-avatar-large")) $("profile-avatar-large").textContent=data.avatar;

  const level=levelInfo();
  if($("level-name")) $("level-name").textContent=`Niveau ${level.number} · ${level.name}`;
  if($("level-progress-label")) $("level-progress-label").textContent=`${level.progress} / 100 XP`;
  if($("level-progress")) $("level-progress").style.width=level.progress+"%";
  if($("profile-level")) $("profile-level").textContent=`Niveau ${level.number} · ${level.name}`;
  if($("profile-level-xp")) $("profile-level-xp").textContent=`${level.progress} / 100 XP`;
}

function addXP(amount){
  checkDay();
  const oldLevel=levelInfo().number;
  data.xp+=amount;
  data.dailyXP+=amount;
  saveData();
  updateUI();
  if(levelInfo().number>oldLevel){
    showToast("Nouveau niveau débloqué ! ✨");
    celebrate();
  }
}

function showToast(message){
  const toast=$("toast");
  if(!toast) return;
  toast.textContent=message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer=setTimeout(()=>toast.classList.remove("show"),2600);
}

function showScreen(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active",s.id===id));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.screen===id));
  window.scrollTo({top:0,behavior:"smooth"});
  observeReveals();
}

function showHome(){
  renderThemes();
  renderBadges();
  updateUI();
  showScreen("home-screen");
}

function mascotMood(mood,message){
  const faces={
    happy:"🐼✨",sad:"🐼💭",thinking:"🐼🤔",
    celebrate:"🐼🎉",neutral:data.companion
  };
  ["lesson-mascot","quiz-mascot","home-mascot","result-mascot"].forEach(id=>{
    if($(id)) $(id).textContent=faces[mood]||data.companion;
  });
  if(message){
    if($("lesson-mascot-message")) $("lesson-mascot-message").textContent=message;
    if($("quiz-mascot-message")) $("quiz-mascot-message").textContent=message;
  }
}

function renderThemes(){
  const grid=$("themes-grid");
  grid.innerHTML="";

  themes.forEach((theme,index)=>{
    const learned=theme.words.filter(w=>data.learned.includes(w[0])).length;
    const complete=data.lessons.includes(theme.id);
    const card=document.createElement("button");
    card.className="theme-card reveal";
    card.style.setProperty("--card-delay",`${index*65}ms`);
    card.innerHTML=`
      <div class="theme-card-top"><span class="theme-emoji">${theme.emoji}</span>
      <span class="theme-status">${complete?"✓ TERMINÉ":`${learned}/5 MOTS`}</span></div>
      <h3>${theme.title}</h3><p>${theme.description}</p>
      <div class="theme-progress"><div style="width:${complete?100:learned/5*100}%"></div></div>
      <div class="theme-card-bottom"><span>${complete?"Revoir le parcours":"Découvrir le thème"}</span><span>→</span></div>`;
    card.addEventListener("click",()=>openTheme(theme.id));
    grid.appendChild(card);
  });
  observeReveals();
}

function openTheme(id){
  currentTheme=themes.find(t=>t.id===id);
  if(!currentTheme) return;

  const detail=$("theme-detail");
  detail.innerHTML="";

  const words=currentTheme.words.map(w=>`
    <div class="preview-word">
      <strong>${w[0]}</strong><span>${w[2]}</span>
      <button class="preview-audio" data-word="${w[0]}" aria-label="Écouter ${w[0]}">🔊</button>
    </div>`).join("");

  const card=document.createElement("article");
  card.className="theme-detail-card";
  card.innerHTML=`
    <div class="detail-hero">
      <span class="detail-emoji">${currentTheme.emoji}</span>
      <span class="pill">PARCOURS DÉBUTANT</span>
      <h1>${currentTheme.title}</h1><p>${currentTheme.description}</p>
      <div class="detail-meta"><span>📖 5 mots</span><span>⚡ Jusqu'à 20 XP</span><span>🎧 Audio chinois</span></div>
    </div>
    <div class="detail-section">
      <div class="section-heading compact"><div><span class="eyebrow">CE QUE TU VAS APPRENDRE</span><h2>Les mots du parcours</h2></div></div>
      <div class="theme-word-preview">${words}</div>
      <div class="detail-actions">
        <button class="primary-btn" id="start-theme">Commencer la leçon <span>→</span></button>
        <button class="secondary-btn" id="start-theme-memory">Défi mémoire 🧠</button>
      </div>
    </div>`;

  detail.appendChild(card);
  $("start-theme").addEventListener("click",startLesson);
  $("start-theme-memory").addEventListener("click",()=>startMemory(currentTheme));
  detail.querySelectorAll(".preview-audio").forEach(b=>{
    b.addEventListener("click",()=>speak(b.dataset.word));
  });
  showScreen("theme-screen");
}

function startLesson(){
  if(!currentTheme) return;
  wordIndex=0;
  questionIndex=0;
  correctAnswers=0;
  earnedXP=0;
  showWord();
  mascotMood("happy","Répète après moi !");
  showScreen("lesson-screen");
}

function showWord(){
  const word=currentTheme.words[wordIndex];
  $("lesson-theme-label").textContent=currentTheme.title.toUpperCase();
  $("lesson-progress").style.width=((wordIndex+1)/currentTheme.words.length*100)+"%";
  $("lesson-count").textContent=`Mot ${wordIndex+1} / ${currentTheme.words.length}`;
  $("lesson-chinese").textContent=word[0];
  $("lesson-pinyin").textContent=word[1];
  $("lesson-translation").textContent=word[2];
  $("lesson-explanation").textContent=word[3];
  $("lesson-next").textContent=wordIndex===currentTheme.words.length-1?"Passer au quiz →":"Mot suivant →";
  $("lesson-next").disabled=false;
  speak(word[0]);
}

function nextWord(){
  data.learned=[...new Set([...data.learned,currentTheme.words[wordIndex][0]])];
  saveData();
  wordIndex++;
  if(wordIndex<currentTheme.words.length){
    showWord();
  }else{
    startQuiz();
  }
}

function startQuiz(){
  questionIndex=0;
  correctAnswers=0;
  answered=false;
  showQuestion();
  showScreen("quiz-screen");
}

function shuffle(array){
  return [...array].sort(()=>Math.random()-.5);
}
function showQuestion(){
  const word=currentTheme.words[questionIndex];
  const options=shuffle([
    word[2],
    ...shuffle(currentTheme.words.filter(w=>w!==word).map(w=>w[2])).slice(0,3)
  ]);
  $("quiz-progress").style.width=((questionIndex+1)/currentTheme.words.length*100)+"%";
  $("quiz-count").textContent=`Question ${questionIndex+1} / ${currentTheme.words.length}`;
  $("quiz-chinese").textContent=word[0];
  $("quiz-pinyin").textContent=word[1];
  $("quiz-options").innerHTML="";
  $("quiz-feedback").textContent="";
  $("quiz-next").classList.add("hidden");
  answered=false;
  options.forEach(option=>{
    const button=document.createElement("button");
    button.className="quiz-option";
    button.textContent=option;
    button.addEventListener("click",()=>answerQuestion(button,option,word[2]));
    $("quiz-options").appendChild(button);
  });
}

function answerQuestion(button,answer,correct){
  if(answered) return;
  answered=true;
  const buttons=[...$("quiz-options").children];
  buttons.forEach(b=>b.disabled=true);
  if(answer===correct){
    button.classList.add("correct");
    $("quiz-feedback").textContent="Bonne réponse ! 🎉";
    correctAnswers++;
    earnedXP+=4;
    mascotMood("celebrate","Excellent travail !");
  }else{
    button.classList.add("wrong");
    buttons.find(b=>b.textContent===correct)?.classList.add("correct");
    $("quiz-feedback").textContent="Pas tout à fait. La bonne réponse est : "+correct;
    mascotMood("sad","Continue, tu vas y arriver !");
  }
  $("quiz-next").classList.remove("hidden");
}

function nextQuestion(){
  questionIndex++;
  if(questionIndex<currentTheme.words.length){
    showQuestion();
  }else{
    finishLesson();
  }
}
async function loadTeacherClasses(){
  const target=$("teacher-classes");
  target.textContent="Chargement...";

  const {data:classes,error}=await db.from("classes")
    .select("id,name,join_code,created_at")
    .eq("teacher_id",currentUser.id)
    .order("created_at",{ascending:false});

  if(error){target.textContent="Impossible de charger les classes : "+error.message;return;}
  if(!classes.length){target.textContent="Tu n'as pas encore créé de classe.";return;}

  target.innerHTML="";

  for(const classroom of classes){
    const card=document.createElement("div");
    card.className="teacher-class";

    const title=document.createElement("h3");
    title.textContent=classroom.name;

    const code=document.createElement("p");
    code.textContent="Code de classe : "+classroom.join_code;

    const copy=document.createElement("button");
    copy.textContent="Copier le code";
    copy.addEventListener("click",()=>{
      navigator.clipboard?.writeText(classroom.join_code);
      showToast("Code copié !");
    });

    const roster=document.createElement("div");
    roster.textContent="Chargement des élèves...";

    card.append(title,code,copy,roster);
    target.appendChild(card);

    const {data:members,error:memberError}=await db.from("class_members")
      .select("student_id")
      .eq("class_id",classroom.id);

    if(memberError){roster.textContent="Impossible de charger les élèves.";continue;}
    if(!members.length){roster.textContent="Aucun élève pour le moment.";continue;}

    roster.innerHTML="<h4>Élèves inscrits</h4>";

    for(const member of members){
      const {data:student}=await db.from("profiles")
        .select("display_name")
        .eq("id",member.student_id)
        .single();

      const {data:progress}=await db.from("student_progress")
        .select("data")
        .eq("student_id",member.student_id)
        .maybeSingle();

      const row=document.createElement("div");
      row.className="teacher-student";
      const studentName=document.createElement("span");
      studentName.textContent=student?.display_name||"Élève";
      const xp=document.createElement("strong");
      xp.textContent=(progress?.data?.xp||0)+" XP";
      row.append(studentName,xp);
      roster.appendChild(row);
    }
  }
}

function showTeacherDashboard(){
  ensureTeacherScreen();
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.remove("active"));
  $("teacher-screen").classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});
  loadTeacherClasses();
}

/* -------------------- JEU ET APPRENTISSAGE -------------------- */

function localDay(date=new Date()){
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}

function checkDay(){
  const today=localDay();
  if(data.lastDay!==today){
    const yesterday=new Date();
    yesterday.setDate(yesterday.getDate()-1);
    data.streak=data.lastDay===localDay(yesterday)?data.streak+1:1;
    data.dailyXP=0;
    data.lastDay=today;
    saveData();
  }
}

function levelInfo(){
  const level=Math.floor(data.xp/100);
  return {
    number:level+1,
    name:LEVELS[Math.min(level,LEVELS.length-1)],
    progress:data.xp%100
  };
}

function updateUI(){
  ["xp","gems","streak"].forEach(id=>{
    if($(id)) $(id).textContent=data[id];
  });

  if($("daily-fill")) $("daily-fill").style.width=Math.min(100,data.dailyXP/20*100)+"%";
  if($("daily-count")) $("daily-count").textContent=Math.min(20,data.dailyXP)+"/20 XP";
  if($("daily-message")) $("daily-message").textContent=data.dailyXP>=20?"Objectif atteint ! 🎉":"Encore un petit effort !";
  if($("home-streak")) $("home-streak").textContent=data.streak;
  if($("profile-xp")) $("profile-xp").textContent=data.xp;
  if($("profile-streak")) $("profile-streak").textContent=data.streak;
  if($("profile-lessons")) $("profile-lessons").textContent=data.lessons.length;
  if($("top-avatar")) $("top-avatar").textContent=data.avatar;
  if($("top-name")) $("top-name").textContent=data.name;
  if($("welcome-name")) $("welcome-name").textContent=data.name;
  if($("home-mascot")) $("home-mascot").textContent=data.companion;
  if($("profile-avatar-large")) $("profile-avatar-large").textContent=data.avatar;

  const level=levelInfo();
  if($("level-name")) $("level-name").textContent=`Niveau ${level.number} · ${level.name}`;
  if($("level-progress-label")) $("level-progress-label").textContent=`${level.progress} / 100 XP`;
  if($("level-progress")) $("level-progress").style.width=level.progress+"%";
  if($("profile-level")) $("profile-level").textContent=`Niveau ${level.number} · ${level.name}`;
  if($("profile-level-xp")) $("profile-level-xp").textContent=`${level.progress} / 100 XP`;
}

function addXP(amount){
  checkDay();
  const oldLevel=levelInfo().number;
  data.xp+=amount;
  data.dailyXP+=amount;
  saveData();
  updateUI();
  if(levelInfo().number>oldLevel){
    showToast("Nouveau niveau débloqué ! ✨");
    celebrate();
  }
}

function showToast(message){
  const toast=$("toast");
  if(!toast) return;
  toast.textContent=message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer=setTimeout(()=>toast.classList.remove("show"),2600);
}

function showScreen(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active",s.id===id));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.screen===id));
  window.scrollTo({top:0,behavior:"smooth"});
  observeReveals();
}

function showHome(){
  renderThemes();
  renderBadges();
  updateUI();
  showScreen("home-screen");
}

function mascotMood(mood,message){
  const faces={
    happy:"🐼✨",sad:"🐼💭",thinking:"🐼🤔",
    celebrate:"🐼🎉",neutral:data.companion
  };
  ["lesson-mascot","quiz-mascot","home-mascot","result-mascot"].forEach(id=>{
    if($(id)) $(id).textContent=faces[mood]||data.companion;
  });
  if(message){
    if($("lesson-mascot-message")) $("lesson-mascot-message").textContent=message;
    if($("quiz-mascot-message")) $("quiz-mascot-message").textContent=message;
  }
}

function renderThemes(){
  const grid=$("themes-grid");
  grid.innerHTML="";

  themes.forEach((theme,index)=>{
    const learned=theme.words.filter(w=>data.learned.includes(w[0])).length;
    const complete=data.lessons.includes(theme.id);
    const card=document.createElement("button");
    card.className="theme-card reveal";
    card.style.setProperty("--card-delay",`${index*65}ms`);
    card.innerHTML=`
      <div class="theme-card-top"><span class="theme-emoji">${theme.emoji}</span>
      <span class="theme-status">${complete?"✓ TERMINÉ":`${learned}/5 MOTS`}</span></div>
      <h3>${theme.title}</h3><p>${theme.description}</p>
      <div class="theme-progress"><div style="width:${complete?100:learned/5*100}%"></div></div>
      <div class="theme-card-bottom"><span>${complete?"Revoir le parcours":"Découvrir le thème"}</span><span>→</span></div>`;
    card.addEventListener("click",()=>openTheme(theme.id));
    grid.appendChild(card);
  });
  observeReveals();
}

function openTheme(id){
  currentTheme=themes.find(t=>t.id===id);
  if(!currentTheme) return;

  const detail=$("theme-detail");
  detail.innerHTML="";

  const words=currentTheme.words.map(w=>`
    <div class="preview-word">
      <strong>${w[0]}</strong><span>${w[2]}</span>
      <button class="preview-audio" data-word="${w[0]}" aria-label="Écouter ${w[0]}">🔊</button>
    </div>`).join("");

  const card=document.createElement("article");
  card.className="theme-detail-card";
  card.innerHTML=`
    <div class="detail-hero">
      <span class="detail-emoji">${currentTheme.emoji}</span>
      <span class="pill">PARCOURS DÉBUTANT</span>
      <h1>${currentTheme.title}</h1><p>${currentTheme.description}</p>
      <div class="detail-meta"><span>📖 5 mots</span><span>⚡ Jusqu'à 20 XP</span><span>🎧 Audio chinois</span></div>
    </div>
    <div class="detail-section">
      <div class="section-heading compact"><div><span class="eyebrow">CE QUE TU VAS APPRENDRE</span><h2>Les mots du parcours</h2></div></div>
      <div class="theme-word-preview">${words}</div>
      <div class="detail-actions">
        <button class="primary-btn" id="start-theme">Commencer la leçon <span>→</span></button>
        <button class="secondary-btn" id="start-theme-memory">Défi mémoire 🧠</button>
      </div>
    </div>`;

  detail.appendChild(card);
  $("start-theme").addEventListener("click",startLesson);
  $("start-theme-memory").addEventListener("click",()=>startMemory(currentTheme));
  detail.querySelectorAll(".preview-audio").forEach(b=>{
    b.addEventListener("click",()=>speak(b.dataset.word));
  });
  showScreen("theme-screen");
}

function startLesson(){
  if(!currentTheme) return;
  wordIndex=0;
  questionIndex=0;
  correctAnswers=0;
  earnedXP=0;
  showWord();
  mascotMood("happy","Répète après moi !");
  showScreen("lesson-screen");
}

function showWord(){
  const word=currentTheme.words[wordIndex];
  $("lesson-theme-label").textContent=currentTheme.title.toUpperCase();
  $("chinese-word").textContent=word[0];
  $("word-translation").textContent=word[2];
  $("word-pinyin").textContent=word[1];
  $("word-explanation").textContent=word[3];
  $("lesson-counter").textContent=`${wordIndex+1}/${currentTheme.words.length}`;
  $("lesson-progress-fill").style.width=((wordIndex+1)/currentTheme.words.length*100)+"%";
  $("chinese-word").classList.remove("word-pop");
  void $("chinese-word").offsetWidth;
  $("chinese-word").classList.add("word-pop");
}

function speak(text){
  if(!("speechSynthesis" in window)){
    showToast("Audio non disponible sur cet appareil.");
    return;
  }
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang="zh-CN";
  utterance.rate=.78;
  window.speechSynthesis.speak(utterance);
}

function nextWord(){
  const word=currentTheme.words[wordIndex];
  if(!data.learned.includes(word[0])) data.learned.push(word[0]);
  saveData();
  wordIndex++;
  if(wordIndex<currentTheme.words.length) showWord();
  else startQuiz();
}

function shuffle(array){
  const copy=[...array];
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

function startQuiz(){
     questionIndex=0;
  correctAnswers=0;
  showQuestion();
  showScreen("quiz-screen");
}

function showQuestion(){
  answered=false;
  const word=currentTheme.words[questionIndex];
  $("quiz-word").textContent=word[0];
  $("quiz-pinyin").textContent=word[1];
  $("quiz-counter").textContent=`${questionIndex+1}/${currentTheme.words.length}`;
  $("quiz-progress-fill").style.width=((questionIndex+1)/currentTheme.words.length*100)+"%";
  $("quiz-feedback").textContent="";
  $("quiz-feedback").className="quiz-feedback";
  $("quiz-next").disabled=true;
  mascotMood("thinking","Concentre-toi, tu vas y arriver !");

  const choices=shuffle([
    word[2],
    ...shuffle(currentTheme.words.filter(w=>w[2]!==word[2]).map(w=>w[2])).slice(0,2)
  ]);

  const options=$("quiz-options");
  options.innerHTML="";

  choices.forEach((choice,i)=>{
    const button=document.createElement("button");
    button.className="quiz-option";
    button.style.setProperty("--option-delay",`${i*70}ms`);
    button.innerHTML=`<span class="option-letter">${String.fromCharCode(65+i)}</span><span>${choice}</span>`;
    button.addEventListener("click",()=>selectAnswer(button,choice,word[2]));
    options.appendChild(button);
  });
}

function selectAnswer(button,choice,answer){
  if(answered) return;
  answered=true;
  const feedback=$("quiz-feedback");

  document.querySelectorAll(".quiz-option").forEach(option=>{
    option.disabled=true;
    if(option.textContent.trim().endsWith(answer)) option.classList.add("correct");
  });

  if(choice===answer){
    correctAnswers++;
    button.classList.add("answer-celebration");
    feedback.textContent="🎉 Exactement ! Tu assures !";
    feedback.classList.add("feedback-correct");
    mascotMood("celebrate","Ouiii ! Très bonne réponse !");
    speak("太好了");
    burstConfetti(18);
  }else{
    button.classList.add("answer-shake");
    feedback.textContent=`Pas tout à fait ! La bonne réponse : ${answer}`;
    feedback.classList.add("feedback-wrong");
    mascotMood("sad","Ce n'est pas grave, on apprend en essayant !");
  }

  $("quiz-next").disabled=false;
}

function nextQuestion(){
  questionIndex++;
  if(questionIndex<currentTheme.words.length) showQuestion();
  else finishLesson();
}

function unlockBadge(id){
  if(data.badges.includes(id)) return false;
  data.badges.push(id);
  return true;
}

function finishLesson(){
  earnedXP=10+correctAnswers*2;
  if(!data.lessons.includes(currentTheme.id)) data.lessons.push(currentTheme.id);
  data.gems+=correctAnswers;
  addXP(earnedXP);

  let newBadge=null;
  if(data.lessons.length>=1&&unlockBadge("first")) newBadge=BADGES.find(b=>b.id==="first");
  if(data.learned.length>=5&&unlockBadge("words5")) newBadge=BADGES.find(b=>b.id==="words5");
  if(correctAnswers===currentTheme.words.length&&unlockBadge("perfect")) newBadge=BADGES.find(b=>b.id==="perfect");
  if(data.lessons.length>=3&&unlockBadge("three")) newBadge=BADGES.find(b=>b.id==="three");
  if(data.xp>=100&&unlockBadge("xp100")) newBadge=BADGES.find(b=>b.id==="xp100");

  saveData();

  $("result-xp").textContent=`+${earnedXP}`;
  $("result-correct").textContent=`${correctAnswers}/${currentTheme.words.length}`;
  $("result-title").textContent=correctAnswers===5?"Incroyable !":"Bien joué !";
  $("result-message").textContent=correctAnswers===5
    ?"Le panda est impressionné par tes progrès !"
    :"Chaque erreur est une occasion d'apprendre. Continue comme ça !";
  $("result-mascot").textContent=correctAnswers===5?"🐼🏆":"🐼✨";
  $("result-new-badge").classList.toggle("hidden",!newBadge);

  if(newBadge) $("result-new-badge").textContent=`${newBadge.icon} Nouveau badge : ${newBadge.title}`;

  updateUI();
  renderBadges();
  showScreen("result-screen");
  celebrate();
}

function renderBadges(){
  const list=$("badges-list");
  list.innerHTML="";
  BADGES.forEach(b=>{
    const unlocked=data.badges.includes(b.id);
    const item=document.createElement("div");
    item.className=`badge-item ${unlocked?"unlocked":"locked"}`;
    item.innerHTML=`<span>${unlocked?b.icon:"🔒"}</span><strong>${b.title}</strong><small>${b.desc}</small>`;
    list.appendChild(item);
  });
  $("badge-count").textContent=`${data.badges.length}/${BADGES.length} débloqués`;
}

function showVocabulary(){
  const list=$("vocabulary-list");
  list.innerHTML="";
  const query=($("vocab-search").value||"").trim().toLowerCase();
  const all=themes.flatMap(t=>t.words).filter(w=>data.learned.includes(w[0]));
  const filtered=all.filter(w=>w.join(" ").toLowerCase().includes(query));

  $("vocab-count").textContent=`${all.length} mot${all.length>1?"s":""} appris`;

  if(!filtered.length){
    list.innerHTML=`<div class="empty-state"><span>📖</span>
      <strong>${all.length?"Aucun résultat":"Ton dictionnaire est encore vide"}</strong>
      <p>${all.length?"Essaie une autre recherche.":"Termine une première leçon pour collectionner tes mots."}</p></div>`;
  }

  filtered.forEach(w=>{
    const item=document.createElement("article");
    item.className="vocab-item reveal";
    item.innerHTML=`<div><strong>${w[0]}</strong><p>${w[1]} · ${w[2]}</p></div>
      <button class="vocab-audio" aria-label="Écouter ${w[0]}">🔊</button>`;
    item.querySelector("button").addEventListener("click",()=>speak(w[0]));
    list.appendChild(item);
  });

  showScreen("vocabulary-screen");
  observeReveals();
}

function renderVocabularyOnly(){
  const list=$("vocabulary-list");
  const query=$("vocab-search").value.trim().toLowerCase();
  const all=themes.flatMap(t=>t.words).filter(w=>data.learned.includes(w[0]));
  const filtered=all.filter(w=>w.join(" ").toLowerCase().includes(query));

  $("vocab-count").textContent=`${all.length} mot${all.length>1?"s":""} appris`;
  list.innerHTML="";
  if(!filtered.length){
    list.innerHTML=`<div class="empty-state"><span>📖</span><strong>Aucun mot trouvé</strong><p>Essaie une autre recherche.</p></div>`;
    return;
  }

  filtered.forEach(w=>{
    const item=document.createElement("article");
    item.className="vocab-item";
    item.innerHTML=`<div><strong>${w[0]}</strong><p>${w[1]} · ${w[2]}</p></div><button class="vocab-audio">🔊</button>`;
    item.querySelector("button").addEventListener("click",()=>speak(w[0]));
    list.appendChild(item);
  });
}

function showProfile(){
  $("profile-name").value=data.name;
  renderChoices();
  updateUI();
  showScreen("profile-screen");
}

function renderChoices(){
  $("avatar-choices").innerHTML=AVATARS.map(a=>
    `<button class="choice ${data.avatar===a?"selected":""}" data-avatar="${a}" aria-label="Avatar ${a}">${a}</button>`
  ).join("");

  $("companion-choices").innerHTML=COMPANIONS.map(a=>
    `<button class="choice ${data.companion===a?"selected":""}" data-companion="${a}" aria-label="Compagnon ${a}">${a}</button>`
  ).join("");

  $("avatar-choices").querySelectorAll("[data-avatar]").forEach(b=>{
    b.addEventListener("click",()=>{
      data.avatar=b.dataset.avatar;
      saveData();renderChoices();updateUI();
    });
  });

  $("companion-choices").querySelectorAll("[data-companion]").forEach(b=>{
    b.addEventListener("click",()=>{
      data.companion=b.dataset.companion;
      saveData();renderChoices();updateUI();
    });
  });
}

function saveProfile(){
  const name=$("profile-name").value.trim().slice(0,18);
  data.name=name||"Explorateur";
  saveData();
  updateUI();
  showToast("Profil mis à jour ! ✨");
}

function resetProgress(){
  if(confirm("Réinitialiser toute ta progression ? Cette action ne peut pas être annulée.")){
    const identity={name:data.name,avatar:data.avatar,companion:data.companion};
    data={...defaultData,...identity};
    saveData();
    updateUI();
    showHome();
    showToast("Progression réinitialisée.");
  }
}

function startMemory(theme=null){
  const source=theme||themes[Math.floor(Math.random()*themes.length)];
  memoryPairs=shuffle(source.words).slice(0,4).map(w=>({chinese:w[0],meaning:w[2]}));

  const cards=shuffle([
    ...memoryPairs.map((p,i)=>({id:i,side:"chinese",value:p.chinese})),
    ...memoryPairs.map((p,i)=>({id:i,side:"meaning",value:p.meaning}))
  ]);

  memorySelected=[];
  memoryMatched=0;
  memoryLocked=false;
  $("memory-board").innerHTML="";

  cards.forEach((card,index)=>{
    const button=document.createElement("button");
    button.className="memory-card";
    button.dataset.id=card.id;
    button.dataset.side=card.side;
    button.style.setProperty("--memory-delay",`${index*35}ms`);
    button.textContent=card.value;
    button.addEventListener("click",()=>selectMemory(button));
    $("memory-board").appendChild(button);
  });

  $("memory-progress").textContent="0 / 4 associations";
  showScreen("memory-screen");
}

function selectMemory(button){
  if(memoryLocked||button.classList.contains("matched")||button.classList.contains("flipped")) return;

  button.classList.add("flipped");
  memorySelected.push(button);

  if(memorySelected.length===2){
    const [a,b]=memorySelected;

    if(a.dataset.id===b.dataset.id&&a.dataset.side!==b.dataset.side){
      a.classList.add("matched");
      b.classList.add("matched");
      memoryMatched++;
      memorySelected=[];
      $("memory-progress").textContent=`${memoryMatched} / 4 associations`;

      if(memoryMatched===4){
        data.gems+=2;
        addXP(8);
        if(unlockBadge("memory")) showToast("Badge Mémoire d'or débloqué ! 🧠");
        saveData();
        updateUI();
        setTimeout(()=>{
          showToast("Défi réussi : +8 XP et 2 gemmes !");
          celebrate();
        },350);
      }
    }else{
      memoryLocked=true;
      a.classList.add("mismatch");
      b.classList.add("mismatch");
      setTimeout(()=>{
        a.classList.remove("flipped","mismatch");
        b.classList.remove("flipped","mismatch");
        memorySelected=[];
        memoryLocked=false;
      },750);
    }
  }
}

function celebrate(){
  burstConfetti(34);
  $("result-mascot").classList.remove("celebrate-pop");
  void $("result-mascot").offsetWidth;
  $("result-mascot").classList.add("celebrate-pop");
}

function burstConfetti(count=24){
  const layer=$("confetti-layer");
  const symbols=["✦","✧","●","◆","★"];

  for(let i=0;i<count;i++){
    const piece=document.createElement("span");
    piece.className="confetti";
    piece.textContent=symbols[i%symbols.length];
    piece.style.left=Math.random()*100+"%";
    piece.style.setProperty("--fall",`${1.1+Math.random()*1.5}s`);
    piece.style.setProperty("--drift",`${(Math.random()-.5)*180}px`);
    piece.style.animationDelay=Math.random()*.25+"s";
    layer.appendChild(piece);
    setTimeout(()=>piece.remove(),3000);
  }
}

/* -------------------- ANIMATIONS -------------------- */

function observeReveals(){
  if(!("IntersectionObserver" in window)){
    document.querySelectorAll(".reveal").forEach(e=>e.classList.add("visible"));
    return;
  }

  if(!revealObserver){
    revealObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },{threshold:.08});
  }

  document.querySelectorAll(".reveal:not(.visible)").forEach(e=>revealObserver.observe(e));
}
/* -------------------- ÉVÉNEMENTS -------------------- */

function initEvents(){
  $("enter-btn").addEventListener("click",()=>{
    $("intro").classList.add("hide");
    $("auth-gate").classList.add("visible");
  });

  $("brand-home").addEventListener("click",e=>{
    e.preventDefault();
    showHome();
  });

  $("top-profile").addEventListener("click",showProfile);

  document.querySelectorAll("[data-go]").forEach(b=>{
    b.addEventListener("click",()=>{
      const target=b.dataset.go;
      if(target==="home-screen") showHome();
      else if(target==="profile-screen") showProfile();
      else if(target==="vocabulary-screen") showVocabulary();
      else showScreen(target);
    });
  });

  document.querySelectorAll(".nav-item").forEach(b=>{
    b.addEventListener("click",()=>{
      if(b.dataset.screen==="home-screen") showHome();
      else if(b.dataset.screen==="profile-screen") showProfile();
      else showVocabulary();
    });
  });

  $("lesson-next").addEventListener("click",nextWord);
  $("sound-current").addEventListener("click",()=>speak(currentTheme.words[wordIndex][0]));
  $("quiz-next").addEventListener("click",nextQuestion);
  $("home-memory").addEventListener("click",()=>startMemory());
  $("memory-new").addEventListener("click",()=>startMemory());
  $("result-home").addEventListener("click",showHome);
  $("save-profile").addEventListener("click",saveProfile);
  $("reset-progress").addEventListener("click",resetProgress);

  $("vocab-search").addEventListener("input",()=>{
    if($("vocabulary-screen").classList.contains("active")) renderVocabularyOnly();
  });
}

/* -------------------- DÉMARRAGE -------------------- */

async function startApp(){
  createAuthInterface();
  checkDay();
  updateUI();
  initEvents();
  renderThemes();
  renderBadges();

  const {data:sessionData,error}=await db.auth.getSession();

  if(error) console.warn("Session :",error.message);

  if(sessionData?.session?.user){
    try{
      await enterApplication(sessionData.session.user);
    }catch(e){
      console.error(e);
      showToast("Impossible de charger ton compte : "+e.message);
      $("auth-gate").classList.add("visible");
    }
  }

  db.auth.onAuthStateChange((event,session)=>{
    if(event==="PASSWORD_RECOVERY"){
      $("auth-tabs").classList.add("auth-hidden");
      $("auth-form").classList.add("auth-hidden");
      $("auth-forgot").classList.add("auth-hidden");
      $("auth-class-toggle").classList.add("auth-hidden");
      $("auth-class-wrap").classList.add("auth-hidden");
      $("auth-recovery-form").classList.remove("auth-hidden");
      $("auth-error").className="auth-error";
      $("auth-error").textContent="Choisis un nouveau mot de passe pour ton compte.";
      $("auth-gate").classList.add("visible");
      $("auth-new-password").focus();
    }
    if(event==="SIGNED_OUT"){
      clearTimeout(syncTimer);
      currentUser=null;
      currentRole="student";
      currentClass=null;
      removeTeacherNavigation();
      removeCreatorNavigation();
      $("application").classList.add("hidden");
      $("auth-gate").classList.add("visible");
    }
  });

  });

  if(window.location.hash.includes("type=recovery")){
    $("auth-tabs").classList.add("auth-hidden");
    $("auth-form").classList.add("auth-hidden");
    $("auth-forgot").classList.add("auth-hidden");
    $("auth-class-toggle").classList.add("auth-hidden");
    $("auth-class-wrap").classList.add("auth-hidden");
    $("auth-recovery-form").classList.remove("auth-hidden");
    $("auth-error").textContent="Choisis un nouveau mot de passe pour ton compte.";
    $("auth-gate").classList.add("visible");
  }

  if("serviceWorker" in navigator && location.protocol.startsWith("http")){
    window.addEventListener("load",async()=>{
      try{
        const registration=await navigator.serviceWorker.register(
          "./service-worker.js",
          {updateViaCache:"none"}
        );
        await registration.update();
      }catch(error){
        console.warn("Mise à jour de MANDARIN GO :",error);
      }
    });
  }
}

startApp();
