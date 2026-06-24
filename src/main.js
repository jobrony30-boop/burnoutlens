import "./style.css";

const app = document.querySelector("#app");

app.innerHTML = `
  <div class="container">
    <h1>Burnout Lens</h1>
    <p>Track stress before burnout hits</p>

    <input id="mood" type="number" placeholder="Mood (1-10)">
    <input id="stress" type="number" placeholder="Stress (1-10)">
    <input id="sleep" type="number" placeholder="Sleep hours">
    <input id="study" type="number" placeholder="Study hours">

    <button id="calcBtn">Calculate Burnout</button>
    <button id="clearBtn">Clear History</button>

    <h2 id="result"></h2>
    <h3 id="average"></h3>
    <p id="insight"></p>

    <h3>Burnout Trend</h3>
    <canvas id="chart" width="300" height="150"></canvas>

    <h3>History</h3>
    <div id="history"></div>
  </div>
`;

let history = JSON.parse(localStorage.getItem("burnoutHistory")) || [];

function getInputs() {
  return {
    mood: Number(document.getElementById("mood").value),
    stress: Number(document.getElementById("stress").value),
    sleep: Number(document.getElementById("sleep").value),
    study: Number(document.getElementById("study").value),
  };
}

function calculateScore({ mood, stress, sleep, study }) {
  return (
    stress * 3 +
    (10 - mood) * 2 +
    (10 - sleep) * 2 +
    study * 2
  );
}

function getRisk(score) {
  if (score <= 20) return { text: "Low Burnout Risk 🙂", color: "green" };
  if (score <= 35) return { text: "Moderate Burnout Risk ⚠️", color: "orange" };
  return { text: "High Burnout Risk 🔥", color: "red" };
}

function renderHistory() {
  const historyDiv = document.getElementById("history");

  if (history.length === 0) {
    historyDiv.innerHTML = "<p>No entries yet.</p>";
    return;
  }

  historyDiv.innerHTML = history
    .slice()
    .reverse()
    .map((entry) => `
      <div class="history-item">
        <small>${entry.date}</small>
        <br/>
        Mood: ${entry.mood} | Stress: ${entry.stress}
        <br/>
        Sleep: ${entry.sleep} | Study: ${entry.study}
        <br/>
        Score: <b>${entry.score}</b>
        <br/>
        Risk: ${entry.risk}
      </div>
    `)
    .join("");
}

function renderAverage() {
  if (history.length === 0) return;

  const total = history.reduce((sum, entry) => sum + entry.score, 0);
  const avg = (total / history.length).toFixed(1);

  document.getElementById("average").innerText =
    "Average Burnout Score: " + avg;
}

function renderInsight() {
  if (history.length < 2) {
    document.getElementById("insight").innerText =
      "Add more entries to get trend insights.";
    return;
  }

  const latest = history[history.length - 1].score;
  const previous = history[history.length - 2].score;

  if (latest > previous) {
    document.getElementById("insight").innerText =
      "⚠️ Your burnout risk is increasing.";
  } else if (latest < previous) {
    document.getElementById("insight").innerText =
      "✅ Your burnout risk is improving.";
  } else {
    document.getElementById("insight").innerText =
      "➖ Your burnout risk is stable.";
  }
}

function drawChart() {
  const canvas = document.getElementById("chart");
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (history.length === 0) return;

  const maxScore = Math.max(...history.map((e) => e.score));

  history.forEach((entry, index) => {
    const x = index * 40 + 20;
    const y = canvas.height - (entry.score / maxScore) * 100;

    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    if (index > 0) {
      const prev = history[index - 1];
      const prevX = (index - 1) * 40 + 20;
      const prevY = canvas.height - (prev.score / maxScore) * 100;

      ctx.strokeStyle = "#2563eb";
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  });
}

function calculate() {
  const inputs = getInputs();

  if (!inputs.mood || !inputs.stress || !inputs.sleep || !inputs.study) {
    document.getElementById("result").innerText =
      "Please fill in all fields 🙂";
    return;
  }

  const score = calculateScore(inputs);
  const risk = getRisk(score);

  document.getElementById("result").innerHTML = `
    <span style="color:${risk.color}; font-weight:bold;">
      ${risk.text}
    </span>
  `;

  history.push({
    ...inputs,
    score,
    risk: risk.text,
    date: new Date().toLocaleString()
  });

  localStorage.setItem("burnoutHistory", JSON.stringify(history));

  renderHistory();
  renderAverage();
  renderInsight();
  drawChart();
}

function clearHistory() {
  history = [];
  localStorage.removeItem("burnoutHistory");

  document.getElementById("history").innerHTML = "";
  document.getElementById("average").innerText = "";
  document.getElementById("insight").innerText = "";
  document.getElementById("result").innerText = "";

  drawChart();
}

document.addEventListener("click", (e) => {
  if (e.target.id === "calcBtn") calculate();
  if (e.target.id === "clearBtn") clearHistory();
});

renderHistory();
renderAverage();
renderInsight();
drawChart();