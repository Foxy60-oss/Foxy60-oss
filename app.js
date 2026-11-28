
const words = [
  { chinese: "你好", pinyin: "Nǐ hǎo", meaning: "Bonjour", explanation: "Une façon courante de saluer quelqu'un." },
  { chinese: "谢谢", pinyin: "Xièxie", meaning: "Merci", explanation: "Utilise ce mot pour remercier quelqu'un." },
  { chinese: "再见", pinyin: "Zàijiàn", meaning: "Au revoir", explanation: "Une expression pour dire au revoir." },
  { chinese: "是", pinyin: "Shì", meaning: "Oui / être", explanation: "Ce mot sert notamment à confirmer une affirmation." },
  { chinese: "不是", pinyin: "Bú shì", meaning: "Non / ne pas être", explanation: "Une expression pour nier ou corriger." }
];

const questions = [
  { word: "你好", pinyin: "Nǐ hǎo", answer: "Bonjour", choices: ["Bonjour", "Merci", "Au revoir"] },
  { word: "谢谢", pinyin: "Xièxie", answer: "Merci", choices: ["Oui", "Merci", "Non"] },
  { word: "再见", pinyin: "Zàijiàn", answer: "Au revoir", choices: ["Bonjour", "Au revoir", "Merci"] },
  { word: "是", pinyin: "Shì", answer: "Oui / être", choices: ["Non", "Merci", "Oui / être"] },
  { word: "不是", pinyin: "Bú shì", answer: "Non / ne pas être", choices: ["Bonjour", "Non / ne pas être", "Au revoir"] }
];

const defaultData = {
  xp: 0,
  gems: 0,
  streak: 0,
  lessons: 0,
  learned: [],
  dailyXP: 0,
  lastDay: ""
};

let data = loadData();
let wordIndex = 0;
let questionIndex = 0;
let correctAnswers = 0;
let answered = false;
let lessonFinished = false;

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem("mandarinGoData"));
    return { ...defaultData, ...(saved || {}) };
  } catch {
    return { ...defaultData };
  }
}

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

function addXP(amount) {
  checkDay();
  data.xp += amount;
  data.dailyXP += amount;
  saveData();
  updateUI();
}

function updateUI() {
  document.getElementById("xp").textContent = data.xp;
  document.getElementById("gems").textContent = data.gems;
  document.getElementById("streak").textContent = data.streak;

  const percent = Math.min(100, data.lessons * 20);
  document.getElementById("progress-fill").style.width = percent + "%";
  document.getElementById("progress-label").textContent = percent + "% terminé";

  document.getElementById("daily-fill").style.width =
    Math.min(100, data.dailyXP / 20 * 100) + "%";

  document.getElementById("daily-count").textContent =
    Math.min(20, data.dailyXP) + "/20";

  document.getElementById("profile-xp").textContent = data.xp;
  document.getElementById("profile-streak").textContent = data.streak;
  document.getElementById("profile-lessons").textContent = data.lessons;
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
  showScreen("home-screen");
  updateUI();
}

function showVocabulary() {
  renderVocabulary();
  showScreen("vocabulary-screen");
}

function showProfile() {
  updateUI();
  showScreen("profile-screen");
}

function startLesson() {
  wordIndex = 0;
  questionIndex = 0;
  correctAnswers = 0;
  lessonFinished = false;
  showWord();
  showScreen("lesson-screen");
}

function showWord() {
  const word = words[wordIndex];

  document.getElementById("word-title").textContent = word.chinese;
  document.getElementById("chinese-word").textContent = word.chinese;
  document.getElementById("word-translation").textContent = word.meaning;
  document.getElementById("word-pinyin").textContent = word.pinyin;
  document.getElementById("word-explanation").textContent = word.explanation;
  document.getElementById("lesson-counter").textContent =
    (wordIndex + 1) + "/" + words.length;

  document.getElementById("lesson-progress-fill").style.width =
    ((wordIndex + 1) / words.length * 100) + "%";
}

