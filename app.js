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

// Échappement HTML pour toutes les valeurs qui pourraient provenir d'un compte,
// d'une saisie utilisateur, de la base ou du stockage local.
function escapeHTML(value){
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[character]);
}

/* -------------------- PROTECTION DE NAVIGATION -------------------- */
// MANDARIN GO est une application monopage : ses écrans internes ne sont
// pas des fichiers HTML séparés. Refuser son affichage dans une iframe externe.
(function protectFraming(){
  if (window.self === window.top) return;
  try {
    window.top.location.replace(window.location.href);
  } catch (error) {
    document.documentElement.innerHTML =
      '<head><meta charset="utf-8"><title>Accès refusé</title></head>' +
      '<body style="margin:0;background:#081426;color:#eef5ff;font:16px sans-serif;display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px">' +
      '<main><h1>MANDARIN GO</h1><p>Cette application ne peut pas être intégrée dans une page externe.</p>' +
      '<a href="https://foxy60-oss.github.io/mandarin-go/" style="color:#75b7ff">Ouvrir le site officiel</a></main></body>';
  }
})();

/* -------------------- DONNÉES -------------------- */

const themes = [
  {id:"salutations",title:"Les salutations",emoji:"👋",description:"Commence par les mots essentiels pour dire bonjour, merci et au revoir.",words:[
    ["你好","Nǐ hǎo","Bonjour","La salutation la plus courante."],
    ["再见","Zàijiàn","Au revoir","Pour prendre congé."],
    ["谢谢","Xièxie","Merci","Pour remercier quelqu'un."],
    ["不客气","Bú kèqi","De rien","Pour répondre à un remerciement."],
    ["晚安","Wǎn'ān","Bonne nuit","Pour souhaiter une bonne nuit."]
  ]},
  {id:"nombres",title:"Les nombres",emoji:"🔢",description:"Apprends à compter de 1 à 5 en chinois.",words:[
    ["一","Yī","Un","Le chiffre un."],
    ["二","Èr","Deux","Le chiffre deux."],
    ["三","Sān","Trois","Le chiffre trois."],
    ["四","Sì","Quatre","Le chiffre quatre."],
    ["五","Wǔ","Cinq","Le chiffre cinq."]
  ]},
  {id:"quotidien",title:"Les mots du quotidien",emoji:"💬",description:"Quelques mots et expressions très utiles dans la vie de tous les jours.",words:[
    ["是","Shì","Oui / c'est","Pour affirmer ou dire que quelque chose est."],
    ["不是","Bú shì","Non / ce n'est pas","Pour nier ou répondre négativement."],
    ["请","Qǐng","S'il te plaît","Pour demander poliment."],
    ["对不起","Duìbuqǐ","Pardon / désolé","Pour s'excuser."],
    ["我不懂","Wǒ bù dǒng","Je ne comprends pas","Une expression utile quand on débute."]
  ]},
  {id:"famille",title:"La famille",emoji:"👨‍👩‍👧",description:"Apprends à nommer les membres de ta famille.",words:[
    ["妈妈","Māma","Maman","Le mot pour désigner sa maman."],
    ["爸爸","Bàba","Papa","Le mot pour désigner son papa."],
    ["哥哥","Gēge","Grand frère","Un frère plus âgé."],
    ["姐姐","Jiějie","Grande sœur","Une sœur plus âgée."],
    ["家","Jiā","Maison / famille","Peut désigner la maison ou la famille."]
  ]},
  {id:"nourriture",title:"La nourriture",emoji:"🥢",description:"Découvre les mots utiles pour parler des repas.",words:[
    ["米饭","Mǐfàn","Riz cuit","Un aliment très courant."],
    ["水","Shuǐ","Eau","Pour demander de l'eau."],
    ["茶","Chá","Thé","Une boisson populaire."],
    ["苹果","Píngguǒ","Pomme","Le fruit : pomme."],
    ["面条","Miàntiáo","Nouilles","Un plat à base de nouilles."]
  ]},
  {id:"ecole",title:"L'école",emoji:"🎒",description:"Apprends les mots essentiels de la classe.",words:[
    ["学校","Xuéxiào","École","Le lieu où l'on étudie."],
    ["老师","Lǎoshī","Professeur","Une personne qui enseigne."],
    ["学生","Xuésheng","Élève","Une personne qui apprend."],
    ["书","Shū","Livre","Un livre."],
    ["笔","Bǐ","Stylo","Un instrument pour écrire."]
  ]},
  {id:"couleurs",title:"Les couleurs",emoji:"🎨",description:"Découvre les couleurs principales en chinois.",words:[
    ["红色","Hóngsè","Rouge","La couleur rouge."],
    ["蓝色","Lánsè","Bleu","La couleur bleue."],
    ["绿色","Lǜsè","Vert","La couleur verte."],
    ["黄色","Huángsè","Jaune","La couleur jaune."],
    ["白色","Báisè","Blanc","La couleur blanche."]
  ]}
];

const defaultData = {
  xp:0,gems:0,streak:0,lessons:[],learned:[],
  dailyXP:0,lastDay:"",lastLessonDay:"",dailyResetDay:"",dailyRewardDay:"",name:"Explorateur",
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
  if (typeof d.lastLessonDay !== "string") d.lastLessonDay="";
  if (typeof d.dailyResetDay !== "string") d.dailyResetDay="";
  if (typeof d.dailyRewardDay !== "string") d.dailyRewardDay="";
  return d;
}

