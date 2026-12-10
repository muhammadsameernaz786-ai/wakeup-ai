// ---------------------------------------------------------------------------
// 1. THE WAKE-UP LINES (add your own here!)
// ---------------------------------------------------------------------------
const LINES = {
  hype: [
    "Heyyyyy WAKE UP MAN! The whole world is waiting for you!",
    "Yoooo brooo, it's time to wake up! You are the CHAMPION!",
    "Get up get up get up! Legends don't snooze!",
    "Rise and grind! Today is YOUR day, let's goooo!",
  ],
  sweet: [
    "Katootie patootie, it's time to wake up!",
    "Good morning sunshine, the sky missed you!",
    "Wakey wakey, little cupcake. Breakfast is waiting!",
    "Rise and shine, sleepy bean. You've got this!",
  ],
  drill: [
    "ON YOUR FEET, SOLDIER! NOW!",
    "This is not a drill! Actually it is. GET UP!",
    "I said WAKE UP! Snoozing is not an option!",
    "Out of bed in ten seconds! Ten! Nine! Eight!",
  ],
};

// ---------------------------------------------------------------------------
// 2. GRAB THE ELEMENTS FROM THE PAGE (using their id="..." name tags)
// ---------------------------------------------------------------------------
const timeInput = document.getElementById("alarm-time");
const moodSelect = document.getElementById("mood");
const setAlarmBtn = document.getElementById("set-alarm-btn");
const testBtn = document.getElementById("test-btn");
const statusText = document.getElementById("status");
const setupScreen = document.getElementById("setup-screen");
const ringingScreen = document.getElementById("ringing-screen");
const currentLine = document.getElementById("current-line");
const mathQuestion = document.getElementById("math-question");
const mathAnswer = document.getElementById("math-answer");
const stopBtn = document.getElementById("stop-btn");
const wrongText = document.getElementById("wrong");

// ---------------------------------------------------------------------------
// 3. STATE: things the app needs to remember
// ---------------------------------------------------------------------------
let alarmTime = null;      // e.g. "07:00"
let checkTimer = null;     // checks the clock every second
let ringTimer = null;      // repeats the voice while ringing
let correctAnswer = null;  // answer to the math question
let audioContext = null;   // used to make the beep sound
let wakeLock = null;       // keeps the screen awake (where supported)

// ---------------------------------------------------------------------------
// 4. MAKING NOISE
// ---------------------------------------------------------------------------

// Speak a line out loud using the voice built into your phone/browser
function speak(text) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.05;
  utterance.pitch = moodSelect.value === "sweet" ? 1.4 : 1.0;
  utterance.volume = 1;
  speechSynthesis.speak(utterance);
}

// Play a short loud beep made by code (no audio file needed)
function beep() {
  if (!audioContext) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "square";
  oscillator.frequency.value = 880;
  gain.gain.value = 0.3;
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.4);
}

// Pick a random item from a list
function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Phones block sound until you tap something, so we "unlock" it on tap
function unlockAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  audioContext.resume();
  speechSynthesis.speak(new SpeechSynthesisUtterance(""));
}

// Ask the browser to keep the screen on
async function keepScreenOn() {
  try {
    if ("wakeLock" in navigator) {
      wakeLock = await navigator.wakeLock.request("screen");
    }
  } catch (err) {
    console.log("Wake lock not available:", err);
  }
}

// ---------------------------------------------------------------------------
// 5. THE ALARM
// ---------------------------------------------------------------------------

function startRinging() {
  clearInterval(checkTimer);

  // Make a math question like 7 + 15
  const a = Math.floor(Math.random() * 20) + 1;
  const b = Math.floor(Math.random() * 20) + 1;
  correctAnswer = a + b;
  mathQuestion.textContent = `${a} + ${b} = ?`;
  mathAnswer.value = "";
  wrongText.classList.add("hidden");

  // Switch screens
  setupScreen.classList.add("hidden");
  ringingScreen.classList.remove("hidden");

  // Ring now, then every 6 seconds until stopped
  ringOnce();
  ringTimer = setInterval(ringOnce, 6000);
}

function ringOnce() {
  const line = randomFrom(LINES[moodSelect.value]);
  currentLine.textContent = line;
  beep();
  setTimeout(() => speak(line), 500);
}

function stopRinging() {
  clearInterval(ringTimer);
  speechSynthesis.cancel();
  alarmTime = null;

  ringingScreen.classList.add("hidden");
  setupScreen.classList.remove("hidden");
  statusText.textContent = "Good morning, champion! ☀️";

  if (wakeLock) {
    wakeLock.release();
    wakeLock = null;
  }
}

// Runs every second once an alarm is set
function checkTime() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  if (`${hh}:${mm}` === alarmTime) {
    startRinging();
  }
}

// ---------------------------------------------------------------------------
// 6. BUTTONS: connect clicks to functions
// ---------------------------------------------------------------------------

setAlarmBtn.addEventListener("click", () => {
  unlockAudio();
  keepScreenOn();
  alarmTime = timeInput.value;
  clearInterval(checkTimer);
  checkTimer = setInterval(checkTime, 1000);
  statusText.textContent = `Alarm set for ${alarmTime}. Keep this page open! 📱`;
});

testBtn.addEventListener("click", () => {
  unlockAudio();
  startRinging();
});

stopBtn.addEventListener("click", () => {
  if (Number(mathAnswer.value) === correctAnswer) {
    stopRinging();
  } else {
    wrongText.classList.remove("hidden");
  }
});