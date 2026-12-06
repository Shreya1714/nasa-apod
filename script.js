// Replace with your own key from https://api.nasa.gov/ (DEMO_KEY is rate-limited).
const API_KEY = "DEMO_KEY";
const API_URL = "https://api.nasa.gov/planetary/apod";
const STORAGE_KEY = "searches";

const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const container = document.getElementById("current-image-container");
const historyList = document.getElementById("search-history");

// APOD starts on 1995-06-16; it can't be in the future.
const currentDate = new Date().toISOString().split("T")[0];
input.min = "1995-06-16";
input.max = currentDate;

// Fetch APOD data for a date (YYYY-MM-DD). Throws on HTTP/API errors.
async function fetchApod(date) {
  const url = date
    ? `${API_URL}?date=${date}&api_key=${API_KEY}`
    : `${API_URL}?api_key=${API_KEY}`;
  const response = await fetch(url);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.msg || data.error?.message || `Request failed (${response.status})`);
  }
  return data;
}

// Render APOD data into the black container.
function displayImage(data, heading) {
  container.innerHTML = "";

  const h2 = document.createElement("h2");
  h2.textContent = heading;
  container.appendChild(h2);

  if (data.media_type === "video") {
    const iframe = document.createElement("iframe");
    iframe.src = data.url;
    iframe.title = data.title;
    iframe.allowFullscreen = true;
    container.appendChild(iframe);
  } else if (data.url) {
    const img = document.createElement("img");
    img.src = data.url;
    img.alt = data.title;
    container.appendChild(img);
  }

  const title = document.createElement("p");
  title.className = "title";
  title.textContent = data.title;

  const explanation = document.createElement("p");
  explanation.className = "explanation";
  explanation.textContent = data.explanation;

  container.append(title, explanation);

  if (data.copyright) {
    const credit = document.createElement("p");
    credit.className = "credit";
    credit.textContent = `© ${data.copyright.trim()}`;
    container.appendChild(credit);
  }
}

function showStatus(message, isError = false) {
  container.innerHTML = "";
  const p = document.createElement("p");
  p.className = isError ? "status error" : "status";
  p.textContent = message;
  container.appendChild(p);
}

// Runs on page load: show today's picture.
async function getCurrentImageOfTheDay() {
  showStatus("Loading the picture of the day...");
  try {
    let data;
    try {
      data = await fetchApod(currentDate);
    } catch {
      // In UTC it may already be "tomorrow" for NASA; without a date the API returns its latest picture.
      data = await fetchApod("");
    }
    displayImage(data, "NASA Picture of the Day");
  } catch (err) {
    showStatus(`Could not load today's picture: ${err.message}`, true);
  }
}

// Fetch a selected date, show it, save it, and refresh the history list.
async function getImageOfTheDay(date, save = true) {
  showStatus(`Loading picture for ${date}...`);
  try {
    const data = await fetchApod(date);
    displayImage(data, `Picture On ${date}`);
    if (save) {
      saveSearch(date);
      addSearchToHistory();
    }
  } catch (err) {
    showStatus(`Could not load the picture for ${date}: ${err.message}`, true);
  }
}

function getSearches() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// Save a date to the searches array in localStorage.
function saveSearch(date) {
  const searches = getSearches();
  searches.push(date);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
}

// Rebuild the history list from localStorage.
function addSearchToHistory() {
  const searches = getSearches();
  historyList.innerHTML = "";

  if (searches.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No searches yet.";
    historyList.appendChild(li);
    return;
  }

  searches.forEach((date) => {
    const li = document.createElement("li");
    li.textContent = date;
    li.tabIndex = 0;
    li.dataset.date = date;
    historyList.appendChild(li);
  });
}

// One delegated listener handles clicks (and Enter) on history items.
function onHistoryActivate(event) {
  const li = event.target.closest("li[data-date]");
  if (!li) return;
  if (event.type === "keydown" && event.key !== "Enter") return;
  getImageOfTheDay(li.dataset.date, false);
}
historyList.addEventListener("click", onHistoryActivate);
historyList.addEventListener("keydown", onHistoryActivate);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const date = input.value;
  if (!date) {
    showStatus("Please choose a date.", true);
    return;
  }
  getImageOfTheDay(date);
});

getCurrentImageOfTheDay();
addSearchToHistory();