let data = loadData();
let currentUser = null;
let passwordRecoveryActive = false;
let recoveryUserId = null;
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
    // Nouveau compte ou absence de progression distante :
    // on démarre toujours avec une progression vierge.
    // Les anciens caches locaux ne sont plus réimportés afin qu'une remise
    // à zéro générale reste effective sur tous les appareils.
    data={...defaultData,lessons:[],learned:[],badges:[]};

    const {error:insertError}=await db.from("student_progress").upsert({
      student_id:userId,
      data:data,
      updated_at:new Date().toISOString()
    },{onConflict:"student_id"});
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
  if(typeof data.lastLessonDay!=="string") data.lastLessonDay="";
  if(typeof data.dailyResetDay!=="string") data.dailyResetDay="";
  if(typeof data.dailyRewardDay!=="string") data.dailyRewardDay="";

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
    .auth-entry{text-align:center}
    .auth-entry .auth-submit{margin-top:8px}
    .auth-entry .auth-switch{margin-top:16px}
    #auth-entry-back{text-align:left;margin:0 0 10px}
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
      <section id="auth-entry" class="auth-entry">
        <p class="auth-note">Accède à ton espace d’apprentissage avec ton adresse e-mail.</p>
        <button id="auth-entry-email" class="auth-submit" type="button">✉️ Continuer avec une adresse e-mail</button>
        <button id="auth-entry-identifier" class="auth-switch" type="button">J’utilise un pseudo ou un compte Directeur</button>
        <p class="auth-note">Nouveau sur MANDARIN GO ? Tu pourras créer ton compte à l’étape suivante.</p>
      </section>
      <div id="auth-flow" class="auth-hidden">
      <button id="auth-entry-back" class="auth-switch" type="button">← Retour</button>
      <div class="auth-tabs" id="auth-tabs">
        <button id="auth-login-tab" class="active">Connexion</button>
        <button id="auth-signup-tab">Créer un compte</button>
      </div>
      <form id="auth-form">
        <div id="auth-name-wrap" class="auth-hidden">
          <label for="auth-name">Ton prénom ou pseudo</label>
          <input id="auth-name" maxlength="24" autocomplete="nickname" placeholder="Ex. Panda42">
        </div>
        <p id="auth-step-label" class="auth-note">Étape 1 sur 2 · Identifie-toi</p>
        <label for="auth-email">Adresse e-mail ou pseudo</label>
        <input id="auth-email" type="text" required autocomplete="username" placeholder="Ton pseudo, ton e-mail ou @Directeur">
        <div id="auth-password-wrap" class="auth-hidden">
          <label for="auth-password">Mot de passe</label>
          <input id="auth-password" type="password" minlength="6"
            autocomplete="current-password" placeholder="Ton mot de passe">
        </div>
        <button class="auth-submit" id="auth-continue" type="button">Continuer →</button>
        <button class="auth-submit auth-hidden" id="auth-submit" type="submit">Se connecter</button>
        <button class="auth-switch auth-hidden" id="auth-back" type="button">← Modifier l'identifiant</button>
      </form>
      <button id="auth-forgot" class="auth-link" type="button">Mot de passe oublié ?</button>
      <form id="auth-recovery-form" class="auth-hidden">
        <label for="auth-new-password">Nouveau mot de passe</label>
        <input id="auth-new-password" type="password" required minlength="10" maxlength="128"
          autocomplete="new-password" placeholder="10 caractères minimum">
        <label for="auth-confirm-password">Confirmer le nouveau mot de passe</label>
        <input id="auth-confirm-password" type="password" required minlength="10" maxlength="128"
          autocomplete="new-password" placeholder="Répète ton nouveau mot de passe">
        <p class="auth-note">Choisis une phrase de passe longue et unique, que tu n'utilises pas ailleurs.</p>
        <button class="auth-submit" type="submit">Enregistrer le nouveau mot de passe</button>
      </form>
      <button id="auth-class-toggle" class="auth-switch">J'ai un code de classe</button>
      <div id="auth-class-wrap" class="auth-hidden">
        <label for="auth-class-code">Code de classe</label>
        <input id="auth-class-code" maxlength="20" placeholder="Ex. CHINOIS2026">
      </div>
      <div id="auth-error" class="auth-error" role="alert"></div>
      <p class="auth-note">Pour protéger les élèves, utilise un pseudo plutôt que des informations personnelles inutiles.</p>
      </div>
    </div>`;
  document.body.appendChild(gate);

  let mode="login";
  let showClass=false;
  let loginStep="identifier";
  let authMethod="email";

  function openAuthFlow(method){
    authMethod=method;
    mode="login";
    loginStep="identifier";
    $("auth-password").value="";
    $("auth-entry").classList.add("auth-hidden");
    $("auth-flow").classList.remove("auth-hidden");
    $("auth-email").type=method==="email"?"email":"text";
    $("auth-email").inputMode=method==="email"?"email":"text";
    $("auth-email").autocomplete=method==="email"?"email":"username";
    $("auth-email").value="";
    updateAuthMode();
    $("auth-email").focus();
  }

  $("auth-entry-email").addEventListener("click",()=>openAuthFlow("email"));
  $("auth-entry-identifier").addEventListener("click",()=>openAuthFlow("identifier"));
  $("auth-entry-back").addEventListener("click",()=>{
    $("auth-flow").classList.add("auth-hidden");
    $("auth-entry").classList.remove("auth-hidden");
    $("auth-error").textContent="";
  });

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
    $("auth-email").readOnly=false; // L’adresse reste modifiable même à l’étape du mot de passe.
    $("auth-email").placeholder=signup||authMethod==="email"?"Ton adresse e-mail":"Ton pseudo, ton e-mail ou @Directeur";
    $("auth-password-wrap").classList.toggle("auth-hidden",!signup && loginStep==="identifier");
    $("auth-password").required=signup || loginStep==="password";
    $("auth-continue").classList.toggle("auth-hidden",signup || loginStep!=="identifier");
    $("auth-submit").classList.toggle("auth-hidden",!signup && loginStep!=="password");
    $("auth-back").classList.toggle("auth-hidden",signup || loginStep!=="password");
    $("auth-step-label").classList.toggle("auth-hidden",signup);
    $("auth-step-label").textContent=loginStep==="identifier"
      ?"Étape 1 sur 2 · Identifie-toi"
      :"Étape 2 sur 2 · Entre ton mot de passe";
    // Le lien reste visible sur l'écran de connexion, même avant la saisie.
    // La validation de l'adresse e-mail est faite au clic.
    $("auth-forgot").classList.toggle("auth-hidden",signup);
    $("auth-class-toggle").classList.toggle("auth-hidden",!signup && loginStep==="identifier");
    $("auth-submit").textContent=signup?"Créer mon compte":"Se connecter";
    $("auth-password").autocomplete=signup?"new-password":"current-password";
    $("auth-error").className="auth-error";
    $("auth-error").textContent="";
  }

  loginTab.addEventListener("click",()=>{mode="login";loginStep="identifier";$("auth-password").value="";updateAuthMode();});
  signupTab.addEventListener("click",()=>{mode="signup";loginStep="identifier";$("auth-password").value="";updateAuthMode();});
  $("auth-email").addEventListener("input",()=>{
    $("auth-forgot").classList.toggle("auth-hidden",mode==="signup");
  });

  $("auth-continue").addEventListener("click",()=>{
    const identifier=$("auth-email").value.trim();
    const isEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
    const isDirector=identifier.toLowerCase()==="@directeur";
    const isUsername=/^[\p{L}\p{N}_. -]{2,24}$/u.test(identifier);
    if(authMethod==="email"?!isEmail:(!isEmail && !isDirector && !isUsername)){
      $("auth-error").textContent=authMethod==="email"
        ?"Entre une adresse e-mail valide."
        :"Entre un e-mail valide, un pseudo de 2 à 24 caractères ou @Directeur.";
      $("auth-email").focus();
      return;
    }
    loginStep="password";
    updateAuthMode();
    $("auth-password").focus();
  });
  $("auth-back").addEventListener("click",()=>{
    loginStep="identifier";
    $("auth-password").value="";
    updateAuthMode();
    $("auth-email").focus();
  });

  $("auth-forgot").addEventListener("click",async()=>{
    const email=$("auth-email").value.trim();
    const errorBox=$("auth-error");
    errorBox.textContent="";
    const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const validAlias=email.toLowerCase()==="@directeur";
    const validUsername=/^[\p{L}\p{N}_. -]{2,24}$/u.test(email);
    if(!validEmail && !validAlias && !validUsername){
      errorBox.textContent="Saisis ton e-mail, ton pseudo ou @Directeur pour recevoir le lien de réinitialisation.";
      $("auth-email").focus();
      return;
    }
    const button=$("auth-forgot");
    button.disabled=true;
    let remaining=60;
    button.textContent="Patiente 60 s...";
    const cooldown=setInterval(()=>{
      remaining--;
      if(remaining>0){
        button.textContent="Réessayer dans "+remaining+" s";
      }else{
        clearInterval(cooldown);
        button.disabled=false;
        button.textContent="Mot de passe oublié ?";
      }
    },1000);
    button.textContent="Envoi en cours...";
    try{
      const {data:recoveryData,error}=await db.functions.invoke("account-login",{
        body:{action:"recover",identifier:email}
      });
      if(error) throw error;
      if(recoveryData?.error) throw new Error(recoveryData.error);
      errorBox.className="auth-success";
      errorBox.textContent=(recoveryData?.message || "Si un compte MANDARIN GO correspond à ces informations, un e-mail de réinitialisation a été envoyé.")+" Vérifie aussi tes courriers indésirables.";
    }catch(error){
      errorBox.className="auth-error";
      errorBox.textContent=translateAuthError(error.message);
    }
  });

  $("auth-recovery-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const password=$("auth-new-password").value;
    const confirmation=$("auth-confirm-password").value;
    const errorBox=$("auth-error");
    const button=$("auth-recovery-form").querySelector("button");
    errorBox.className="auth-error";
    errorBox.textContent="";

    if(!passwordRecoveryActive || !recoveryUserId){
      errorBox.textContent="La vérification par e-mail n'est plus valide. Demande un nouveau lien de réinitialisation.";
      $("auth-recovery-form").classList.add("auth-hidden");
      $("auth-form").classList.remove("auth-hidden");
      $("auth-forgot").classList.remove("auth-hidden");
      return;
    }
    if(password.length<10){
      errorBox.textContent="Choisis un mot de passe d'au moins 10 caractères.";
      return;
    }
    if(password!==confirmation){
      errorBox.textContent="Les deux mots de passe ne correspondent pas.";
      $("auth-confirm-password").focus();
      return;
    }

    button.disabled=true;
    button.textContent="Vérification…";
    try{
      // Vérification côté serveur : la session doit appartenir au compte
      // qui a demandé la réinitialisation par e-mail.
      const {data:userData,error:userError}=await db.auth.getUser();
      if(userError) throw userError;
      if(!userData?.user?.id || userData.user.id!==recoveryUserId){
        throw new Error("La session de récupération est invalide ou expirée.");
      }

      button.textContent="Enregistrement…";
      const {error}=await db.auth.updateUser({password});
      if(error) throw error;

      // Ferme la session de récupération sur cet appareil après le changement.
      const {error:signOutError}=await db.auth.signOut({scope:"local"});
      if(signOutError) console.warn("Fermeture de la session de récupération :",signOutError.message);

      passwordRecoveryActive=false;
      recoveryUserId=null;
      $("auth-recovery-form").classList.add("auth-hidden");
      $("auth-form").classList.remove("auth-hidden");
      $("auth-forgot").classList.remove("auth-hidden");
      $("auth-tabs").classList.remove("auth-hidden");
      $("auth-class-toggle").classList.remove("auth-hidden");
      $("auth-class-wrap").classList.add("auth-hidden");
      $("auth-password").value="";
      $("auth-new-password").value="";
      $("auth-confirm-password").value="";
      history.replaceState(null,"",window.location.pathname+window.location.search);
      errorBox.className="auth-success";
      errorBox.textContent="Mot de passe modifié avec succès. Tu peux maintenant te connecter avec ton nouveau mot de passe.";
    }catch(error){
      errorBox.className="auth-error";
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
    if(mode!=="signup" && loginStep==="identifier"){
      $("auth-continue").click();
      return;
    }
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
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
          throw new Error("Pour créer un compte, saisis une adresse e-mail valide.");
        }
        if(password.length<10){
          throw new Error("Choisis un mot de passe d'au moins 10 caractères.");
        }
        result=await db.auth.signUp({
          email,
          password,
          options:{
            data:{display_name:displayName},
            emailRedirectTo:window.location.origin+window.location.pathname
          }
        });
      }else{
        const {data:loginData,error:loginError}=await db.functions.invoke("account-login",{
          body:{identifier:email,password}
        });
        if(loginError) throw new Error(loginData?.error||loginError.message||"Identifiant ou mot de passe incorrect.");
        if(!loginData?.access_token||!loginData?.refresh_token){
          throw new Error(loginData?.error||"Identifiant ou mot de passe incorrect.");
        }
        const {data:sessionData,error:sessionError}=await db.auth.setSession({
          access_token:loginData.access_token,
          refresh_token:loginData.refresh_token
        });
        if(sessionError) throw sessionError;
        result={data:{session:sessionData.session,user:sessionData.user},error:null};
      }

      if(result.error) throw result.error;

      if(!result.data.session){
        mode="login";
        loginStep="identifier";
        updateAuthMode();
        errorBox.className="auth-success";
        errorBox.textContent="Compte créé avec succès ! Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi avec ton e-mail et ton mot de passe. Pense aussi à vérifier les courriers indésirables.";
        $("auth-email").focus();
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

  // Affiche directement la première étape de connexion au chargement.
  updateAuthMode();
}

function translateAuthError(message){
  const m=(message||"").toLowerCase();
  if(m.includes("signup_disabled")||m.includes("signups not allowed")) return "La création de comptes est désactivée dans Supabase. L'administrateur doit activer « Allow new users » dans Authentication > Providers > Email.";
  if(m.includes("too many colons in address")||m.includes("smtp")||m.includes("mail server")) return "L'envoi des e-mails est mal configuré dans Supabase. Vérifie le serveur SMTP dans les paramètres d'authentification.";
  if(m.includes("rate limit")||m.includes("too many requests")||m.includes("429")) return "Trop de demandes d'e-mails ont été envoyées. Attends avant de réessayer. Pour recevoir les e-mails de tous les utilisateurs, MANDARIN GO doit aussi utiliser un service SMTP personnalisé.";
  if(m.includes("invalid login")) return "Adresse e-mail ou mot de passe incorrect.";
  if(m.includes("already registered")) return "Cette adresse e-mail possède déjà un compte.";
  if(m.includes("password") && (m.includes("least") || m.includes("10"))) return "Choisis un mot de passe d'au moins 10 caractères.";
  if(m.includes("password")) return "Vérifie les exigences du mot de passe et réessaie.";
  if(m.includes("email")) return "Vérifie ton adresse e-mail.";
  return message||"Une erreur est survenue. Réessaie.";
}

function showWelcomeForNewAccount(createdAt){
  if(!currentUser?.id || !createdAt) return;
  const createdTime=new Date(createdAt).getTime();
  if(!Number.isFinite(createdTime)) return;
  const accountAge=Date.now()-createdTime;
  const thirtyDays=30*24*60*60*1000;
  // Le message est réservé aux comptes créés au cours des 30 derniers jours.
  if(accountAge<0 || accountAge>thirtyDays) return;

  const storageKey="mandarinGoWelcomeSeen_"+currentUser.id;
  try{
    if(localStorage.getItem(storageKey)==="yes") return;
  }catch(error){
    console.warn("État du message de bienvenue indisponible :",error);
  }

  const copy=currentRole==="teacher"
    ? {
        icon:"🎓",
        title:"Bienvenue dans MANDARIN GO, professeur !",
        message:"Ton espace est prêt pour accompagner tes élèves dans leur découverte du chinois.",
        tips:[
          "Crée ta première classe depuis l’espace Professeur.",
          "Partage son code avec tes élèves pour qu’ils puissent la rejoindre.",
          "Publie des exercices, échange avec ta classe et suis les progrès de chacun."
        ],
        button:"Découvrir mon espace professeur"
      }
    : currentRole==="creator"
    ? {
        icon:"👑",
        title:"Bienvenue dans ton espace Créateur !",
        message:"Tu peux maintenant piloter MANDARIN GO et accompagner le développement de la plateforme.",
        tips:[
          "Consulte les comptes et les espaces de classe.",
          "Utilise les outils de gestion avec attention.",
          "Les changements de rôle et les accès restent protégés côté base de données."
        ],
        button:"Accéder au tableau de bord"
      }
    : {
        icon:"🐼",
        title:"Bienvenue dans MANDARIN GO !",
        message:"Prêt à découvrir le chinois pas à pas ? Ton aventure commence ici.",
        tips:[
          "Commence par le parcours des salutations, puis avance étape par étape.",
          "Rejoins ta classe avec le code donné par ton professeur.",
          "Gagne des XP, relève les défis et retrouve tes progrès dans ton profil."
        ],
        button:"C’est parti !"
      };

  const style=document.createElement("style");
  style.id="welcome-modal-style";
  style.textContent=`
    #welcome-modal{position:fixed;inset:0;z-index:12000;display:flex;align-items:center;
      justify-content:center;padding:20px;background:#020916d9;backdrop-filter:blur(9px)}
    #welcome-modal .welcome-card{width:min(520px,100%);box-sizing:border-box;padding:30px;
      border:1px solid #35608d;border-radius:25px;background:linear-gradient(145deg,#122d4d,#0b1c32);
      box-shadow:0 25px 90px #0009;color:#eef5ff;font-family:Nunito,sans-serif;
      animation:welcomePop .35s ease-out}
    #welcome-modal .welcome-icon{font-size:48px;text-align:center;margin-bottom:8px}
    #welcome-modal h2{font-size:25px;text-align:center;margin:8px 0 10px}
    #welcome-modal .welcome-intro{color:#b9cce2;text-align:center;line-height:1.6}
    #welcome-modal ul{padding-left:22px;line-height:1.7;color:#dceaff}
    #welcome-modal li{margin:8px 0}
    #welcome-modal .welcome-action{width:100%;margin-top:12px;padding:14px;border:0;border-radius:13px;
      background:#398bfa;color:white;font:900 15px Nunito,sans-serif;cursor:pointer}
    @keyframes welcomePop{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
    @media(max-width:480px){#welcome-modal .welcome-card{padding:23px 19px}#welcome-modal h2{font-size:22px}}
  `;
  document.head.appendChild(style);

  const modal=document.createElement("div");
  modal.id="welcome-modal";
  modal.setAttribute("role","dialog");
  modal.setAttribute("aria-modal","true");
  modal.setAttribute("aria-labelledby","welcome-title");
  const card=document.createElement("div");
  card.className="welcome-card";
  const icon=document.createElement("div");
  icon.className="welcome-icon";
  icon.textContent=copy.icon;
  const title=document.createElement("h2");
  title.id="welcome-title";
  title.textContent=copy.title;
  const intro=document.createElement("p");
  intro.className="welcome-intro";
  intro.textContent=copy.message;
  const list=document.createElement("ul");
  copy.tips.forEach(tip=>{
    const item=document.createElement("li");
    item.textContent=tip;
    list.appendChild(item);
  });
  const button=document.createElement("button");
  button.className="welcome-action";
  button.type="button";
  button.textContent=copy.button;
  button.addEventListener("click",()=>{
    try{localStorage.setItem(storageKey,"yes");}catch(error){}
    modal.remove();
    style.remove();
  });
  card.append(icon,title,intro,list,button);
  modal.appendChild(card);
  document.body.appendChild(modal);
  button.focus();
}

async function enterApplication(user){
  currentUser=user;

  const {data:profile,error}=await db.from("profiles")
    .select("display_name,role,created_at")
    .eq("id",user.id)
    .single();

  if(error) throw error;

  currentRole=profile.role;
  if(profile.display_name) data.name=profile.display_name;

  await loadCloudProgress();
  checkDay();
  showWelcomeForNewAccount(profile.created_at);

  $("auth-gate").classList.remove("visible");
  $("intro").classList.add("hide");
  $("application").classList.remove("hidden");

  removeTeacherNavigation();
  removeCreatorNavigation();
  removeStudentNavigation();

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
      <p class="auth-note">Comptes chargés depuis Supabase Auth. Tu peux conserver un compte, le suspendre ou le réactiver. Une suspension bloque les nouvelles connexions et conserve les données. Le compte Directeur est protégé.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin:12px 0">
        <input id="creator-user-search" type="search" maxlength="80" placeholder="Rechercher un nom ou un e-mail..." aria-label="Rechercher un utilisateur" style="flex:1;min-width:190px">
        <select id="creator-user-role-filter" aria-label="Filtrer par rôle" style="min-width:145px;padding:10px;border-radius:10px;background:#091b30;color:white;border:1px solid #365577">
          <option value="all">Tous les rôles</option>
          <option value="student">Élèves</option>
          <option value="teacher">Professeurs</option>
          <option value="creator">Créateur</option>
          <option value="unknown">Sans profil</option>
        </select>
        <select id="creator-user-status-filter" aria-label="Filtrer par statut" style="min-width:145px;padding:10px;border-radius:10px;background:#091b30;color:white;border:1px solid #365577">
          <option value="all">Tous les statuts</option>
          <option value="active">Comptes actifs</option>
          <option value="suspended">Comptes suspendus</option>
        </select>
      </div>
      <p class="auth-note" id="creator-user-count" aria-live="polite"></p>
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

async function setCreatorUserAccess(userId, action, displayName){
  if(currentRole!=="creator" || !["suspend","restore"].includes(action)) return;
  const suspend=action==="suspend";
  const prompt=suspend
    ? `Suspendre le compte de ${displayName||"cet utilisateur"} ? Il ne pourra plus se connecter. Ses données et sa progression seront conservées et tu pourras le réactiver.`
    : `Réactiver le compte de ${displayName||"cet utilisateur"} ? Il pourra de nouveau se connecter.`;
  if(!confirm(prompt)) return;

  const {data:result,error}=await db.functions.invoke("creator-account-manager",{
    body:{action,user_id:userId}
  });
  if(error || result?.error){
    showToast("Action impossible : "+(result?.error||error?.message||"erreur inconnue"));
    return;
  }
  showToast(suspend?"Compte suspendu. Les données sont conservées.":"Compte réactivé.");
  await loadCreatorDashboard();
}

async function loadCreatorDashboard(){
  const classesTarget=$("creator-classes");
  const usersTarget=$("creator-users");
  if(!classesTarget || !usersTarget) return;
  classesTarget.textContent="Chargement...";
  usersTarget.textContent="Chargement...";

  const [classesResult,profilesResult,progressResult,accountsResult]=await Promise.all([
    db.from("classes").select("id,name,join_code,teacher_id,created_at").order("created_at",{ascending:false}),
    db.from("profiles").select("id,display_name,role,created_at").order("display_name"),
    db.from("student_progress").select("student_id,data"),
    db.functions.invoke("creator-account-manager",{body:{action:"list"}})
  ]);

  const failure=classesResult.error||profilesResult.error||progressResult.error||accountsResult.error||accountsResult.data?.error;
  if(failure){
    const failureMessage=failure?.message||String(failure)||"Erreur inconnue";
    classesTarget.textContent="Erreur de chargement : "+failureMessage;
    usersTarget.textContent="Impossible de charger les comptes. Vérifie la connexion et les droits du compte Directeur.";
    return;
  }

  const classes=classesResult.data||[];
  const profiles=profilesResult.data||[];
  const progresses=progressResult.data||[];
  const accounts=accountsResult.data?.users||[];
  const totalXP=progresses.reduce((sum,p)=>sum+Number(p.data?.xp||0),0);
  const teachers=profiles.filter(p=>p.role==="teacher");

  $("creator-students-count").textContent=accounts.length;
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

  const searchInput=$("creator-user-search");
  const roleFilter=$("creator-user-role-filter");
  const statusFilter=$("creator-user-status-filter");
  const countLabel=$("creator-user-count");

  function renderCreatorUsers(){
    if(currentRole!=="creator") return;
    const search=(searchInput?.value||"").trim().toLocaleLowerCase("fr");
    const role=roleFilter?.value||"all";
    const status=statusFilter?.value||"all";
    const filtered=accounts.filter(account=>{
      const name=(account.display_name||"Utilisateur").toLocaleLowerCase("fr");
      const email=(account.email||"").toLocaleLowerCase("fr");
      const roleMatch=role==="all"||account.role===role;
      const statusMatch=status==="all"||(status==="suspended"?account.suspended:!account.suspended);
      return (name.includes(search)||email.includes(search))&&roleMatch&&statusMatch;
    });

    usersTarget.innerHTML="";
    if(countLabel) countLabel.textContent=`${filtered.length} compte(s) affiché(s) sur ${accounts.length} · ${accounts.filter(a=>a.suspended).length} suspendu(s).`;
    if(!filtered.length){
      usersTarget.textContent="Aucun compte ne correspond à cette recherche.";
      return;
    }

    filtered.forEach(account=>{
      const row=document.createElement("div");
      row.className="teacher-student";
      row.style.gap="12px";
      row.style.alignItems="center";
      const identity=document.createElement("div");
      identity.style.minWidth="0";
      identity.style.flex="1";
      const name=document.createElement("strong");
      name.textContent=account.display_name||"Utilisateur";
      const email=document.createElement("small");
      email.style.display="block";
      email.style.color="#b9cbe0";
      email.textContent=account.email||"Adresse e-mail indisponible";
      const meta=document.createElement("small");
      meta.style.display="block";
      meta.style.color=account.suspended?"#ffb0a8":"#9db2cb";
      const roleLabel=account.role==="creator"?"Créateur":account.role==="teacher"?"Professeur":account.role==="student"?"Élève":"Sans profil";
      const joined=account.created_at?new Date(account.created_at).toLocaleDateString("fr-FR"):"Date inconnue";
      const statusLabel=account.suspended?"Suspendu":"Actif";
      meta.textContent=`${roleLabel} · ${Number(account.xp||0).toLocaleString("fr-FR")} XP · ${statusLabel} · Inscription : ${joined}`;
      identity.append(name,email,meta);

      const actions=document.createElement("div");
      actions.style.display="flex";
      actions.style.alignItems="center";
      actions.style.flexWrap="wrap";
      actions.style.gap="6px";
      const select=document.createElement("select");
      select.setAttribute("aria-label",`Rôle de ${account.display_name||"cet utilisateur"}`);
      select.style.maxWidth="125px";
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
      if(account.role==="creator"||!["student","teacher"].includes(account.role)){
        select.disabled=true;
        select.title=account.role==="creator"?"Le rôle Directeur est protégé.":"Aucun profil modifiable.";
      }else{
        select.value=account.role;
        select.addEventListener("change",()=>changeUserRole(account.id,select.value));
      }
      const accessButton=document.createElement("button");
      accessButton.type="button";
      accessButton.textContent=account.role==="creator"?"Directeur protégé":account.suspended?"Réactiver":"Expulser";
      accessButton.disabled=account.role==="creator";
      accessButton.style.padding="9px 11px";
      accessButton.style.borderRadius="9px";
      accessButton.style.border="1px solid "+(account.suspended?"#398bfa":"#b95d63");
      accessButton.style.background=account.suspended?"#1762a5":"#6f2934";
      accessButton.style.color="#fff";
      accessButton.style.fontWeight="800";
      accessButton.addEventListener("click",()=>setCreatorUserAccess(
        account.id,account.suspended?"restore":"suspend",account.display_name
      ));
      actions.append(select,accessButton);
      row.append(identity,actions);
      usersTarget.appendChild(row);
    });
  }

  if(searchInput) searchInput.oninput=renderCreatorUsers;
  if(roleFilter) roleFilter.onchange=renderCreatorUsers;
  if(statusFilter) statusFilter.onchange=renderCreatorUsers;
  renderCreatorUsers();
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

  // Code de classe généré avec le générateur cryptographique du navigateur.
  const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const randomBytes=new Uint8Array(16);
  if(!window.crypto?.getRandomValues){
    showToast("Ce navigateur ne permet pas de générer un code sécurisé.");
    return;
  }
  window.crypto.getRandomValues(randomBytes);
  const code="MG"+Array.from(randomBytes,byte=>alphabet[byte&31]).join("");

  const {data:createdClass,error}=await db.from("classes").insert({
    name:name,
    join_code:code,
    teacher_id:currentUser.id
  }).select("join_code").single();

  if(error){
    showToast("Erreur : "+error.message);
    return;
  }

  $("new-class-name").value="";
  showToast("Classe créée ! Code : "+(createdClass?.join_code||code));

  if(currentRole==="creator"){
    loadCreatorDashboard();
  }else{
    loadTeacherClasses();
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
  if(currentRole!=="teacher") return;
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
  if(data.dailyResetDay!==today){
    data.dailyXP=0;
    data.dailyResetDay=today;
    saveData();
  }
}

function registerLessonCompletion(){
  const today=localDay();
  if(data.lastLessonDay===today)return;
  const yesterday=new Date();
  yesterday.setDate(yesterday.getDate()-1);
  data.streak=data.lastLessonDay===localDay(yesterday)?data.streak+1:1;
  data.lastLessonDay=today;
  saveData();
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
  const previousDaily=data.dailyXP;
  data.xp+=amount;
  data.dailyXP+=amount;

  if(previousDaily<20 && data.dailyXP>=20 && data.dailyRewardDay!==localDay()){
    data.gems+=5;
    data.dailyRewardDay=localDay();
    showToast("Objectif du jour atteint : +5 gemmes ! 💎");
    burstConfetti(24);
  }

  if(levelInfo().number>oldLevel){
    data.gems+=3;
    showToast("Nouveau niveau ! +3 gemmes bonus ✨");
    celebrate();
  }

  saveData();
  updateUI();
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
  // Aucun écran applicatif ne peut être affiché sans session vérifiée.
  if(!currentUser){
    $("application")?.classList.add("hidden");
    $("auth-gate")?.classList.add("visible");
    return false;
  }
  const target=document.getElementById(id);
  if(!target || !target.classList.contains("screen")) return false;
  document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active",s===target));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.screen===id));
  window.scrollTo({top:0,behavior:"smooth"});
  observeReveals();
  return true;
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

function isThemeUnlocked(index){
  if(index===0) return true;
  const theme=themes[index];
  const previous=themes[index-1];
  return data.lessons.includes(theme.id)||data.lessons.includes(previous.id);
}

function renderThemes(){
  const grid=$("themes-grid");
  grid.innerHTML="";
  grid.style.display="flex";
  grid.style.flexDirection="column";
  grid.style.alignItems="stretch";
  grid.style.gap="14px";
  grid.style.maxWidth="680px";
  grid.style.margin="0 auto";

  themes.forEach((theme,index)=>{
    const learned=theme.words.filter(w=>data.learned.includes(w[0])).length;
    const complete=data.lessons.includes(theme.id);
    const unlocked=isThemeUnlocked(index);
    const current=unlocked&&!complete;
    const card=document.createElement("button");
    card.className="theme-card reveal"+(complete?" is-complete":"")+(current?" is-current":"")+(unlocked?"":" is-locked");
    card.style.setProperty("--card-delay",`${index*65}ms`);
    card.style.width="100%";
    card.style.textAlign="left";
    if(!unlocked){
      card.style.opacity=".48";
      card.style.filter="saturate(.55)";
      card.style.cursor="not-allowed";
      card.style.boxShadow="none";
    }else if(current){
      card.style.borderColor="#55a5ff";
      card.style.boxShadow="0 0 0 1px #398bfa55,0 8px 28px #398bfa25";
    }
    const status=complete?"✓ TERMINÉ":unlocked?`${learned}/5 MOTS`:"🔒 VERROUILLÉ";
    const action=complete?"Revoir le parcours":unlocked?"Commencer cette étape":"Termine l'étape précédente";
    card.innerHTML=`
      <div class="theme-card-top">
        <span class="theme-emoji">${escapeHTML(theme.emoji)}</span>
        <span class="theme-status">${escapeHTML(status)}</span>
      </div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:8px">
        <span style="display:inline-grid;place-items:center;min-width:27px;height:27px;border-radius:50%;background:${complete?"#1d9b70":unlocked?"#245da5":"#334155"};color:#fff;font-size:12px;font-weight:900">${escapeHTML(complete?"✓":index+1)}</span>
        <h3 style="margin:0">${escapeHTML(theme.title)}</h3>
      </div>
      <p>${escapeHTML(theme.description)}</p>
      <div class="theme-progress"><div style="width:${complete?100:learned/5*100}%"></div></div>
      <div class="theme-card-bottom"><span>${escapeHTML(action)}</span><span>${complete?"✓":unlocked?"→":"🔒"}</span></div>`;
    card.setAttribute("aria-disabled",unlocked?"false":"true");
    card.addEventListener("click",()=>{
      if(!unlocked){
        showToast("🔒 Termine d'abord « "+themes[index-1].title+" » pour débloquer cette étape.");
        return;
      }
      openTheme(theme.id);
    });
    grid.appendChild(card);
  });
  observeReveals();
}

function openTheme(id){
  const requestedIndex=themes.findIndex(t=>t.id===id);
  if(requestedIndex<0||!isThemeUnlocked(requestedIndex)){
    if(requestedIndex>0) showToast("🔒 Termine d'abord « "+themes[requestedIndex-1].title+" » pour débloquer cette étape.");
    return;
  }
  currentTheme=themes[requestedIndex];
  if(!currentTheme) return;

  const detail=$("theme-detail");
  detail.innerHTML="";

  const words=currentTheme.words.map(w=>`
    <div class="preview-word">
      <strong>${escapeHTML(w[0])}</strong><span>${escapeHTML(w[2])}</span>
      <button class="preview-audio" data-word="${escapeHTML(w[0])}" aria-label="Écouter ${escapeHTML(w[0])}">🔊</button>
    </div>`).join("");

  const card=document.createElement("article");
  card.className="theme-detail-card";
  card.innerHTML=`
    <div class="detail-hero">
      <span class="detail-emoji">${escapeHTML(currentTheme.emoji)}</span>
      <span class="pill">PARCOURS DÉBUTANT</span>
      <h1>${escapeHTML(currentTheme.title)}</h1><p>${escapeHTML(currentTheme.description)}</p>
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
    button.innerHTML=`<span class="option-letter">${escapeHTML(String.fromCharCode(65+i))}</span><span>${escapeHTML(choice)}</span>`;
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
  const rewards={first:3,words5:5,perfect:8,three:10,xp100:12,memory:5};
  data.badges.push(id);
  const reward=rewards[id]||0;
  data.gems+=reward;
  if(reward) showToast("Badge débloqué : +"+reward+" gemmes ! 💎");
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
    const rewards={first:3,words5:5,perfect:8,three:10,xp100:12,memory:5};
    item.innerHTML=`<span>${escapeHTML(unlocked?b.icon:"🔒")}</span><strong>${escapeHTML(b.title)}</strong><small>${escapeHTML(b.desc)}</small><small class="badge-reward">${unlocked?"✓ Récompense obtenue":"💎 "+rewards[b.id]+" gemmes"}</small>`;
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
    item.innerHTML=`<div><strong>${escapeHTML(w[0])}</strong><p>${escapeHTML(w[1])} · ${escapeHTML(w[2])}</p></div>
      <button class="vocab-audio" aria-label="Écouter ${escapeHTML(w[0])}">🔊</button>`;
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
    item.innerHTML=`<div><strong>${escapeHTML(w[0])}</strong><p>${escapeHTML(w[1])} · ${escapeHTML(w[2])}</p></div><button class="vocab-audio">🔊</button>`;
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
  // Images SVG dédiées pour les deux emojis qui s'affichent mal sur certains PC Windows.
  const emojiImages={
    "🦊":"https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f98a.svg",
    "🐉":"https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f409.svg"
  };
  const makeChoice=(emoji,type)=>{
    const button=document.createElement("button");
    button.className="choice "+(data[type]===emoji?"selected":"");
    button.dataset[type]=emoji;
    button.setAttribute("aria-label",(type==="avatar"?"Avatar ":"Compagnon ")+emoji);
    if(emojiImages[emoji]){
      const img=document.createElement("img");
      img.src=emojiImages[emoji];
      img.alt=emoji;
      img.className="emoji";
      img.draggable=false;
      img.onerror=()=>{img.replaceWith(document.createTextNode(emoji));};
      button.appendChild(img);
    }else{
      button.textContent=emoji;
    }
    button.addEventListener("click",()=>{
      data[type]=emoji;
      saveData();renderChoices();updateUI();
    });
    return button;
  };

  $("avatar-choices").replaceChildren(...AVATARS.map(a=>makeChoice(a,"avatar")));
  $("companion-choices").replaceChildren(...COMPANIONS.map(a=>makeChoice(a,"companion")));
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
        addXP(2);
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
    const button=$("enter-btn");
    if(button.disabled) return;
    button.disabled=true;
    const transition=$("chinese-transition");
    transition?.classList.add("active");

    const finishTransition=async()=>{
      transition?.classList.remove("active");
      $("intro").classList.add("hide");
      try{
        const {data:sessionData,error}=await db.auth.getSession();
        if(error) throw error;
        if(sessionData?.session?.user){
          await enterApplication(sessionData.session.user);
        }else{
          $("auth-gate").classList.add("visible");
        }
      }catch(error){
        console.error("Ouverture après la présentation :",error);
        $("auth-gate").classList.add("visible");
        const errorBox=$("auth-error");
        if(errorBox) errorBox.textContent="Impossible de restaurer ta session. Connecte-toi pour continuer.";
      }finally{
        button.disabled=false;
      }
    };

    const reducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(finishTransition,reducedMotion?350:1900);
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
  $("profile-signout").addEventListener("click",signOut);

  $("vocab-search").addEventListener("input",()=>{
    if($("vocabulary-screen").classList.contains("active")) renderVocabularyOnly();
  });
}

/* -------------------- DÉMARRAGE -------------------- */

async function startApp(){
  createAuthInterface();
  updateUI();
  initEvents();
  renderThemes();
  renderBadges();

  const showPasswordRecovery=(session)=>{
    if(!session?.user?.id) return false;
    $("auth-entry").classList.add("auth-hidden");
    $("auth-flow").classList.remove("auth-hidden");
    passwordRecoveryActive=true;
    recoveryUserId=session.user.id;
    $("auth-tabs").classList.add("auth-hidden");
    $("auth-form").classList.add("auth-hidden");
    $("auth-forgot").classList.add("auth-hidden");
    $("auth-class-toggle").classList.add("auth-hidden");
    $("auth-class-wrap").classList.add("auth-hidden");
    $("auth-recovery-form").classList.remove("auth-hidden");
    $("auth-error").className="auth-error";
    $("auth-error").textContent="Adresse e-mail vérifiée. Choisis maintenant un nouveau mot de passe.";
    $("auth-gate").classList.add("visible");
    $("auth-new-password").focus();
    return true;
  };

  // Écouter les événements Auth avant de récupérer la session afin de ne
  // pas manquer le retour du lien sécurisé (flux implicite ou PKCE).
  db.auth.onAuthStateChange((event,session)=>{
    if(event==="PASSWORD_RECOVERY"){
      if(!showPasswordRecovery(session)){
        $("auth-gate").classList.add("visible");
        $("auth-error").textContent="Le lien a été reçu, mais la session de vérification est absente. Demande un nouveau lien.";
      }
    }
    if(event==="SIGNED_OUT"){
      clearTimeout(syncTimer);
      currentUser=null;
      currentRole="student";
      currentClass=null;
      passwordRecoveryActive=false;
      recoveryUserId=null;
      removeTeacherNavigation();
      removeCreatorNavigation();
      $("application").classList.add("hidden");
      $("auth-gate").classList.add("visible");
    }
  });

  const {data:sessionData,error}=await db.auth.getSession();
  if(error) console.warn("Session :",error.message);

  // Un lien de récupération implicite doit contenir un jeton et ouvrir
  // une session valide. getUser() vérifie le compte auprès de Supabase.
  if(window.location.hash.includes("type=recovery")){
    const params=new URLSearchParams(window.location.hash.slice(1));
    const recoveryError=params.get("error_description")||params.get("error");
    if(recoveryError){
      $("auth-entry").classList.add("auth-hidden");
      $("auth-flow").classList.remove("auth-hidden");
      $("auth-gate").classList.add("visible");
      $("auth-error").textContent="Le lien de réinitialisation est invalide ou expiré. Demande un nouvel e-mail.";
    }else{
      const {data:recoveryData,error:recoverySessionError}=await db.auth.getSession();
      if(!recoverySessionError && recoveryData?.session){
        const {data:verifiedData,error:verifiedError}=await db.auth.getUser();
        if(!verifiedError && verifiedData?.user?.id===recoveryData.session.user.id){
          showPasswordRecovery(recoveryData.session);
        }else{
          $("auth-entry").classList.add("auth-hidden");
          $("auth-flow").classList.remove("auth-hidden");
          $("auth-gate").classList.add("visible");
          $("auth-error").textContent="La vérification du lien a échoué. Demande un nouveau lien de réinitialisation.";
        }
      }else{
        $("auth-entry").classList.add("auth-hidden");
        $("auth-flow").classList.remove("auth-hidden");
        $("auth-gate").classList.add("visible");
        $("auth-error").textContent="La session de réinitialisation n'a pas pu être ouverte. Demande un nouveau lien et ouvre-le dans le même navigateur.";
      }
    }
  }

  // La présentation reste toujours visible au chargement, même si une session existe.
  // La session sera restaurée uniquement après le clic sur « Démarrer ».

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

/* =========================================================
   MANDARIN GO — évolutions pédagogiques et profil
   ========================================================= */
defaultData.examResults = {};
defaultData.bio = "";
if (!data.examResults || typeof data.examResults !== "object" || Array.isArray(data.examResults)) data.examResults = {};
if (typeof data.bio !== "string") data.bio = "";

// Un thème suivant n'est accessible qu'après une évaluation réussie.
// Les anciennes leçons déjà terminées restent reconnues pour ne pas
// verrouiller rétroactivement les comptes existants.
isThemeUnlocked = function(index){
  if(index === 0) return true;
  const previous = themes[index - 1];
  if(!previous) return false;
  const result = data.examResults?.[previous.id];
  if(result && result.passed === true && Number(result.score) >= 15) return true;
  return data.lessons.includes(previous.id) && !result;
};

// Lecture automatique de la question, une seconde après son affichage.
const originalShowQuestion = showQuestion;
showQuestion = function(){
  originalShowQuestion();
  const questionWord = currentTheme?.words?.[questionIndex]?.[0];
  if(questionWord){
    clearTimeout(showQuestion.voiceTimer);
    showQuestion.voiceTimer = setTimeout(()=>speak(questionWord),1000);
  }
};

// Évaluation sur 20, quel que soit le nombre de questions du quiz.
finishLesson = function(){
  const total = currentTheme.words.length;
  const score = total ? (correctAnswers / total) * 20 : 0;
  const passed = score >= 15;
  data.examResults[currentTheme.id] = {
    score: Math.round(score * 10) / 10,
    passed,
    correct: correctAnswers,
    total,
    completedAt: new Date().toISOString()
  };

  let newBadge = null;
  if(passed){
    if(!data.lessons.includes(currentTheme.id)) data.lessons.push(currentTheme.id);
    earnedXP = 10 + correctAnswers * 2;
    data.gems += correctAnswers;
    addXP(earnedXP);
    if(data.lessons.length >= 1 && unlockBadge("first")) newBadge = BADGES.find(b=>b.id==="first");
    if(data.learned.length >= 5 && unlockBadge("words5")) newBadge = BADGES.find(b=>b.id==="words5");
    if(correctAnswers === total && unlockBadge("perfect")) newBadge = BADGES.find(b=>b.id==="perfect");
    if(data.lessons.length >= 3 && unlockBadge("three")) newBadge = BADGES.find(b=>b.id==="three");
    if(data.xp >= 100 && unlockBadge("xp100")) newBadge = BADGES.find(b=>b.id==="xp100");
  }else{
    // Petite récompense d'encouragement, sans valider le parcours.
    earnedXP = correctAnswers;
    if(earnedXP) addXP(earnedXP);
  }

  saveData();
  $("result-xp").textContent = passed ? `+${earnedXP}` : `+${earnedXP} (entraînement)`;
  $("result-correct").textContent = `${correctAnswers}/${total}`;
  $("result-title").textContent = passed ? (score === 20 ? "Parfait ! 🏆" : "Étape validée !") : "Encore un petit effort !";
  $("result-message").textContent = passed
    ? `Tu as obtenu ${score.toFixed(1).replace(".",",")}/20. Tu peux débloquer la suite du parcours.`
    : `Tu as obtenu ${score.toFixed(1).replace(".",",")}/20. Il faut au moins 15/20 pour débloquer la suite. Revois les mots et réessaie !`;
  $("result-mascot").textContent = passed ? "🐼🏆" : "🐼💪";
  $("result-new-badge").classList.toggle("hidden",!newBadge);
  if(newBadge) $("result-new-badge").textContent = `${newBadge.icon} Nouveau badge : ${newBadge.title}`;

  let retry = $("result-retry");
  if(!retry){
    retry = document.createElement("button");
    retry.id = "result-retry";
    retry.className = "secondary-btn";
    retry.textContent = "Recommencer la leçon";
    $("result-home").insertAdjacentElement("afterend",retry);
    retry.addEventListener("click",startLesson);
  }
  retry.classList.toggle("hidden",passed);
  $("result-home").textContent = "Retour aux univers →";
  updateUI();
  renderBadges();
  showScreen("result-screen");
  if(passed) celebrate();
};

// Bio du profil : enregistrée dans profiles (et non dans une donnée publique).
const originalShowProfile = showProfile;
showProfile = function(){
  originalShowProfile();
  if(!$("profile-bio")){
    const panel = document.createElement("div");
    panel.className = "customize-panel profile-bio-panel";
    panel.innerHTML = '<h3>Ma bio</h3><textarea id="profile-bio" maxlength="240" rows="3" placeholder="Présente-toi en quelques mots…"></textarea><p class="auth-note">Évite les informations personnelles sensibles.</p>';
    $("profile-screen").querySelector(".profile-panel").insertAdjacentElement("afterend",panel);
    $("profile-bio").addEventListener("change",()=>{data.bio=$("profile-bio").value.trim();});
  }
  $("profile-bio").value = data.bio || "";
};
const originalSaveProfile = saveProfile;
saveProfile = function(){
  originalSaveProfile();
  data.bio = $("profile-bio")?.value.trim().slice(0,240) || "";
  saveData();
  if(currentUser){
    db.from("profiles").update({bio:data.bio}).eq("id",currentUser.id)
      .then(({error})=>{ if(error) showToast("Bio non synchronisée : "+error.message); });
  }
};
const originalEnterApplication = enterApplication;
enterApplication = async function(user){
  await originalEnterApplication(user);
  const {data:profile,error} = await db.from("profiles").select("bio").eq("id",user.id).maybeSingle();
  if(!error && profile){
    data.bio = profile.bio || "";
    saveData();
  }
};

// Schéma vertical animé avec un fil conducteur entre les étapes.
(function addLearningPathStyles(){
  if(document.getElementById("learning-path-styles")) return;
  const style = document.createElement("style");
  style.id = "learning-path-styles";
  style.textContent = `
    #themes-grid{position:relative;padding:8px 0 8px 24px}
    #themes-grid:before{content:"";position:absolute;left:37px;top:30px;bottom:30px;width:3px;border-radius:4px;background:linear-gradient(#55a5ff,#28486c 75%,transparent);opacity:.8}
    #themes-grid .theme-card{z-index:1;transform-origin:left center;animation:pathCardIn .5s both}
    #themes-grid .theme-card.is-current{outline:1px solid #55a5ff;box-shadow:0 0 25px #398bfa30}
    #themes-grid .theme-card.is-complete{border-color:#3a9c83}
    #profile-bio{display:block;width:100%;max-width:620px;box-sizing:border-box;margin-top:8px;padding:12px;border-radius:12px;border:1px solid #315272;background:#102640;color:#eaf2ff;font:inherit;resize:vertical}
    #result-retry{display:block;width:100%;margin-top:10px}
    @keyframes pathCardIn{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:translateX(0)}}
    @media(prefers-reduced-motion:reduce){#themes-grid .theme-card{animation:none}}
  `;
  document.head.appendChild(style);
})();


/* =========================================================
   MANDARIN GO — outils de classe, messages et notifications
   ========================================================= */
function addStudentNavigation(){
  if($("student-class-nav")) return;
  const button=document.createElement("button");
  button.id="student-class-nav";
  button.className="profile-chip";
  button.textContent="🎒 Ma classe";
  button.style.marginLeft="8px";
  button.addEventListener("click",showStudentDashboard);
  document.querySelector(".topbar-right")?.appendChild(button);
}
function removeStudentNavigation(){ $("student-class-nav")?.remove(); }

function ensureStudentScreen(){
  if($("student-screen")) return;
  const section=document.createElement("section");
  section.id="student-screen";
  section.className="screen";
  section.innerHTML='<div class="page-heading"><span class="eyebrow">ESPACE ÉLÈVE</span><h1>Ma classe 🎒</h1><p class="subtitle">Tes exercices, les messages de ton professeur et les retours sur ton travail.</p></div><div id="student-class-content">Chargement…</div>';
  document.querySelector("main").appendChild(section);
}
function showStudentDashboard(){
  if(currentRole!=="student") return;
  ensureStudentScreen();
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.remove("active"));
  $("student-screen").classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});
  loadStudentDashboard();
}

