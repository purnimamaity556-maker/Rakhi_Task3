/* ========= UTIL ========= */
const shuffle = (arr) => arr
  .map(v => [Math.random(), v])
  .sort((a, b) => a[0] - b[0])
  .map(v => v[1]);

/* ========= QUIZ ========= */
const ALL_QUESTIONS = [
  {
    q: "Which CSS feature lets you apply different styles for phones, tablets, and desktops?",
    a: ["Media Queries", "CSS Resets", "Flex-basis", "z-index"],
    correct: 0
  },
  {
    q: "Which method selects the first element that matches a CSS selector?",
    a: [".querySelector()", ".getElementsByClassName()", ".querySelectorAll()", ".getElementById()"],
    correct: 0
  },
  {
    q: "Which layout is best for one-dimensional alignment and spacing?",
    a: ["Flexbox", "CSS Grid", "Float", "Position absolute"],
    correct: 0
  },
  {
    q: "Which HTTP status code means a successful request?",
    a: ["200", "301", "404", "500"],
    correct: 0
  },
  {
    q: "Which array method returns a new array with items that pass a test?",
    a: ["filter()", "forEach()", "reduce()", "some()"],
    correct: 0
  },
  {
    q: "What does DOM stand for?",
    a: ["Document Object Model", "Data Object Map", "Document Order Mode", "Display Object Model"],
    correct: 0
  }
];

// Randomize questions & option order on each load
let QUESTIONS = shuffle(ALL_QUESTIONS.map(q => ({
  ...q,
  a: shuffle(q.a.map((opt, i) => ({ t: opt, i })))
})));

let qi = 0, score = 0, locked = false;

const qtext = document.getElementById("qtext");
const opts = document.getElementById("opts");
const nextBtn = document.getElementById("nextBtn");
const restartBtn = document.getElementById("restartBtn");
const scoreBox = document.getElementById("scoreBox");
const progress = document.getElementById("progress");

function renderQuestion() {
  const cur = QUESTIONS[qi];
  qtext.textContent = cur.q;
  opts.innerHTML = "";
  locked = false;

  cur.a.forEach((opt, idx) => {
    const b = document.createElement("button");
    b.className = "btn";
    b.textContent = opt.t;
    b.addEventListener("click", () => {
      if (locked) return;
      locked = true;

      const isCorrect = opt.i === cur.correct;
      if (isCorrect) score++;

      b.classList.add(isCorrect ? "good" : "bad");

      // Reveal correct option
      cur.a.forEach((optObj, i) => {
        const btn = opts.children[i];
        if (optObj.i === cur.correct) btn.classList.add("good");
        btn.disabled = true;
      });

      scoreBox.textContent = `Score: ${score}`;
    });
    opts.appendChild(b);
  });

  progress.textContent = `Q ${qi + 1} / ${QUESTIONS.length}`;
  nextBtn.disabled = false;
}

function nextQuestion() {
  if (qi < QUESTIONS.length - 1) {
    qi++;
    renderQuestion();
  } else {
    qtext.textContent = `🎉 All questions solved! Final score: ${score} / ${QUESTIONS.length}`;
    opts.innerHTML = "";
    nextBtn.disabled = true;
  }
}

function restartQuiz() {
  QUESTIONS = shuffle(ALL_QUESTIONS.map(q => ({
    ...q,
    a: shuffle(q.a.map((opt, i) => ({ t: opt, i })))
  })));
  qi = 0;
  score = 0;
  scoreBox.textContent = "Score: 0";
  nextBtn.disabled = false;
  renderQuestion();
}

nextBtn.addEventListener("click", nextQuestion);
restartBtn.addEventListener("click", restartQuiz);
renderQuestion();

/* ========= WEATHER (OpenWeather) ========= */
const API_KEY = "df100717b59182e115e3c524357ef610"; // Replace with real key
const weatherGrid = document.getElementById("weatherGrid");
const weatherNote = document.getElementById("weatherNote");

const cities = [
  "New Delhi", "Mumbai", "Kolkata", "Chennai", "Bengaluru", "Hyderabad", "Pune", "Ahmedabad",
  "Jaipur", "Surat", "Lucknow", "Kanpur", "Nagpur", "Indore", "Bhopal", "Patna", "Vadodara",
  "Ghaziabad", "Ludhiana", "Coimbatore", "Agra", "Nashik", "Faridabad", "Meerut", "Rajkot",
  "Varanasi", "Visakhapatnam", "Thane", "Ranchi", "Guwahati", "Chandigarh", "Noida", "Howrah"
];

const citySelect = document.getElementById("citySelect");
citySelect.innerHTML = cities.map(c => `<option value="${c}">${c}</option>`).join("");

async function fetchWeather(city) {
  if (!API_KEY || API_KEY === "df100717b59182e115e3c524357ef610") {
    weatherNote.style.display = "block";
    weatherNote.textContent = "Demo mode: add your OpenWeather API key to load live data.";
    return {
      name: city,
      main: {
        temp: (25 + Math.random() * 7).toFixed(1),
        humidity: Math.floor(40 + Math.random() * 50)
      },
      wind: { speed: (1 + Math.random() * 5).toFixed(1) },
      rain: Math.random() > 0.6 ? { "1h": (Math.random() * 5).toFixed(1) } : null,
      weather: [{ description: "partly cloudy" }]
    };
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)},IN&appid=${API_KEY}&units=metric`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return { error: true, message: String(err), name: city };
  }
}

function weatherCard(data) {
  if (data.error) {
    return `<div class="wcard"><div class="wtitle"><span>${data.name}</span><span class="wmuted">Error</span></div>
      <div class="wmuted" style="margin-top:6px">${data.message}</div></div>`;
  }

  const rain = (data.rain && (data.rain["1h"] || data.rain["3h"])) ?? 0;
  const desc = (data.weather && data.weather[0]?.description) ? data.weather[0].description : "—";

  return `<div class="wcard">
    <div class="wtitle"><span>${data.name}</span><span class="wmuted">${desc}</span></div>
    <div class="big">${Math.round(data.main.temp)}°C</div>
    <div class="stat"><span>Wind</span><span>${data.wind.speed} m/s</span></div>
    <div class="stat"><span>Humidity</span><span>${data.main.humidity}%</span></div>
    <div class="stat rain"><span>Rain</span><span>${rain ? rain + " mm" : "—"}</span></div>
  </div>`;
}

const added = new Set();

async function addCity() {
  const city = citySelect.value;
  if (added.has(city)) return;
  added.add(city);
  const data = await fetchWeather(city);
  const card = document.createElement("div");
  card.innerHTML = weatherCard(data);
  weatherGrid.appendChild(card.firstElementChild);
}

document.getElementById("addCityBtn").addEventListener("click", addCity);
document.getElementById("clearBtn").addEventListener("click", () => {
  weatherGrid.innerHTML = "";
  added.clear();
});

/* Optional: show 2 common cities on load */
["New Delhi", "Mumbai"].forEach(c => {
  citySelect.value = c;
  addCity();
});
