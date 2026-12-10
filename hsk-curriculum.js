/* ZENORA — Parcours structuré HSK 1 à 6
   Couche pédagogique progressive : compétences validées séparément.
   Les contenus HSK 2–6 sont structurés et restent verrouillés tant que le niveau précédent n'est pas validé.
*/
(() => {
  const HSK_SKILLS = [
    {id:"listening", name:"Écouter", icon:"🎧", desc:"Comprendre des mots et de courts messages à l'oral."},
    {id:"speaking", name:"Parler", icon:"🗣️", desc:"Prononcer et répondre à voix haute."},
    {id:"reading", name:"Lire", icon:"📖", desc:"Reconnaître les caractères et comprendre des phrases."},
    {id:"writing", name:"Écrire", icon:"✍️", desc:"Écrire les caractères et construire des phrases."},
    {id:"vocabulary", name:"Vocabulaire", icon:"🧩", desc:"Mémoriser et employer les mots du niveau."},
    {id:"grammar", name:"Grammaire", icon:"🧠", desc:"Comprendre les règles et former des phrases."}
  ];

  const HSK_LEVELS = [
    {level:1,title:"Débutant",tag:"Les premiers échanges",goal:"Saluer, se présenter, parler de sa famille et comprendre des phrases très simples.",topics:["Salutations et politesse","Identité et présentation","Nombres, dates et heures","Famille et entourage","Nourriture et boissons","École et objets","Couleurs et descriptions"],grammar:["Phrase affirmative avec 是","Négation avec 不","Question avec 吗","Pronoms personnels","Nombres et classificateur 个"],units:["Faire connaissance","Parler de soi","Compter et se repérer","La famille et le quotidien","Réviser et se préparer"]},
    {level:2,title:"Élémentaire",tag:"La vie quotidienne",goal:"Communiquer dans les situations courantes : achats, transport, école, travail et loisirs.",topics:["Achats et prix","Transport et déplacements","École et travail","Loisirs et habitudes","Lieux et directions","Temps et fréquence"],grammar:["Marqueurs de temps","Adverbes de fréquence","Comparaison avec 比","Localisation avec 在","Quantités et classificateurs"],units:["Faire des achats","Se déplacer","Décrire ses habitudes","Organiser sa journée","Révision et examen blanc"]},
    {level:3,title:"Intermédiaire",tag:"Raconter et expliquer",goal:"Tenir une conversation simple et raconter des événements passés ou futurs.",topics:["Voyages et expériences","Santé et activités","Études et travail","Projets et événements","Opinions et préférences"],grammar:["Compléments de résultat","Compléments de durée","Compléments directionnels","Cause et conséquence","Repères du passé et du futur"],units:["Raconter une expérience","Parler de ses projets","Voyager et se déplacer","Expliquer un problème","Révision et examen blanc"]},
    {level:4,title:"Intermédiaire avancé",tag:"Exprimer ses idées",goal:"Comprendre des conversations courantes et expliquer clairement ses idées.",topics:["Émotions et relations","Société et culture","Environnement","Actualités du quotidien","Vie collective"],grammar:["Hypothèse et condition","Opposition et concession","Phrases complexes","Discours rapporté","Connecteurs logiques"],units:["Exprimer un avis","Comparer des points de vue","Parler de société","Développer une explication","Révision et examen blanc"]},
    {level:5,title:"Avancé",tag:"Lire et débattre",goal:"Lire des textes relativement longs et discuter de sujets abstraits.",topics:["Presse et médias","Littérature adaptée","Économie","Technologie","Éducation et recherche"],grammar:["Expressions idiomatiques","Nuances de registre","Structures argumentatives","Connecteurs avancés","Reformulation"],units:["Comprendre la presse","Lire un texte littéraire","Débattre d'une question","Présenter un argument","Révision et examen blanc"]},
    {level:6,title:"Maîtrise",tag:"Précision et fluidité",goal:"Comprendre des contenus authentiques et s'exprimer avec précision et fluidité.",topics:["Textes spécialisés","Débats et actualité","Littérature","Sciences et société","Communication formelle"],grammar:["Synonymes et nuances","Registres de langue","Idiomes et expressions","Rédaction structurée","Argumentation nuancée"],units:["Analyser des documents","Comprendre les nuances","Participer à un débat","Rédiger avec précision","Révision et examen blanc"]},
    {level:7,title:"Avancé supérieur · HSK 7–9",tag:"Parcours avancé regroupé",goal:"Comprendre des contenus complexes, analyser des textes spécialisés, argumenter et traduire avec précision.",topics:["Presse et documents spécialisés","Sciences, société et économie","Littérature et culture","Débats et argumentation","Traduction et interprétation"],grammar:["Nuances lexicales et stylistiques","Structures syntaxiques complexes","Idiomes et expressions soutenues","Cohésion et progression du discours","Reformulation et traduction"],units:["Analyser des textes complexes","Comprendre les registres","Défendre un point de vue","Traduire et reformuler","Préparation à l’épreuve HSK 7–9"]}
  ];

  const EXAMPLES = {
    grammar:[
      {q:"Pour demander « Tu vas bien ? », quelle phrase est correcte ?",a:["你好吗？","你是好。","吗你好？"],ok:0,why:"吗 se place à la fin d'une question oui/non."},
      {q:"Quelle phrase signifie « Je suis élève » ?",a:["我是学生。","我不学生。","学生是我吗。"],ok:0,why:"La structure de base est sujet + 是 + nom."},
      {q:"Comment nier simplement avec 不 ?",a:["我不是老师。","我吗老师。","老师我不吗。"],ok:0,why:"不 se place devant le verbe ou l'expression à nier."},
      {q:"Quelle phrase signifie « Merci » ?",a:["谢谢。","再见。","晚安。"],ok:0,why:"谢谢 est une formule de remerciement."}
    ],
    reading:[
      {q:"Que signifie « 我是学生。 » ?",a:["Je suis élève.","Je suis professeur.","Au revoir."],ok:0},
      {q:"Lis « 妈妈 ».",a:["Maman","Papa","Grand frère"],ok:0},
      {q:"Que signifie « 再见 » ?",a:["Au revoir","Merci","Bonjour"],ok:0},
      {q:"Lis « 我不懂。 ».",a:["Je ne comprends pas.","Je suis content.","Je m'appelle…"],ok:0}
    ]
  };

  function ensureProgress(){
    if(!data.hskProgress || typeof data.hskProgress!=="object") data.hskProgress={};
    for(const level of HSK_LEVELS){
      const key=String(level.level);
      if(!data.hskProgress[key]) data.hskProgress[key]={skills:{},units:{},examPassed:false,examBest:0};
    if(!data.hskReview || typeof data.hskReview!=="object") data.hskReview={};
      if(!data.hskProgress[key].skills) data.hskProgress[key].skills={};
      if(!data.hskProgress[key].units) data.hskProgress[key].units={};
    }
  }

  function levelPassed(level){
    ensureProgress();
    const p=data.hskProgress[String(level)];
    return !!p && HSK_SKILLS.every(skill=>p.skills[skill.id]===true) && p.examPassed===true;
  }

  function levelUnlocked(level){
    return level===1 || levelPassed(level-1);
  }

  function getHskWords(){
    return themes.flatMap(t=>t.words.map(w=>({hanzi:w[0],pinyin:w[1],fr:w[2],note:w[3],theme:t.title})));
  }

  function injectStyles(){
    if(document.getElementById("hsk-curriculum-style")) return;
    const style=document.createElement("style");
    style.id="hsk-curriculum-style";
    style.textContent=`
      .hsk-wrap{max-width:900px;margin:0 auto;padding:8px 0 34px}
      .hsk-intro{padding:25px;border:1px solid #294666;border-radius:22px;background:linear-gradient(135deg,#102b4b,#0c1c33);margin:14px 0 22px}
      .hsk-intro h1{margin:8px 0;font-size:clamp(25px,4vw,36px)}
      .hsk-intro p{color:#b6c9df;line-height:1.6;margin:8px 0}
      .hsk-level-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:13px}
      .hsk-level-card{width:100%;text-align:left;color:#edf5ff;background:#102541;border:1px solid #294666;border-radius:18px;padding:18px;cursor:pointer;transition:.2s}
      .hsk-level-card:hover:not(:disabled){transform:translateY(-3px);border-color:#55a5ff}
      .hsk-level-card:disabled{opacity:.48;cursor:not-allowed;filter:saturate(.55)}
      .hsk-level-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
      .hsk-level-number{font-size:25px;font-weight:1000;color:#83baff}
      .hsk-level-card h3{margin:8px 0 4px}
      .hsk-level-card p{color:#adc2da;font-size:13px;line-height:1.5;min-height:56px}
      .hsk-track{height:7px;border-radius:10px;background:#243c59;overflow:hidden;margin:12px 0 7px}
      .hsk-track span{display:block;height:100%;background:linear-gradient(90deg,#398bfa,#55d6e8)}
      .hsk-muted{color:#9db2cb;font-size:12px}
      .hsk-back{border:1px solid #365577;border-radius:11px;background:#173454;color:#dceaff;padding:10px 14px;font-weight:800;cursor:pointer;margin:8px 0 16px}
      .hsk-panel{background:#102541;border:1px solid #294666;border-radius:20px;padding:20px;margin:12px 0}
      .hsk-panel h2{margin:4px 0 8px}
      .hsk-skills{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-top:16px}
      .hsk-skill{border:1px solid #365577;border-radius:15px;background:#0b1e34;color:#edf5ff;padding:15px;text-align:left;cursor:pointer}
      .hsk-skill.done{border-color:#269b78;background:#10352f}
      .hsk-skill strong{display:block;margin:4px 0}
      .hsk-skill small{color:#adc2da;line-height:1.4}
      .hsk-pill{display:inline-block;padding:5px 9px;border-radius:20px;background:#1a3b60;color:#a9d1ff;font-size:11px;font-weight:900}
      .hsk-units{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}
      .hsk-unit{background:#0b1e34;border:1px solid #294666;border-radius:14px;padding:13px}
      .hsk-unit strong{display:block;margin-bottom:5px}
      .hsk-unit small{color:#a8bdd5}
      .hsk-exercise{max-width:680px;margin:14px auto;background:#102541;border:1px solid #365577;border-radius:20px;padding:22px}
      .hsk-question{font-size:19px;line-height:1.5;margin:15px 0}
      .hsk-options{display:grid;gap:9px}
      .hsk-option{background:#0b1e34;border:1px solid #365577;color:#edf5ff;border-radius:12px;padding:13px;text-align:left;cursor:pointer;font:inherit}
      .hsk-option:disabled{cursor:default;opacity:.8}
      .hsk-option.correct{border-color:#29b985;background:#103a31}
      .hsk-option.wrong{border-color:#ed7777;background:#3a2029}
      .hsk-feedback{min-height:28px;margin:12px 0;color:#a9d7ff}
      .hsk-input{box-sizing:border-box;width:100%;padding:14px;border:1px solid #365577;border-radius:12px;background:#091b30;color:white;font:inherit;font-size:18px}
      .hsk-action{border:0;border-radius:12px;background:#398bfa;color:white;padding:13px 18px;font-weight:900;cursor:pointer;margin-top:12px}
      .hsk-action:disabled{opacity:.45;cursor:not-allowed}
      .hsk-note{font-size:12px;color:#9db2cb;line-height:1.5}
      .hsk-progress-line{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}
      @media(max-width:520px){.hsk-intro,.hsk-panel,.hsk-exercise{padding:16px}.hsk-level-grid{grid-template-columns:1fr}}
    `;
    document.head.appendChild(style);
  }

  function renderHskDashboard(){
    ensureProgress();injectStyles();
    const grid=$("themes-grid");
    if(!grid) return;
    grid.innerHTML="";
    grid.style.display="block";grid.style.maxWidth="900px";grid.style.margin="0 auto";
    const wrap=document.createElement("div");wrap.className="hsk-wrap";
    const intro=document.createElement("section");intro.className="hsk-intro";
    intro.innerHTML='<span class="hsk-pill">PARCOURS DE CHINOIS · HSK</span><h1>Ton parcours HSK 1 à 6 · 7–9 🐼</h1><p>Progresse par niveau et valide séparément les six domaines : écouter, parler, lire, écrire, vocabulaire et grammaire. Chaque niveau se termine par un examen blanc.</p><p class="hsk-note">Les unités HSK 1 sont reliées aux leçons déjà présentes dans ZENORA. Les niveaux sont organisés progressivement. Le HSK 3.0 adopte trois étapes et neuf niveaux ; l’épreuve avancée regroupe les niveaux 7 à 9.</p>';
    wrap.appendChild(intro);
    const heading=document.createElement("div");heading.className="section-heading compact";heading.innerHTML='<div><span class="eyebrow">LES SIX NIVEAUX</span><h2>Choisis ton objectif</h2></div>';
    wrap.appendChild(heading);
    const cards=document.createElement("div");cards.className="hsk-level-grid";
    HSK_LEVELS.forEach(level=>{
      const unlocked=levelUnlocked(level.level);
      const p=data.hskProgress[String(level.level)];
      const done=HSK_SKILLS.filter(s=>p.skills[s.id]).length+(p.examPassed?1:0);
      const total=7;
      const card=document.createElement("button");card.className="hsk-level-card";card.disabled=!unlocked;
      const levelLabel=level.level===7?"HSK 7–9":"HSK "+level.level;
      card.innerHTML='<div class="hsk-level-top"><span class="hsk-level-number">'+levelLabel+'</span><span class="hsk-pill">'+(levelPassed(level.level)?"VALIDÉ":unlocked?"DISPONIBLE":"🔒 VERROUILLÉ")+'</span></div><h3>'+escapeHTML(level.title)+' · '+escapeHTML(level.tag)+'</h3><p>'+escapeHTML(level.goal)+'</p><div class="hsk-track"><span style="width:'+(done/total*100)+'%"></span></div><div class="hsk-progress-line"><small class="hsk-muted">'+done+'/'+total+' validations</small><small class="hsk-muted">'+(unlocked?"Ouvrir le niveau →":"Valide le niveau précédent")+'</small></div>';
      card.addEventListener("click",()=>openHskLevel(level.level));
      cards.appendChild(card);
    });
    wrap.appendChild(cards);
    grid.appendChild(wrap);
  }

  function openHskLevel(levelNumber){
    ensureProgress();injectStyles();
    const level=HSK_LEVELS.find(l=>l.level===levelNumber);
    if(!level||!levelUnlocked(levelNumber)){showToast("🔒 Valide d'abord toutes les compétences et l'examen blanc du niveau précédent.");return;}
    const target=$("theme-detail");target.innerHTML="";
    const p=data.hskProgress[String(levelNumber)];
    const wrap=document.createElement("div");wrap.className="hsk-wrap";
    const back=document.createElement("button");back.className="hsk-back";back.textContent="← Retour aux niveaux";back.addEventListener("click",()=>{showScreen("home-screen");renderHskDashboard();});wrap.appendChild(back);
    const hero=document.createElement("section");hero.className="hsk-intro";
    hero.innerHTML='<span class="hsk-pill">PARCOURS '+(level.level===7?"HSK 7–9":"HSK "+level.level)+'</span><h1>HSK '+level.level+' · '+escapeHTML(level.title)+'</h1><p>'+escapeHTML(level.goal)+'</p><p><strong>Thèmes :</strong> '+level.topics.map(escapeHTML).join(" · ")+'</p>';
    wrap.appendChild(hero);
    const skillsPanel=document.createElement("section");skillsPanel.className="hsk-panel";
    skillsPanel.innerHTML='<div class="hsk-progress-line"><div><span class="eyebrow">VALIDATION DES COMPÉTENCES</span><h2>Six compétences à maîtriser</h2></div><span class="hsk-pill">'+HSK_SKILLS.filter(s=>p.skills[s.id]).length+'/6 validées</span></div>';
    const skillGrid=document.createElement("div");skillGrid.className="hsk-skills";
    HSK_SKILLS.forEach(skill=>{
      const done=!!p.skills[skill.id];const b=document.createElement("button");b.className="hsk-skill"+(done?" done":"");
      b.innerHTML='<span>'+skill.icon+'</span><strong>'+skill.name+' '+(done?"✓":"")+'</strong><small>'+skill.desc+'</small><br><span class="hsk-muted">'+(done?"Compétence validée":"Faire les exercices →")+'</span>';
      b.addEventListener("click",()=>startHskSkill(levelNumber,skill.id));skillGrid.appendChild(b);
    });
    skillsPanel.appendChild(skillGrid);wrap.appendChild(skillsPanel);
    const unitPanel=document.createElement("section");unitPanel.className="hsk-panel";
    unitPanel.innerHTML='<span class="eyebrow">ORGANISATION DU PROGRAMME</span><h2>Thèmes et unités</h2><p class="hsk-note">Chaque unité regroupe des leçons, des exercices et une révision. Les thèmes HSK 1 utilisent le vocabulaire déjà intégré dans l’application.</p>';
    const units=document.createElement("div");units.className="hsk-units";
    level.units.forEach((unit,i)=>{
      const item=document.createElement("div");item.className="hsk-unit";
      const topic=level.topics[i]||"Révision générale";
      item.innerHTML='<strong>Unité '+(i+1)+' · '+escapeHTML(unit)+'</strong><small>'+escapeHTML(topic)+'</small><br><small>'+(levelNumber===1?"Leçons et exercices HSK 1":"Programme structuré · contenus à compléter")+'</small>';
      units.appendChild(item);
    });
    unitPanel.appendChild(units);
    const grammar=document.createElement("p");grammar.className="hsk-note";grammar.innerHTML="<strong>Grammaire ciblée :</strong> "+level.grammar.map(escapeHTML).join(" · ");
    unitPanel.appendChild(grammar);wrap.appendChild(unitPanel);
    const exam=document.createElement("section");exam.className="hsk-panel";
    exam.innerHTML='<div class="hsk-progress-line"><div><span class="eyebrow">ÉPREUVE DE FIN DE NIVEAU</span><h2>Examen blanc '+(level.level===7?"HSK 7–9":"HSK "+level.level)+'</h2><p class="hsk-note">L’examen vérifie les acquis des six domaines. Il faut obtenir au moins 80 %.</p></div><span class="hsk-pill">'+(p.examPassed?"VALIDÉ · "+p.examBest+"%":"À PASSER")+'</span></div>';
    const examButton=document.createElement("button");examButton.className="hsk-action";examButton.textContent=p.examPassed?"Repasser l'examen blanc":"Commencer l'examen blanc";examButton.addEventListener("click",()=>startHskExam(levelNumber));exam.appendChild(examButton);wrap.appendChild(exam);
    target.appendChild(wrap);showScreen("theme-screen");
  }

  function makeQuestions(skill){
    const words=getHskWords();
    if(skill==="vocabulary") return words.slice(0,Math.min(words.length,12)).map(w=>({q:"Quel mot chinois correspond à « "+w.fr+" » ?",a:[w.hanzi,...words.filter(x=>x.hanzi!==w.hanzi).slice(0,2).map(x=>x.hanzi)],ok:0,answer:w.hanzi,hanzi:w.hanzi}));
    if(skill==="listening") return words.slice(0,Math.min(words.length,8)).map(w=>({q:"Écoute le mot, puis choisis sa signification.",audio:w.hanzi,a:[w.fr,...words.filter(x=>x.fr!==w.fr).slice(0,2).map(x=>x.fr)],ok:0}));
    if(skill==="reading") return EXAMPLES.reading;
    if(skill==="grammar") return EXAMPLES.grammar;
    if(skill==="writing") return words.slice(0,Math.min(words.length,8)).map(w=>({q:"Écris en caractères chinois : "+w.fr,a:[w.hanzi],ok:0,input:true,answer:w.hanzi}));
    if(skill==="speaking") return words.slice(0,Math.min(words.length,8)).map(w=>({q:"Prononce cette expression à voix haute :",audio:w.hanzi,a:[w.hanzi],ok:0,speaking:true,answer:w.hanzi,pinyin:w.pinyin}));
    return [];
  }

  function normalizeChinese(value){return String(value||"").replace(/[\s，。！？、,.!?]/g,"").toLowerCase();}
  function startHskSkill(levelNumber,skillId){
    if(levelNumber!==1){showToast("Le contenu détaillé de ce niveau sera ajouté progressivement.");return;}
    const questions=makeQuestions(skillId);
    runHskQuestions(levelNumber,skillId,questions,false);
  }

  function runHskQuestions(levelNumber,skillId,questions,isExam){
    let index=0,score=0,finished=false;
    const target=$("theme-detail");target.innerHTML="";
    const skill=HSK_SKILLS.find(s=>s.id===skillId);
    questions=questions.map(q=>{
      if(!q.a || q.a.length<2 || q.input || q.speaking) return q;
      const correct=q.a[q.ok];
      const choices=q.a.slice().sort(()=>Math.random()-.5);
      return {...q,a:choices,ok:choices.indexOf(correct)};
    });
    const wrap=document.createElement("div");wrap.className="hsk-wrap";
    const back=document.createElement("button");back.className="hsk-back";back.textContent="← Retour au niveau";back.addEventListener("click",()=>openHskLevel(levelNumber));wrap.appendChild(back);
    const box=document.createElement("section");box.className="hsk-exercise";wrap.appendChild(box);target.appendChild(wrap);showScreen("theme-screen");
    function render(){
      const q=questions[index];box.innerHTML="";
      const top=document.createElement("div");top.className="hsk-progress-line";top.innerHTML='<span class="hsk-pill">'+(isExam?"EXAMEN BLANC":skill.icon+" "+skill.name.toUpperCase())+'</span><span class="hsk-muted">'+(index+1)+'/'+questions.length+'</span>';box.appendChild(top);
      const track=document.createElement("div");track.className="hsk-track";track.innerHTML='<span style="width:'+((index+1)/questions.length*100)+'%"></span>';box.appendChild(track);
      const prompt=document.createElement("div");prompt.className="hsk-question";prompt.textContent=q.q;box.appendChild(prompt);
      if(q.audio){const audio=document.createElement("button");audio.className="hsk-action";audio.textContent="🔊 Écouter";audio.addEventListener("click",()=>speak(q.audio));box.appendChild(audio);}
      if(q.pinyin){const hint=document.createElement("p");hint.className="hsk-note";hint.textContent="Pinyin : "+q.pinyin;box.appendChild(hint);}
      const feedback=document.createElement("div");feedback.className="hsk-feedback";feedback.setAttribute("aria-live","polite");box.appendChild(feedback);
      if(q.input){
        const input=document.createElement("input");input.className="hsk-input";input.placeholder="Écris les caractères chinois";input.autocomplete="off";box.appendChild(input);
        const submit=document.createElement("button");submit.className="hsk-action";submit.textContent="Vérifier";box.appendChild(submit);
        submit.addEventListener("click",()=>{if(finished)return;const ok=normalizeChinese(input.value)===normalizeChinese(q.answer);if(ok)score++;feedback.textContent=ok?"✓ Bonne réponse !":"La bonne réponse était : "+q.answer;feedback.style.color=ok?"#8ee6b0":"#ffaaaa";submit.disabled=true;input.disabled=true;next.disabled=false;});
      }else if(q.speaking){
        const speakButton=document.createElement("button");speakButton.className="hsk-action";speakButton.textContent="🔊 Écouter le modèle";speakButton.addEventListener("click",()=>speak(q.audio));box.appendChild(speakButton);
        const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
        if(Recognition){
          const record=document.createElement("button");record.className="hsk-action";record.textContent="🎙️ Tester ma prononciation";box.appendChild(record);
          record.addEventListener("click",()=>{
            const recognition=new Recognition();recognition.lang="zh-CN";recognition.interimResults=false;recognition.maxAlternatives=3;
            record.disabled=true;feedback.textContent="Écoute en cours… prononce l’expression.";
            recognition.onresult=(event)=>{
              const heard=event.results[0][0].transcript;
              const ok=normalizeChinese(heard)===normalizeChinese(q.answer);
              if(ok)score++;
              feedback.textContent=(ok?"✓ Prononciation reconnue : ":"À retravailler. Le navigateur a entendu : ")+heard;
              feedback.style.color=ok?"#8ee6b0":"#ffaaaa";next.disabled=false;
            };
            recognition.onerror=()=>{feedback.textContent="Reconnaissance vocale indisponible. Réécoute le modèle et réessaie plus tard.";record.disabled=false;};
            recognition.onend=()=>{record.disabled=false;};
            try{recognition.start();}catch(e){record.disabled=false;feedback.textContent="Impossible de démarrer le micro dans ce navigateur.";}
          });
          const info=document.createElement("p");info.className="hsk-note";info.textContent="La reconnaissance dépend du navigateur et du microphone. Aucun enregistrement audio n'est conservé par l'application.";box.appendChild(info);
        }else{
          const check=document.createElement("label");check.style.display="block";check.style.marginTop="14px";check.innerHTML='<input type="checkbox"> J’ai répété à voix haute et comparé ma prononciation au modèle';box.appendChild(check);
          const submit=document.createElement("button");submit.className="hsk-action";submit.textContent="Valider ma pratique";box.appendChild(submit);
          submit.addEventListener("click",()=>{if(!check.querySelector("input").checked){feedback.textContent="Écoute le modèle puis répète-le avant de valider.";return;}score++;feedback.textContent="Auto-évaluation enregistrée. Continue à t’entraîner régulièrement.";feedback.style.color="#8ee6b0";submit.disabled=true;next.disabled=false;});
        }
      }else{
        const opts=document.createElement("div");opts.className="hsk-options";box.appendChild(opts);
        q.a.forEach((answer,i)=>{const b=document.createElement("button");b.className="hsk-option";b.textContent=answer;b.addEventListener("click",()=>{if(finished||next.disabled===false)return;const ok=i===q.ok;if(ok)score++;if(q.reviewWord){const state=data.hskReview[q.reviewWord]||{interval:0,mistakes:0};if(ok){state.interval=Math.min(30,Math.max(1,(state.interval||0)*2));state.dueAt=Date.now()+state.interval*86400000;}else{state.interval=0;state.mistakes=(state.mistakes||0)+1;state.dueAt=Date.now()+3600000;}data.hskReview[q.reviewWord]=state;saveData();}b.classList.add(ok?"correct":"wrong");if(!ok)opts.children[q.ok]?.classList.add("correct");Array.from(opts.children).forEach(x=>x.disabled=true);feedback.textContent=ok?"✓ Exact !":(q.why||"La bonne réponse : "+q.a[q.ok]);feedback.style.color=ok?"#8ee6b0":"#ffaaaa";next.disabled=false;});opts.appendChild(b);});
      }
      box.appendChild(next);
    }
    const next=document.createElement("button");next.className="hsk-action";next.textContent="Question suivante →";next.disabled=true;
    next.addEventListener("click",()=>{if(index<questions.length-1){index++;next.disabled=true;render();}else complete();});
    function complete(){
      if(finished)return;finished=true;
      const percent=Math.round(score/questions.length*100);
      if(isExam){
        const p=data.hskProgress[String(levelNumber)];p.examBest=Math.max(p.examBest||0,percent);p.examPassed=percent>=80;
        saveData();
        box.innerHTML='<span class="hsk-pill">RÉSULTAT DE L’EXAMEN BLANC</span><h2>'+percent+' %</h2><p>'+(p.examPassed?"Niveau validé ! Tu peux passer au niveau suivant.":"Il faut atteindre 80 %. Revois tes erreurs et réessaie.")+'</p><p class="hsk-note">'+score+' bonnes réponses sur '+questions.length+'.</p><button class="hsk-action" id="hsk-return">Retour au niveau</button>';
        box.querySelector("#hsk-return").addEventListener("click",()=>openHskLevel(levelNumber));
      }else{
        const passed=percent>=80;
        if(passed){data.hskProgress[String(levelNumber)].skills[skillId]=true;saveData();}
        box.innerHTML='<span class="hsk-pill">'+skill.name.toUpperCase()+'</span><h2>'+percent+' %</h2><p>'+(passed?"Compétence validée !":"Pas encore validée : vise au moins 80 %, révise puis recommence.")+'</p><p class="hsk-note">'+score+' bonnes réponses sur '+questions.length+'.</p><button class="hsk-action" id="hsk-return">Retour aux compétences</button>';
        box.querySelector("#hsk-return").addEventListener("click",()=>openHskLevel(levelNumber));
      }
    }
    render();
  }

  function startHskReview(levelNumber){
    if(levelNumber!==1){showToast("Les révisions détaillées de ce niveau seront ajoutées avec ses leçons.");return;}
    ensureProgress();
    const all=getHskWords();
    const now=Date.now();
    const due=all.filter(w=>!data.hskReview[w.hanzi] || (data.hskReview[w.hanzi].dueAt||0)<=now);
    const selected=(due.length?due:all).slice(0,8);
    const questions=selected.map(w=>({q:"Révision : quel mot chinois signifie « "+w.fr+" » ?",a:[w.hanzi,...all.filter(x=>x.hanzi!==w.hanzi).slice(0,2).map(x=>x.hanzi)],ok:0,reviewWord:w.hanzi}));
    runHskQuestions(levelNumber,"review",questions,false);
  }

  function startHskExam(levelNumber){
    if(levelNumber!==1){showToast("L'examen blanc détaillé de ce niveau sera ajouté avec ses leçons.");return;}
    const mixed=[
      {skill:"listening",q:"Écoute le mot et choisis sa signification.",audio:"谢谢",a:["Merci","Au revoir","Maman"],ok:0},
      {skill:"speaking",q:"Répète cette expression à voix haute.",audio:"你好",a:["你好"],ok:0,speaking:true,answer:"你好"},
      {skill:"reading",q:"Que signifie « 我是学生。 » ?",a:["Je suis élève.","Je suis professeur.","Au revoir."],ok:0},
      {skill:"writing",q:"Écris en chinois : Merci",a:["谢谢"],ok:0,input:true,answer:"谢谢"},
      {skill:"vocabulary",q:"Quel mot signifie « Au revoir » ?",a:["再见","晚安","谢谢"],ok:0},
      {skill:"grammar",q:"Quelle phrase pose une question avec 吗 ?",a:["你好吗？","我是学生。","再见。"],ok:0}
    ];
    runHskQuestions(levelNumber,"exam",mixed,true);
  }

  // On conserve les leçons, les comptes et les données existantes ; seul l'écran du parcours est remplacé.
  window.renderThemes=renderHskDashboard;
  window.openHskLevel=openHskLevel;
  window.startHskExam=startHskExam;
  window.startHskReview=startHskReview;
  ensureProgress();
  injectStyles();
  // startApp() a déjà pu afficher l'ancien parcours avant le chargement de ce module.
  renderHskDashboard();
})();