async function renderMessagesPanel(classroom,mode,studentList=[]){
  const panel=document.createElement("div");
  panel.className="teacher-panel";
  const heading=document.createElement("h3");
  heading.textContent="Messages de la classe";
  const list=document.createElement("div");
  list.style.maxHeight="260px";
  list.style.overflowY="auto";
  list.style.margin="12px 0";
  list.textContent="Chargement des messages…";
  const form=document.createElement("form");
  form.style.display="grid";
  form.style.gap="8px";
  const textarea=document.createElement("textarea");
  textarea.maxLength=1500;
  textarea.required=true;
  textarea.rows=2;
  textarea.placeholder=mode==="teacher"?"Écrire à toute la classe…":"Écrire à ton professeur…";
  textarea.style.cssText="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;background:#091b30;color:white;border:1px solid #365577;font:inherit";
  const send=document.createElement("button");
  send.type="submit";
  send.className="primary-btn";
  send.textContent="Envoyer";
  form.append(textarea,send);
  panel.append(heading,list,form);

  const {data:messages,error}=await db.from("class_messages")
    .select("id,sender_id,recipient_id,body,created_at")
    .eq("class_id",classroom.id)
    .order("created_at",{ascending:true})
    .limit(60);
  if(error){
    list.textContent="Messages indisponibles pour le moment.";
  }else if(!messages?.length){
    list.textContent="Aucun message pour le moment. Tu peux commencer la conversation.";
  }else{
    const senderIds=[...new Set(messages.map(m=>m.sender_id))];
    const {data:senders}=await db.from("profiles").select("id,display_name").in("id",senderIds);
    const names=new Map((senders||[]).map(p=>[p.id,p.display_name||"Utilisateur"]));
    list.innerHTML="";
    messages.forEach(message=>{
      const item=document.createElement("div");
      item.style.cssText="padding:9px 11px;margin:6px 0;border-radius:12px;background:#0b1c31;border:1px solid #294969";
      const author=document.createElement("strong");
      author.textContent=message.sender_id===currentUser.id?"Moi":(names.get(message.sender_id)||"Membre de la classe");
      const body=document.createElement("p");
      body.textContent=message.body;
      body.style.margin="4px 0";
      const date=document.createElement("small");
      date.textContent=new Date(message.created_at).toLocaleString("fr-FR");
      date.style.color="#9db2cb";
      item.append(author,body,date);
      list.appendChild(item);
    });
    list.scrollTop=list.scrollHeight;
  }

  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const body=textarea.value.trim();
    if(!body) return;
    send.disabled=true;
    const recipient=mode==="teacher"?null:classroom.teacher_id;
    const {error:sendError}=await db.from("class_messages").insert({
      class_id:classroom.id,sender_id:currentUser.id,recipient_id:recipient,body
    });
    send.disabled=false;
    if(sendError){showToast("Message non envoyé : "+sendError.message);return;}
    textarea.value="";
    // La notification est créée côté base par un trigger sécurisé.
    const refreshed=await renderMessagesPanel(classroom,mode,studentList);
    panel.replaceWith(refreshed);
  });
  return panel;
}

