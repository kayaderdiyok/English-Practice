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

let shuffledWords = shuffleWords(words);
let currentIndex = 0;
let reviewingMarkedWords = false;

function showWord() {
  wordElement.textContent = shuffledWords[currentIndex].english;
  meaningElement.textContent = shuffledWords[currentIndex].meaning;
  meaningElement.hidden = true;
  revealButton.textContent = "Show meaning";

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

speakButton.addEventListener("click", () => {
  if (!("webkitSpeechRecognition" in window)) {
    window.alert("Speech recognition is not available in this browser.");
    return;
  }

  const recognition = new webkitSpeechRecognition();
  recognition.lang = "en-US";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.start();

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    speechResultElement.textContent = transcript;
  };

  recognition.onerror = (event) => {
    console.error("Speech recognition error:", event.error);
  };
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
