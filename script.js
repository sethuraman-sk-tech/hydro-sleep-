// HydroSleep - OOPS concepts: classes, objects, inheritance,
// encapsulation, constructors and method overriding (polymorphism).

class DailyTracker {
  constructor(date, goal) {
    this.date = date;
    this.goal = goal;
  }

  getProgress() {
    return 0;
  }
}

class WaterTracker extends DailyTracker {
  #amount;

  constructor(date, amount, goal) {
    super(date, goal);
    this.#amount = amount;
  }

  add(amount) {
    this.#amount += amount;
  }

  get amount() {
    return this.#amount;
  }

  getProgress() {
    return Math.min((this.#amount / this.goal) * 100, 100);
  }
}

class SleepTracker extends DailyTracker {
  #hours;

  constructor(date, hours, goal) {
    super(date, goal);
    this.#hours = hours;
  }

  setHours(hours) {
    this.#hours = hours;
  }

  get hours() {
    return this.#hours;
  }

  getProgress() {
    return Math.min((this.#hours / this.goal) * 100, 100);
  }
}

const RECORDS_KEY = "hydrosleep_records_v1";
const GOALS_KEY = "hydrosleep_goals_v1";
const DEFAULT_GOALS = { water: 2000, sleep: 8 };

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === "object" ? value : fallback;
  } catch {
    return fallback;
  }
}

let records = readJSON(RECORDS_KEY, {});
let goals = { ...DEFAULT_GOALS, ...readJSON(GOALS_KEY, {}) };

if (!Number.isFinite(goals.water) || goals.water <= 0) goals.water = DEFAULT_GOALS.water;
if (!Number.isFinite(goals.sleep) || goals.sleep <= 0 || goals.sleep > 24) goals.sleep = DEFAULT_GOALS.sleep;

let selectedDate = localDateString(new Date());

const $ = (id) => document.getElementById(id);

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function saveRecords() {
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
}

function saveGoalsToStorage() {
  localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

function getRecord(date = selectedDate) {
  if (!records[date] || typeof records[date] !== "object") {
    records[date] = { water: 0, sleep: null };
  }
  return records[date];
}

function getTrackers() {
  const record = getRecord();
  return {
    water: new WaterTracker(selectedDate, Number(record.water) || 0, goals.water),
    sleep: new SleepTracker(selectedDate, Number(record.sleep) || 0, goals.sleep)
  };
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function addWater(event) {
  event.preventDefault();
  const input = $("waterAmount");
  const amount = Number(input.value);

  if (!Number.isFinite(amount) || amount <= 0 || amount > 10000) {
    showToast("Enter a water amount between 1 and 10,000 ml.");
    return;
  }

  const tracker = getTrackers().water;
  tracker.add(amount);
  getRecord().water = tracker.amount;
  saveRecords();
  input.value = "";
  render();
  showToast(`${amount} ml added.`);
}

function saveSleep(event) {
  event.preventDefault();
  const input = $("sleepHours");
  const hours = Number(input.value);

  if (input.value.trim() === "" || !Number.isFinite(hours) || hours < 0 || hours > 24) {
    showToast("Enter sleep duration between 0 and 24 hours.");
    return;
  }

  const tracker = getTrackers().sleep;
  tracker.setHours(hours);
  getRecord().sleep = tracker.hours;
  saveRecords();
  input.value = "";
  render();
  showToast("Sleep record saved.");
}

function saveGoals(event) {
  event.preventDefault();
  const water = Number($("waterGoal").value);
  const sleep = Number($("sleepGoal").value);

  if (!Number.isFinite(water) || water <= 0 || water > 10000 ||
      !Number.isFinite(sleep) || sleep <= 0 || sleep > 24) {
    showToast("Please enter valid daily goals.");
    return;
  }

  goals = { water, sleep };
  saveGoalsToStorage();
  render();
  showToast("Daily goals updated.");
}

function deleteRecord(date) {
  if (!window.confirm(`Delete the record for ${date}?`)) return;
  delete records[date];
  saveRecords();
  render();
  showToast("Record deleted.");
}

function renderDashboard() {
  const record = getRecord();
  const trackers = getTrackers();
  const waterPercent = trackers.water.getProgress();
  const sleepPercent = trackers.sleep.getProgress();

  $("waterTotal").textContent = trackers.water.amount.toLocaleString("en-IN");
  $("sleepTotal").textContent = record.sleep === null || record.sleep === undefined ? "0" : Number(record.sleep).toString();
  $("waterGoalLabel").textContent = `${goals.water.toLocaleString("en-IN")} ml`;
  $("sleepGoalLabel").textContent = `${goals.sleep} hours`;
  $("waterProgress").style.width = `${waterPercent}%`;
  $("sleepProgress").style.width = `${sleepPercent}%`;
  $("waterProgressText").textContent = `${Math.round(waterPercent)}% of your goal`;
  $("sleepProgressText").textContent = `${Math.round(sleepPercent)}% of your goal`;
  $("waterGoal").value = goals.water;
  $("sleepGoal").value = goals.sleep;
}

function renderWeeklySummary() {
  let waterTotal = 0;
  let sleepTotal = 0;
  let sleepDays = 0;
  let daysTrackedCount = 0;

  for (let offset = 0; offset < 7; offset++) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = localDateString(date);
    const record = records[key];

    if (record) {
      daysTrackedCount++;
      waterTotal += Number(record.water) || 0;
      if (record.sleep !== null && record.sleep !== undefined && Number(record.sleep) > 0) {
        sleepTotal += Number(record.sleep);
        sleepDays++;
      }
    }
  }

  $("averageWater").textContent = `${Math.round(waterTotal / 7).toLocaleString("en-IN")} ml`;
  $("averageSleep").textContent = `${sleepDays ? (sleepTotal / sleepDays).toFixed(1) : "0"} hrs`;
  $("daysTracked").textContent = `${daysTrackedCount} / 7`;
}

function renderHistory() {
  const list = $("historyList");
  const dates = Object.keys(records).filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date)).sort().reverse();
  list.replaceChildren();

  if (dates.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No records yet. Add your first entry above.";
    list.appendChild(empty);
    return;
  }

  dates.forEach(date => {
    const record = records[date];
    const row = document.createElement("div");
    row.className = "history-row";

    const info = document.createElement("div");
    const dateText = document.createElement("div");
    dateText.className = "history-date";
    dateText.textContent = date;

    const details = document.createElement("div");
    details.className = "history-details";
    const sleepText = record.sleep === null || record.sleep === undefined ? "Not recorded" : `${record.sleep} hrs`;
    details.textContent = `Water: ${(Number(record.water) || 0).toLocaleString("en-IN")} ml  ·  Sleep: ${sleepText}`;
    info.append(dateText, details);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "delete-button";
    button.textContent = "Delete";
    button.addEventListener("click", () => deleteRecord(date));

    row.append(info, button);
    list.appendChild(row);
  });
}

function render() {
  renderDashboard();
  renderWeeklySummary();
  renderHistory();
}

$("waterForm").addEventListener("submit", addWater);
$("sleepForm").addEventListener("submit", saveSleep);
$("goalsForm").addEventListener("submit", saveGoals);

$("selectedDate").value = selectedDate;
$("selectedDate").addEventListener("change", (event) => {
  if (!event.target.value) return;
  selectedDate = event.target.value;
  render();
});

$("todayButton").addEventListener("click", () => {
  selectedDate = localDateString(new Date());
  $("selectedDate").value = selectedDate;
  render();
});

$("clearHistoryButton").addEventListener("click", () => {
  if (!Object.keys(records).length) {
    showToast("There are no records to clear.");
    return;
  }
  if (!window.confirm("Delete all saved daily records? This cannot be undone.")) return;
  records = {};
  saveRecords();
  render();
  showToast("All history cleared.");
});

render();