async function renderNotificationsPanel(){
  const panel=document.createElement("div");
  panel.className="teacher-panel";
  panel.innerHTML="<h3>Notifications 🔔</h3>";
  const list=document.createElement("div");
  list.textContent="Chargement…";
  panel.appendChild(list);
  const {data:items,error}=await db.from("user_notifications")
    .select("id,title,body,created_at,read_at")
    .eq("user_id",currentUser.id)
    .order("created_at",{ascending:false})
    .limit(30);
  list.innerHTML="";
  if(error){list.textContent="Notifications indisponibles.";return panel;}
  if(!items?.length){list.textContent="Aucune notification pour le moment.";return panel;}
  items.forEach(item=>{
    const row=document.createElement("div");
    row.style.cssText="padding:10px;margin:7px 0;border-radius:12px;background:#0b1c31;border:1px solid #294969";
    const title=document.createElement("strong");title.textContent=item.title;
    const body=document.createElement("p");body.textContent=item.body;body.style.margin="5px 0";
    const date=document.createElement("small");date.textContent=new Date(item.created_at).toLocaleString("fr-FR");date.style.color="#9db2cb";
    row.append(title,body,date);
    if(!item.read_at){
      const read=document.createElement("button");read.className="secondary-btn";read.textContent="Marquer comme lu";
      read.addEventListener("click",async()=>{
        const {error:updateError}=await db.from("user_notifications").update({read_at:new Date().toISOString()}).eq("id",item.id);
        if(!updateError){row.style.opacity=".55";read.remove();}
      });
      row.appendChild(read);
    }
    list.appendChild(row);
  });
  return panel;
}

