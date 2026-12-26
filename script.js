const words = [
  { english: "apple", meaning: "Apfel" },
  { english: "journey", meaning: "Reise" },
  { english: "quiet", meaning: "ruhig" },
  { english: "choose", meaning: "wählen" },
  { english: "curious", meaning: "neugierig" },
  { english: "cute", meaning: "sympathisch" },
];

const wordElement = document.querySelector("#word");
const meaningElement = document.querySelector("#meaning");
const listenButton = document.querySelector("#listen");
const revealButton = document.querySelector("#reveal");
const markButton = document.querySelector("#mark");
const reviewButton = document.querySelector("#review");
const nextButton = document.querySelector("#next");
const reviewStorageKey = "little-english-practice-review-words";
const speakButton = document.querySelector("#speak");
const speechResultElement = document.querySelector("#speech-result");

const savedReviewWords = JSON.parse(
  window.localStorage.getItem(reviewStorageKey) || "[]",
);
const reviewWords = new Set(
  Array.isArray(savedReviewWords)
    ? savedReviewWords.filter((word) =>
        words.some((entry) => entry.english === word),
      )
    : [],
);

function shuffleWords(wordList) {
  const shuffled = [...wordList];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

function clearSpeechFeedback(message) {
  speechResultElement.classList.remove(
    "speech-result--correct",
    "speech-result--wrong",
  );
  document.body.classList.remove("feedback-correct", "feedback-wrong");
  speechResultElement.textContent = message;
}

function showSpeechFeedback(isCorrect) {
  const state = isCorrect ? "correct" : "wrong";
  clearSpeechFeedback(isCorrect ? "Correct!" : "Wrong, try again.");
  speechResultElement.classList.add(`speech-result--${state}`);
  document.body.classList.add(`feedback-${state}`);
}

let shuffledWords = shuffleWords(words);
let currentIndex = 0;
let reviewingMarkedWords = false;

function showWord() {
  wordElement.textContent = shuffledWords[currentIndex].english;
  meaningElement.textContent = shuffledWords[currentIndex].meaning;
  meaningElement.hidden = true;
  revealButton.textContent = "Show meaning";
  clearSpeechFeedback('Press "Try saying it" and say the displayed word.');

  const isMarked = reviewWords.has(shuffledWords[currentIndex].english);
  markButton.textContent = isMarked
    ? "Remove review mark"
    : "Mark to practise again";
  markButton.setAttribute("aria-pressed", String(isMarked));
  reviewButton.textContent = reviewingMarkedWords
    ? "Back to all words"
    : `Review marked words (${reviewWords.size})`;
  reviewButton.disabled = !reviewingMarkedWords && reviewWords.size === 0;
}

function startNewDeck(wordList, previousWord) {
  shuffledWords = shuffleWords(wordList);

  if (shuffledWords.length > 1 && shuffledWords[0] === previousWord) {
    [shuffledWords[0], shuffledWords[1]] = [
      shuffledWords[1],
      shuffledWords[0],
    ];
  }

  currentIndex = 0;
}

listenButton.addEventListener("click", () => {
  if (!("speechSynthesis" in window)) {
    window.alert("Text-to-speech is not available in this browser.");
    return;
  }

  const spokenWord = new SpeechSynthesisUtterance(
    shuffledWords[currentIndex].english,
  );
  spokenWord.lang = "en-US";
  window.speechSynthesis.speak(spokenWord);
});

revealButton.addEventListener("click", () => {
  meaningElement.hidden = !meaningElement.hidden;
  revealButton.textContent = meaningElement.hidden
    ? "Show meaning"
    : "Hide meaning";
});

markButton.addEventListener("click", () => {
  const currentWord = shuffledWords[currentIndex].english;

  if (reviewWords.has(currentWord)) {
    reviewWords.delete(currentWord);
  } else {
    reviewWords.add(currentWord);
  }

  window.localStorage.setItem(
    reviewStorageKey,
    JSON.stringify([...reviewWords]),
  );
  showWord();
});

reviewButton.addEventListener("click", () => {
  if (reviewingMarkedWords) {
    reviewingMarkedWords = false;
    startNewDeck(words, shuffledWords[currentIndex]);
  } else {
    const wordsToReview = words.filter((word) =>
      reviewWords.has(word.english),
    );
    reviewingMarkedWords = true;
    startNewDeck(wordsToReview, shuffledWords[currentIndex]);
  }

  showWord();
});

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

speakButton.addEventListener("click", () => {
  if (!SpeechRecognition) {
    clearSpeechFeedback(
      "Speech recognition is not available in this browser.",
    );
    return;
  }

  const recognition = new SpeechRecognition();
  const target = shuffledWords[currentIndex].english;

  recognition.lang = "en-US";
  recognition.continuous = false;
  recognition.interimResults = false;
  clearSpeechFeedback("Listening... say the displayed word.");
  speakButton.disabled = true;

  recognition.addEventListener("result", (event) => {
    const transcript = event.results[0][0].transcript.trim();
    const clean = (text) =>
      text.toLowerCase().replace(/[.,!?]/g, "").trim();

    showSpeechFeedback(clean(transcript) === clean(target));
  });

  recognition.addEventListener("error", (event) => {
    clearSpeechFeedback(
      `Recognition error: ${event.error}. Check microphone permission and try again.`,
    );
    speakButton.disabled = false;
  });

  recognition.addEventListener("end", () => {
    speakButton.disabled = false;
  });

  try {
    recognition.start();
  } catch (error) {
    speakButton.disabled = false;
    clearSpeechFeedback(
      "Could not start speech recognition. Check microphone permission and try again.",
    );
    console.error("Could not start speech recognition:", error);
  }
});

nextButton.addEventListener("click", () => {
  const previousWord = shuffledWords[currentIndex];
  currentIndex += 1;

  if (currentIndex === shuffledWords.length) {
    reviewingMarkedWords = false;
    startNewDeck(words, previousWord);
  } else {
    showWord();
  }
});

showWord();
