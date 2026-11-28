
const themes = [
  {
    id: "salutations",
    title: "Salutations",
    emoji: "👋",
    description: "Apprends à saluer et à remercier.",
    words: [
      ["你好", "Nǐ hǎo", "Bonjour", "Une façon courante de saluer quelqu'un."],
      ["谢谢", "Xièxie", "Merci", "Pour remercier une personne."],
      ["再见", "Zàijiàn", "Au revoir", "Pour dire au revoir."],
      ["早上好", "Zǎoshang hǎo", "Bonjour (le matin)", "Une salutation utilisée le matin."],
      ["晚安", "Wǎn'ān", "Bonne nuit", "Pour souhaiter une bonne nuit."]
    ]
  },
  {
    id: "nombres",
    title: "Les nombres",
    emoji: "🔢",
    description: "Découvre les chiffres chinois.",
    words: [
      ["一", "Yī", "Un", "Le chiffre un."],
      ["二", "Èr", "Deux", "Le chiffre deux."],
      ["三", "Sān", "Trois", "Le chiffre trois."],
      ["四", "Sì", "Quatre", "Le chiffre quatre."],
      ["五", "Wǔ", "Cinq", "Le chiffre cinq."]
    ]
  },
  {
    id: "famille",
    title: "La famille",
    emoji: "👨‍👩‍👧",
    description: "Apprends à parler de ta famille.",
    words: [
      ["妈妈", "Māma", "Maman", "Le mot pour désigner sa maman."],
      ["爸爸", "Bàba", "Papa", "Le mot pour désigner son papa."],
      ["哥哥", "Gēge", "Grand frère", "Un frère plus âgé."],
      ["姐姐", "Jiějie", "Grande sœur", "Une sœur plus âgée."],
      ["家", "Jiā", "Maison / famille", "Peut désigner la maison ou la famille."]
    ]
  },
  {
    id: "nourriture",
    title: "La nourriture",
    emoji: "🥢",
    description: "Découvre le vocabulaire des repas.",
    words: [
      ["米饭", "Mǐfàn", "Riz cuit", "Un aliment très courant."],
      ["水", "Shuǐ", "Eau", "Pour demander de l'eau."],
      ["茶", "Chá", "Thé", "Une boisson populaire."],
      ["苹果", "Píngguǒ", "Pomme", "Le fruit : pomme."],
      ["面条", "Miàntiáo", "Nouilles", "Un plat à base de nouilles."]
    ]
  },
  {
    id: "ecole",
    title: "L'école",
    emoji: "🎒",
    description: "Apprends les mots de la classe.",
    words: [
      ["学校", "Xuéxiào", "École", "Le lieu où l'on étudie."],
      ["老师", "Lǎoshī", "Professeur", "Une personne qui enseigne."],
      ["学生", "Xuésheng", "Élève", "Une personne qui apprend."],
      ["书", "Shū", "Livre", "Un livre."],
      ["笔", "Bǐ", "Stylo", "Un instrument pour écrire."]
    ]
  },
  {
    id: "couleurs",
    title: "Les couleurs",
    emoji: "🎨",
    description: "Découvre les couleurs en chinois.",
    words: [
      ["红色", "Hóngsè", "Rouge", "La couleur rouge."],
      ["蓝色", "Lánsè", "Bleu", "La couleur bleue."],
      ["绿色", "Lǜsè", "Vert", "La couleur verte."],
      ["黄色", "Huángsè", "Jaune", "La couleur jaune."],
      ["白色", "Báisè", "Blanc", "La couleur blanche."]
    ]
  }
];

const defaultData = {
  xp: 0,
  gems: 0,
  streak: 0,
  lessons: [],
  learned: [],
  dailyXP: 0,
  lastDay: ""
};

function loadData() {
  try {
    return {
      ...defaultData,
      ...(JSON.parse(localStorage.getItem("mandarinGoData")) || {})
    };
  } catch {
    return { ...defaultData };
  }
}

let data = loadData();
let currentTheme = null;
let wordIndex = 0;
let questionIndex = 0;
let correctAnswers = 0;
let answered = false;
let earnedXP = 0;

const getWord = word => ({
  chinese: word[0],
  pinyin: word[1],
  meaning: word[2],
  explanation: word[3]
});

function saveData() {
  localStorage.setItem("mandarinGoData", JSON.stringify(data));
}

function checkDay() {
  const today = new Date().toLocaleDateString("en-CA");

  if (data.lastDay !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const previousDay = yesterday.toLocaleDateString("en-CA");

    data.streak = data.lastDay === previousDay ? data.streak + 1 : 1;
    data.dailyXP = 0;
    data.lastDay = today;
    saveData();
  }
}