const baseEnsureTeacherScreen=ensureTeacherScreen;
ensureTeacherScreen=function(){
  baseEnsureTeacherScreen();
  if(!$("teacher-extra-tools")){
    const area=document.createElement("div");
    area.id="teacher-extra-tools";
    area.innerHTML='<div class="teacher-panel"><h3>Suivi des exercices et appréciations</h3><div id="teacher-extra-content">Chargement…</div></div><div id="teacher-notifications"></div>';
    $("teacher-screen").appendChild(area);
  }
};

loadTeacherClasses=async function(){
  const target=$("teacher-classes");
  if(!target) return;
  target.textContent="Chargement…";
  const {data:classes,error}=await db.from("classes")
    .select("id,name,join_code,created_at")
    .eq("teacher_id",currentUser.id).order("created_at",{ascending:false});
  if(error){target.textContent="Impossible de charger les classes : "+error.message;return;}
  if(!classes?.length){target.textContent="Tu n'as pas encore créé de classe.";return;}
  target.innerHTML="";
  const extra=$("teacher-extra-content");
  extra.innerHTML="";
  for(const classroom of classes){
    const card=document.createElement("div");card.className="teacher-class";
    const title=document.createElement("h3");title.textContent=classroom.name;
    const code=document.createElement("p");code.textContent="Code de classe : "+classroom.join_code;
    const {data:members}=await db.from("class_members").select("student_id").eq("class_id",classroom.id);
    const memberIds=(members||[]).map(m=>m.student_id);
    const {data:profiles}=memberIds.length?await db.from("profiles").select("id,display_name").in("id",memberIds):{data:[]};
    const {data:progresses}=memberIds.length?await db.from("student_progress").select("student_id,data").in("student_id",memberIds):{data:[]};
    const {data:assignments}=await db.from("class_assignments").select("id,title,theme_id,due_at").eq("class_id",classroom.id).order("created_at",{ascending:false});
    const {data:statuses}=assignments?.length?await db.from("assignment_status").select("assignment_id,student_id,status").in("assignment_id",assignments.map(a=>a.id)):{data:[]};
    const progressById=new Map((progresses||[]).map(p=>[p.student_id,p.data||{}]));
    const names=new Map((profiles||[]).map(p=>[p.id,p.display_name||"Élève"]));
    const statusByKey=new Map((statuses||[]).map(s=>[s.assignment_id+":"+s.student_id,s.status]));
    const summary=document.createElement("p");
    const classProgress=memberIds.length?Math.round(memberIds.reduce((sum,id)=>{
      const p=progressById.get(id)||{};
      return sum+Math.min(100,Math.round(((p.lessons||[]).length/themes.length)*100));
    },0)/memberIds.length):0;
    summary.textContent=memberIds.length+" élève(s) · progression moyenne "+classProgress+" %";
    card.append(title,code,summary);
    const roster=document.createElement("div");
    if(!memberIds.length) roster.textContent="Aucun élève pour le moment.";
    for(const id of memberIds){
      const p=progressById.get(id)||{};
      const row=document.createElement("div");row.className="teacher-student";
      const identity=document.createElement("div");
      const name=document.createElement("strong");name.textContent=names.get(id)||"Élève";
      const pct=Math.min(100,Math.round(((p.lessons||[]).length/themes.length)*100));
      const detail=document.createElement("small");detail.style.display="block";detail.style.color="#9db2cb";
      const exams=p.examResults||{};
      const scores=Object.entries(exams).map(([themeId,result])=>themes.find(t=>t.id===themeId)?.title+": "+result.score+"/20").join(" · ");
      detail.textContent=(p.xp||0)+" XP · "+pct+" % du parcours"+(scores?" · "+scores:"");
      identity.append(name,detail);row.appendChild(identity);roster.appendChild(row);
      const feedback=document.createElement("form");feedback.style.cssText="display:flex;gap:7px;flex-wrap:wrap;margin:8px 0";
      const kind=document.createElement("select");kind.innerHTML='<option value="note">Appréciation</option><option value="sanction">Sanction</option>';
      const content=document.createElement("input");content.required=true;content.maxLength=500;content.placeholder="Écrire un retour…";content.style.flex="1";
      const save=document.createElement("button");save.type="submit";save.textContent="Ajouter";save.className="secondary-btn";
      feedback.append(kind,content,save);
      feedback.addEventListener("submit",async e=>{
        e.preventDefault();save.disabled=true;
        const {error:saveError}=await db.from("teacher_feedback").insert({class_id:classroom.id,teacher_id:currentUser.id,student_id:id,kind:kind.value,content:content.value.trim()});
        save.disabled=false;
        if(saveError){showToast("Retour non enregistré : "+saveError.message);return;}
        await db.from("user_notifications").insert({user_id:id,title:kind.value==="sanction"?"Information de ton professeur":"Nouvelle appréciation",body:content.value.trim().slice(0,480)});
        content.value="";showToast("Retour enregistré.");
      });
      roster.appendChild(feedback);
    }
    card.appendChild(roster);target.appendChild(card);

    const assignmentPanel=document.createElement("div");assignmentPanel.className="teacher-panel";
    const assignmentTitle=document.createElement("h4");assignmentTitle.textContent="Exercices — "+classroom.name;
    const form=document.createElement("form");form.style.cssText="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0";
    const input=document.createElement("input");input.required=true;input.maxLength=160;input.placeholder="Ex. Réviser les salutations";input.style.flex="1";
    const due=document.createElement("input");due.type="date";due.setAttribute("aria-label","Date limite");
    const submit=document.createElement("button");submit.type="submit";submit.className="primary-btn";submit.textContent="Donner l'exercice";
    form.append(input,due,submit);
    form.addEventListener("submit",async e=>{
      e.preventDefault();submit.disabled=true;
      const dueAt=due.value?new Date(due.value+"T23:59:00").toISOString():null;
      const {error:insertError}=await db.from("class_assignments").insert({class_id:classroom.id,teacher_id:currentUser.id,title:input.value.trim(),due_at:dueAt});
      submit.disabled=false;
      if(insertError){showToast("Exercice non créé : "+insertError.message);return;}
      for(const id of memberIds){
        await db.from("user_notifications").insert({user_id:id,title:"Nouvel exercice",body:input.value.trim().slice(0,480)});
      }
      showToast("Exercice publié et élèves notifiés.");
      loadTeacherClasses();
    });
    assignmentPanel.append(assignmentTitle,form);
    (assignments||[]).forEach(a=>{
      const item=document.createElement("p");
      const done=(statuses||[]).filter(s=>s.assignment_id===a.id&&s.status==="completed").length;
      item.textContent=a.title+" · "+done+"/"+memberIds.length+" terminé(s)"+(a.due_at?" · échéance "+new Date(a.due_at).toLocaleDateString("fr-FR"):"");
      assignmentPanel.appendChild(item);
    });
    extra.appendChild(assignmentPanel);
    extra.appendChild(await renderMessagesPanel(classroom,"teacher",profiles||[]));
  }
  const notifications=await renderNotificationsPanel();
  $("teacher-notifications").replaceChildren(notifications);
};