function nextWord() {
  const current = words[wordIndex];

  if (!data.learned.includes(current.chinese)) {
    data.learned.push(current.chinese);
    saveData();
  }

  wordIndex++;

  if (wordIndex < words.length) {
    showWord();
  } else {
    startQuiz();
  }
}

function speakCurrentWord() {
  const word = words[wordIndex];
  speak(word.chinese);
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    alert("La lecture audio n'est pas disponible sur ce navigateur.");
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "zh-CN";
  utterance.rate = 0.8;
  window.speechSynthesis.speak(utterance);
}

function startQuiz() {
  questionIndex = 0;
  correctAnswers = 0;
  showQuestion();
  showScreen("quiz-screen");
}

function showQuestion() {
  answered = false;
  const question = questions[questionIndex];

  document.getElementById("quiz-word").textContent = question.word;
  document.getElementById("quiz-pinyin").textContent = question.pinyin;
  document.getElementById("quiz-counter").textContent =
    (questionIndex + 1) + "/" + questions.length;

  document.getElementById("quiz-progress-fill").style.width =
    ((questionIndex + 1) / questions.length * 100) + "%";

  document.getElementById("quiz-feedback").textContent = "";
  document.getElementById("quiz-next").disabled = true;

  const options = document.getElementById("quiz-options");
  options.innerHTML = "";

  question.choices.forEach(choice => {
    const button = document.createElement("button");
    button.className = "quiz-option";
    button.textContent = choice;
    button.addEventListener("click", () => selectAnswer(button, choice));
    options.appendChild(button);
  });
}

function selectAnswer(button, choice) {
  if (answered) return;
  answered = true;

  const question = questions[questionIndex];
  const buttons = document.querySelectorAll(".quiz-option");

  buttons.forEach(option => {
    option.disabled = true;
    if (option.textContent === question.answer) {
      option.classList.add("correct");
    }
  });

  const feedback = document.getElementById("quiz-feedback");

  if (choice === question.answer) {
    correctAnswers++;
    feedback.textContent = "🎉 Excellente réponse !";
    feedback.style.color = "#46a900";
  } else {
    button.classList.add("wrong");
    feedback.textContent = "Pas tout à fait ! La réponse était : " + question.answer;
    feedback.style.color = "#e45b5b";
  }

  document.getElementById("quiz-next").disabled = false;
}

function nextQuestion() {
  questionIndex++;

  if (questionIndex < questions.length) {
    showQuestion();
  } else {
    finishLesson();
  }
}

function finishLesson() {
  if (!lessonFinished) {
    lessonFinished = true;
    const earned = 10 + correctAnswers * 2;
    addXP(earned);
    data.gems += correctAnswers;
    data.lessons++;
    saveData();

    document.getElementById("result-xp").textContent = "+" + earned;
    document.getElementById("result-correct").textContent =
      correctAnswers + "/" + questions.length;
  }

  updateUI();
  showScreen("result-screen");
}

function renderVocabulary() {
  const list = document.getElementById("vocabulary-list");
  list.innerHTML = "";

  const learnedWords = words.filter(word =>
    data.learned.includes(word.chinese)
  );

  if (learnedWords.length === 0) {
    list.innerHTML = "<p class='subtitle'>Tes premiers mots apparaîtront ici après ta première leçon !</p>";
    return;
  }

  learnedWords.forEach(word => {
    const item = document.createElement("div");
    item.className = "vocab-item";

    const info = document.createElement("div");
    const character = document.createElement("strong");
    character.textContent = word.chinese;
    const meaning = document.createElement("p");
    meaning.textContent = word.pinyin + " · " + word.meaning;

    info.append(character, meaning);

    const audio = document.createElement("button");
    audio.textContent = "🔊";
    audio.setAttribute("aria-label", "Écouter " + word.chinese);
    audio.addEventListener("click", () => speak(word.chinese));

    item.append(info, audio);
    list.appendChild(item);
  });
}

function resetProgress() {
  if (confirm("Veux-tu vraiment recommencer depuis le début ?")) {
    data = { ...defaultData };
    saveData();
    updateUI();
    showHome();
  }
}

checkDay();
updateUI();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(error => {
      console.error("Service Worker :", error);
    });
  });
}