function updateUI() {
  document.getElementById("xp").textContent = data.xp;
  document.getElementById("gems").textContent = data.gems;
  document.getElementById("streak").textContent = data.streak;

  document.getElementById("daily-fill").style.width =
    Math.min(100, data.dailyXP / 20 * 100) + "%";

  document.getElementById("daily-count").textContent =
    Math.min(20, data.dailyXP) + "/20";

  document.getElementById("profile-xp").textContent = data.xp;
  document.getElementById("profile-streak").textContent = data.streak;
  document.getElementById("profile-lessons").textContent = data.lessons.length;
}

function addXP(amount) {
  checkDay();
  data.xp += amount;
  data.dailyXP += amount;
  saveData();
  updateUI();
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  document.getElementById(id).classList.add("active");

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.toggle("active", item.dataset.screen === id);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showHome() {
  renderThemes();
  updateUI();
  showScreen("home-screen");
}

function renderThemes() {
  const grid = document.getElementById("themes-grid");
  grid.innerHTML = "";

  themes.forEach(theme => {
    const completed = data.lessons.includes(theme.id);
    const learnedCount = theme.words.filter(word =>
      data.learned.includes(word[0])
    ).length;

    const card = document.createElement("button");
    card.className = "theme-card";

    const emoji = document.createElement("span");
    emoji.className = "theme-emoji";
    emoji.textContent = theme.emoji;

    const title = document.createElement("h3");
    title.textContent = theme.title;

    const description = document.createElement("p");
    description.textContent = theme.description;

    const progress = document.createElement("div");
    progress.className = "theme-progress";

    const fill = document.createElement("div");
    fill.style.width = (completed ? 100 : learnedCount / theme.words.length * 100) + "%";

    progress.appendChild(fill);
    card.append(emoji, title, description, progress);
    card.addEventListener("click", () => openTheme(theme.id));
    grid.appendChild(card);
  });
}

function openTheme(id) {
  currentTheme = themes.find(theme => theme.id === id);
  if (!currentTheme) return;

  const detail = document.getElementById("theme-detail");
  detail.innerHTML = "";

  const card = document.createElement("div");
  card.className = "theme-detail-card";

  const emoji = document.createElement("div");
  emoji.className = "theme-detail-emoji";
  emoji.textContent = currentTheme.emoji;

  const title = document.createElement("h1");
  title.textContent = currentTheme.title;

  const description = document.createElement("p");
  description.textContent = currentTheme.description;

  const preview = document.createElement("div");
  preview.className = "theme-word-preview";

  currentTheme.words.forEach(word => {
    const row = document.createElement("div");
    const chinese = document.createElement("strong");
    chinese.textContent = word[0];
    const meaning = document.createElement("span");
    meaning.textContent = word[2];
    row.append(chinese, meaning);
    preview.appendChild(row);
  });

  const button = document.createElement("button");
  button.className = "primary-btn";
  button.textContent = "Commencer cette leçon →";
  button.addEventListener("click", startLesson);

  card.append(emoji, title, description, preview, button);
  detail.appendChild(card);

  showScreen("theme-screen");
}

function startLesson() {
  if (!currentTheme) return;

  wordIndex = 0;
  questionIndex = 0;
  correctAnswers = 0;
  earnedXP = 0;

  showWord();
  showScreen("lesson-screen");
}

function showWord() {
  const word = currentTheme.words[wordIndex];

  document.getElementById("lesson-theme-label").textContent =
    currentTheme.title.toUpperCase();

  document.getElementById("chinese-word").textContent = word[0];
  document.getElementById("word-translation").textContent = word[2];
  document.getElementById("word-pinyin").textContent = word[1];
  document.getElementById("word-explanation").textContent = word[3];

  document.getElementById("lesson-counter").textContent =
    (wordIndex + 1) + "/" + currentTheme.words.length;

  document.getElementById("lesson-progress-fill").style.width =
    ((wordIndex + 1) / currentTheme.words.length * 100) + "%";
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    alert("La lecture audio n'est pas disponible sur cet appareil.");
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "zh-CN";
  utterance.rate = 0.8;
  window.speechSynthesis.speak(utterance);
}

function speakCurrentWord() {
  speak(currentTheme.words[wordIndex][0]);
}

function nextWord() {
  const word = currentTheme.words[wordIndex];

  if (!data.learned.includes(word[0])) {
    data.learned.push(word[0]);
    saveData();
  }

  wordIndex++;

  if (wordIndex < currentTheme.words.length) {
    showWord();
  } else {
    startQuiz();
  }
}

function startQuiz() {
  questionIndex = 0;
  correctAnswers = 0;
  showQuestion();
  showScreen("quiz-screen");
}

function shuffle(array) {
  const copy = [...array];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

function showQuestion() {
  answered = false;

  const word = currentTheme.words[questionIndex];

  document.getElementById("quiz-word").textContent = word[0];
  document.getElementById("quiz-pinyin").textContent = word[1];

  document.getElementById("quiz-counter").textContent =
    (questionIndex + 1) + "/" + currentTheme.words.length;

  document.getElementById("quiz-progress-fill").style.width =
    ((questionIndex + 1) / currentTheme.words.length * 100) + "%";

  document.getElementById("quiz-feedback").textContent = "";
  document.getElementById("quiz-next").disabled = true;

  const otherAnswers = currentTheme.words
    .filter(item => item[2] !== word[2])
    .map(item => item[2]);

  const choices = shuffle([
    word[2],
    ...shuffle(otherAnswers).slice(0, 2)
  ]);

  const options = document.getElementById("quiz-options");
  options.innerHTML = "";

  choices.forEach(choice => {
    const button = document.createElement("button");
    button.className = "quiz-option";
    button.textContent = choice;
    button.addEventListener("click", () => selectAnswer(button, choice, word[2]));
    options.appendChild(button);
  });
}


function selectAnswer(button, choice, answer) {
  if (answered) return;
  answered = true;

  const buttons = document.querySelectorAll(".quiz-option");
  const feedback = document.getElementById("quiz-feedback");

  buttons.forEach(option => {
    option.disabled = true;

    if (option.textContent === answer) {
      option.classList.add("correct");
    }
  });

  if (choice === answer) {
    correctAnswers++;

    // Animation de bonne réponse
    button.classList.add("answer-celebration");

    feedback.textContent = "🎉 BRAVO ! Excellente réponse ! 🐼";
    feedback.style.color = "#46a900";
    feedback.classList.remove("feedback-wrong");
    feedback.classList.add("feedback-correct");

    speak("太好了");

  } else {
    // Animation de mauvaise réponse
    button.classList.add("answer-shake");

    feedback.textContent = "💪 Pas tout à fait ! La bonne réponse était : " + answer;
    feedback.style.color = "#e45b5b";
    feedback.classList.remove("feedback-correct");
    feedback.classList.add("feedback-wrong");
  }

  document.getElementById("quiz-next").disabled = false;
}


function nextQuestion() {
  questionIndex++;

  if (questionIndex < currentTheme.words.length) {
    showQuestion();
  } else {
    finishLesson();
  }
}

function finishLesson() {
  earnedXP = 10 + correctAnswers * 2;

  if (!data.lessons.includes(currentTheme.id)) {
    data.lessons.push(currentTheme.id);
  }

  data.gems += correctAnswers;
  addXP(earnedXP);
  saveData();

  document.getElementById("result-xp").textContent = "+" + earnedXP;
  document.getElementById("result-correct").textContent =
    correctAnswers + "/" + currentTheme.words.length;

  updateUI();
  showScreen("result-screen");
}

function showVocabulary() {
  const list = document.getElementById("vocabulary-list");
  list.innerHTML = "";

  const allWords = themes.flatMap(theme => theme.words);
  const learnedWords = allWords.filter(word =>
    data.learned.includes(word[0])
  );

  if (learnedWords.length === 0) {
    list.textContent = "Tes premiers mots apparaîtront ici après ta première leçon !";
  }

  learnedWords.forEach(word => {
    const item = document.createElement("div");
    item.className = "vocab-item";

    const info = document.createElement("div");
    const character = document.createElement("strong");
    character.textContent = word[0];

    const meaning = document.createElement("p");
    meaning.textContent = word[1] + " · " + word[2];

    info.append(character, meaning);

    const audio = document.createElement("button");
    audio.textContent = "🔊";
    audio.addEventListener("click", () => speak(word[0]));

    item.append(info, audio);
    list.appendChild(item);
  });

  showScreen("vocabulary-screen");
}

function showProfile() {
  updateUI();
  showScreen("profile-screen");
}

function resetProgress() {
  if (confirm("Veux-tu vraiment réinitialiser ta progression ?")) {
    data = {
      ...defaultData,
      lessons: [],
      learned: []
    };

    saveData();
    updateUI();
    showHome();
  }
}

/* ==================================
   ANIMATIONS AU DÉFILEMENT
================================== */

const scrollObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("scroll-visible");
    } else {
      entry.target.classList.remove("scroll-visible");
    }
  });
}, {
  threshold: 0.15
});

function observeScrollElements() {
  const elements = document.querySelectorAll(
    ".theme-card, .daily-card, .character-card, " +
    ".quiz-word, .vocab-item, .result-card, .theme-detail-card"
  );

  elements.forEach(element => {
    if (!element.classList.contains("scroll-reveal")) {
      element.classList.add("scroll-reveal");
      scrollObserver.observe(element);
    }
  });
}

const pageObserver = new MutationObserver(() => {
  observeScrollElements();
});

pageObserver.observe(document.body, {
  childList: true,
  subtree: true
});

observeScrollElements();

// LANCEMENT

document.getElementById("enter-btn").addEventListener("click", () => {
  document.getElementById("intro").classList.add("hide");
  document.getElementById("application").classList.remove("hidden");
  showHome();
});

checkDay();
updateUI();
renderThemes();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(error => {
      console.error("Service Worker :", error);
    });
  });
}