async function loadStudentDashboard(){
  const target=$("student-class-content");
  target.textContent="Chargement…";
  const {data:members,error}=await db.from("class_members").select("class_id").eq("student_id",currentUser.id);
  if(error){target.textContent="Impossible de charger ta classe.";return;}
  if(!members?.length){
    target.textContent="Tu n'as pas encore rejoint de classe. Utilise ton code de classe sur l'écran de connexion.";
    target.appendChild(await renderNotificationsPanel());
    return;
  }
  target.innerHTML="";
  for(const member of members){
    const {data:classroom}=await db.from("classes").select("id,name,teacher_id").eq("id",member.class_id).maybeSingle();
    if(!classroom) continue;
    const panel=document.createElement("div");panel.className="teacher-panel";
    const title=document.createElement("h3");title.textContent=classroom.name;
    panel.appendChild(title);
    const {data:assignments}=await db.from("class_assignments").select("id,title,due_at").eq("class_id",classroom.id).order("created_at",{ascending:false});
    const {data:statuses}=assignments?.length?await db.from("assignment_status").select("assignment_id,status").in("assignment_id",assignments.map(a=>a.id)):{data:[]};
    if(!assignments?.length){
      const empty=document.createElement("p");empty.textContent="Aucun exercice demandé pour le moment.";panel.appendChild(empty);
    }
    for(const assignment of assignments||[]){
      const row=document.createElement("div");row.className="teacher-student";
      const textNode=document.createElement("span");textNode.textContent=assignment.title+(assignment.due_at?" · à rendre le "+new Date(assignment.due_at).toLocaleDateString("fr-FR"):"");
      const completed=(statuses||[]).some(s=>s.assignment_id===assignment.id&&s.status==="completed");
      const button=document.createElement("button");button.className="secondary-btn";button.textContent=completed?"✓ Terminé":"Marquer comme fait";button.disabled=completed;
      button.addEventListener("click",async()=>{
        const {error:updateError}=await db.from("assignment_status").upsert({assignment_id:assignment.id,student_id:currentUser.id,status:"completed",completed_at:new Date().toISOString(),updated_at:new Date().toISOString()},{onConflict:"assignment_id,student_id"});
        if(updateError){showToast("Mise à jour impossible : "+updateError.message);return;}
        showToast("Exercice marqué comme terminé !");
        loadStudentDashboard();
      });
      row.append(textNode,button);panel.appendChild(row);
    }
    const {data:feedback}=await db.from("teacher_feedback").select("kind,content,created_at").eq("student_id",currentUser.id).eq("class_id",classroom.id).order("created_at",{ascending:false}).limit(20);
    const feedbackTitle=document.createElement("h4");feedbackTitle.textContent="Appréciations et remarques";panel.appendChild(feedbackTitle);
    (feedback||[]).forEach(item=>{
      const p=document.createElement("p");p.textContent=(item.kind==="sanction"?"⚠️ Sanction : ":"✍️ Appréciation : ")+item.content;panel.appendChild(p);
    });
    target.appendChild(panel);
    target.appendChild(await renderMessagesPanel(classroom,"student"));
  }
  target.appendChild(await renderNotificationsPanel());
}

const previousEnterForClass=enterApplication;
enterApplication=async function(user){
  await previousEnterForClass(user);
  if(currentRole==="student") addStudentNavigation();
  else removeStudentNavigation();
};

// Outils de publication du Créateur : annonce à tous les comptes concernés.
const previousEnsureCreator=ensureCreatorScreen;
ensureCreatorScreen=function(){
  previousEnsureCreator();
  if(!$("creator-announcement")){
    const panel=document.createElement("div");panel.id="creator-announcement";panel.className="teacher-panel";
    panel.innerHTML='<h3>Annonce générale 🔔</h3><input id="creator-announcement-title" maxlength="120" placeholder="Titre de l’annonce"><textarea id="creator-announcement-body" maxlength="500" rows="3" placeholder="Message à transmettre aux utilisateurs"></textarea><button id="creator-announcement-send">Envoyer à tous les comptes</button>';
    $("creator-screen").insertBefore(panel,$("creator-signout"));
    $("creator-announcement-body").style.cssText="display:block;width:100%;box-sizing:border-box;margin:10px 0;padding:12px;border-radius:10px;background:#091b30;color:white;border:1px solid #365577;font:inherit";
    $("creator-announcement-send").addEventListener("click",async()=>{
      const title=$("creator-announcement-title").value.trim();
      const body=$("creator-announcement-body").value.trim();
      if(!title||!body){showToast("Ajoute un titre et un message.");return;}
      const {data:users,error}=await db.from("profiles").select("id");
      if(error){showToast("Liste des comptes indisponible.");return;}
      const rows=(users||[]).filter(u=>u.id!==currentUser.id).map(u=>({user_id:u.id,title,body}));
      for(let i=0;i<rows.length;i+=100){
        const {error:sendError}=await db.from("user_notifications").insert(rows.slice(i,i+100));
        if(sendError){showToast("Annonce partiellement envoyée : "+sendError.message);return;}
      }
      $("creator-announcement-title").value="";$("creator-announcement-body").value="";
      showToast("Annonce envoyée à "+rows.length+" compte(s).");
    });
  }
};


/* Le compte Créateur est protégé par son authentification Supabase
   (identifiant + mot de passe). Aucun code e-mail n'est demandé à chaque connexion,
   afin de ne pas bloquer l'accès lorsque le SMTP n'est pas configuré. */

/* Badges obtenus également visibles depuis le profil personnel. */
const showProfileBeforeBadges=showProfile;
showProfile=function(){
  showProfileBeforeBadges();
  let panel=$("profile-badges");
  if(!panel){
    panel=document.createElement("section");
    panel.id="profile-badges";
    panel.className="customize-panel";
    $("profile-screen").appendChild(panel);
  }
  panel.innerHTML="<h3>Mes badges reçus 🏅</h3>";
  const earned=BADGES.filter(b=>data.badges.includes(b.id));
  if(!earned.length){
    const empty=document.createElement("p");
    empty.textContent="Tes premiers badges apparaîtront ici après tes réussites.";
    empty.style.color="#9db2cb";
    panel.appendChild(empty);
  }else{
    const list=document.createElement("div");
    list.className="badges-list";
    earned.forEach(b=>{
      const item=document.createElement("div");
      item.className="badge-item unlocked";
      const icon=document.createElement("span");icon.textContent=b.icon;
      const title=document.createElement("strong");title.textContent=b.title;
      const description=document.createElement("small");description.textContent=b.desc;
      item.append(icon,title,description);
      list.appendChild(item);
    });
    panel.appendChild(list);
  }
};

function enableEmojiRendering(){
  // Rendu identique sur Windows, macOS et mobile : SVG Twemoji + police emoji Windows en secours.
  const emojiStyle=document.createElement("style");
  emojiStyle.id="twemoji-render-style";
  emojiStyle.textContent=`
    body{font-family:"Nunito","Segoe UI Emoji","Segoe UI Symbol","Apple Color Emoji","Noto Color Emoji",sans-serif}
    button,input,select,textarea{font-family:inherit}
    img.emoji{
      display:inline-block!important;
      width:1.15em!important;
      height:1.15em!important;
      margin:0 .08em!important;
      vertical-align:-.2em!important;
      object-fit:contain;
      image-rendering:auto;
    }
    .intro-panda,.mascot,.avatar,.emoji-icon{font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif}
  `;
  if(!document.getElementById("twemoji-render-style")) document.head.appendChild(emojiStyle);

  const parseEmoji=(root)=>{
    if(!window.twemoji||!root) return;
    try{
      window.twemoji.parse(root,{
        folder:"svg",
        ext:".svg",
        base:"https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/"
      });
    }catch(error){console.warn("Rendu emoji indisponible :",error);}
  };

  let observerStarted=false;
  const observeEmojiChanges=()=>{
    if(observerStarted||!document.body) return;
    observerStarted=true;
    parseEmoji(document.body);
    const observer=new MutationObserver(records=>{
      for(const record of records){
        if(record.type==="characterData"){
          if(record.target.parentElement) parseEmoji(record.target.parentElement);
          continue;
        }
        record.addedNodes.forEach(node=>{
          if(node.nodeType===Node.ELEMENT_NODE){
            if(node.matches("img.emoji")) return;
            parseEmoji(node);
          }else if(node.nodeType===Node.TEXT_NODE&&node.parentElement){
            parseEmoji(node.parentElement);
          }
        });
      }
    });
    observer.observe(document.body,{childList:true,subtree:true,characterData:true});
  };

  if(window.twemoji){observeEmojiChanges();return;}
  const script=document.createElement("script");
  script.src="https://cdn.jsdelivr.net/npm/@twemoji/api@14.0.2/dist/twemoji.min.js";
  script.async=true;
  script.onload=observeEmojiChanges;
  script.onerror=()=>console.warn("La bibliothèque emoji est bloquée. La police emoji intégrée au système sera utilisée.");
  document.head.appendChild(script);
}
enableEmojiRendering();
startApp();


/* -------------------- SUGGESTIONS DU SITE : SUIVI CRÉATEUR -------------------- */
// Les suggestions marquées « Traitée » sont supprimées automatiquement
// par un trigger Supabase après la mise à jour du statut.
const ensureCreatorScreenWithSuggestions = ensureCreatorScreen;
ensureCreatorScreen = function(){
  ensureCreatorScreenWithSuggestions();
  if(!$("creator-suggestions")){
    const panel=document.createElement("section");
    panel.id="creator-suggestions";
    panel.className="teacher-panel";
    panel.innerHTML='<h3>Messages · Suggestions des utilisateurs 💬</h3><p class="auth-note">Les suggestions traitées sont supprimées automatiquement.</p><div id="creator-suggestions-list">Chargement des suggestions…</div>';
    $("creator-screen").insertBefore(panel,$("creator-signout"));
  }
};

async function renderCreatorSuggestions(){
  if(currentRole!=="creator" || !$("creator-suggestions-list")) return;
  const target=$("creator-suggestions-list");
  target.textContent="Chargement des suggestions…";
  const {data:suggestions,error}=await db
    .from("platform_suggestions")
    .select("id,sender_name,sender_role,category,message,status,created_at")
    .order("created_at",{ascending:false})
    .limit(100);
  if(error){
    target.textContent="Impossible de charger les suggestions pour le moment.";
    console.warn("Suggestions Créateur :",error.message);
    return;
  }
  target.replaceChildren();
  if(!suggestions?.length){
    const empty=document.createElement("p");
    empty.className="auth-note";
    empty.textContent="Aucune suggestion en attente. Les messages traités ne sont plus affichés ici.";
    target.appendChild(empty);
    return;
  }

  const labels={new:"Nouvelle",read:"Lue",planned:"Prévue",done:"Traitée"};
  suggestions.forEach(suggestion=>{
    const card=document.createElement("article");
    card.style.cssText="padding:14px;margin:12px 0;border:1px solid #365577;border-radius:13px;background:#0b1d32";
    const top=document.createElement("div");
    top.style.cssText="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap";
    const heading=document.createElement("strong");
    const roleLabel=suggestion.sender_role==="teacher"?"Professeur":suggestion.sender_role==="creator"?"Créateur":"Élève";
    heading.textContent=(suggestion.sender_name||"Utilisateur")+" · "+roleLabel;
    const date=document.createElement("small");
    date.style.color="#9db2cb";
    date.textContent=suggestion.created_at?new Date(suggestion.created_at).toLocaleString("fr-FR"):"";
    top.append(heading,date);
    const category=document.createElement("p");
    category.style.cssText="margin:9px 0 4px;color:#8fc2ff;font-weight:800";
    category.textContent=suggestion.category||"Autre";
    const body=document.createElement("p");
    body.style.cssText="margin:5px 0 12px;white-space:pre-wrap;overflow-wrap:anywhere";
    body.textContent=suggestion.message||"";
    const controls=document.createElement("div");
    controls.style.cssText="display:flex;align-items:center;gap:10px;flex-wrap:wrap";
    const label=document.createElement("label");
    label.textContent="Statut :";
    const select=document.createElement("select");
    select.setAttribute("aria-label","Statut de la suggestion");
    select.style.cssText="padding:9px;border-radius:9px;background:#091b30;color:white;border:1px solid #365577";
    ["new","read","planned","done"].forEach(value=>{
      const option=document.createElement("option");
      option.value=value;
      option.textContent=labels[value];
      select.appendChild(option);
    });
    select.value=suggestion.status||"new";
    select.addEventListener("change",async()=>{
      select.disabled=true;
      const nextStatus=select.value;
      const {error:updateError}=await db
        .from("platform_suggestions")
        .update({status:nextStatus})
        .eq("id",suggestion.id);
      if(updateError){
        showToast("Statut non modifié : "+updateError.message);
        select.disabled=false;
        select.value=suggestion.status||"new";
        return;
      }
      if(nextStatus==="done"){
        showToast("Suggestion traitée et supprimée automatiquement.");
      }else{
        showToast("Statut de la suggestion mis à jour.");
      }
      await renderCreatorSuggestions();
    });
    label.appendChild(select);
    controls.appendChild(label);
    card.append(top,category,body,controls);
    target.appendChild(card);
  });
}

const loadCreatorDashboardWithSuggestions=loadCreatorDashboard;
loadCreatorDashboard=async function(){
  await loadCreatorDashboardWithSuggestions();
  await renderCreatorSuggestions();
};
