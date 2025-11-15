const trendsContainer = document.getElementById("trends");
const searchInput = document.getElementById("search");
const timeframeSelect = document.getElementById("timeframe");
const summaryText = document.getElementById("summary-text");
const summaryPoints = document.getElementById("summary-points");
const resultCount = document.getElementById("result-count");
const template = document.getElementById("trend-card-template");

let trendsData = [];

async function loadTrends() {
  try {
    const response = await fetch("data/trends.json");
    if (!response.ok) {
      throw new Error(`Fehler beim Laden der Trenddaten: ${response.status}`);
    }
    const data = await response.json();
    trendsData = data.trends.map((trend) => ({
      ...trend,
      publishedAt: new Date(trend.publishedAt),
    }));
    render();
  } catch (error) {
    console.error(error);
    summaryText.textContent =
      "Die Trenddaten konnten nicht geladen werden. Bitte lade die Seite neu.";
  }
}

function filterByTimeframe(data, timeframe) {
  const now = new Date();
  const ranges = {
    "24h": 24,
    "7d": 24 * 7,
    "30d": 24 * 30,
  };
  const hours = ranges[timeframe];
  if (!hours) return data;
  return data.filter((trend) =>
    now - trend.publishedAt <= hours * 60 * 60 * 1000
  );
}

function filterBySearch(data, query) {
  if (!query) return data;
  const normalized = query.trim().toLowerCase();
  return data.filter((trend) => {
    const text = [
      trend.title,
      trend.category,
      trend.summary,
      ...trend.highlights,
    ]
      .join(" ")
      .toLowerCase();
    return text.includes(normalized);
  });
}

function generateSummary(data) {
  if (!data.length) {
    summaryText.textContent =
      "Keine Trends gefunden. Versuche es mit einem anderen Suchbegriff oder Zeitraum.";
    summaryPoints.innerHTML = "";
    return;
  }

  const topTrends = [...data]
    .sort((a, b) => b.trendingScore - a.trendingScore)
    .slice(0, 3);

  const categories = new Map();
  data.forEach((trend) => {
    categories.set(trend.category, (categories.get(trend.category) || 0) + 1);
  });

  const dominantCategory = [...categories.entries()].sort(
    (a, b) => b[1] - a[1]
  )[0][0];

  summaryText.textContent = `Die KI hat ${data.length} relevante Trends gefunden. "${dominantCategory}" dominiert die Diskussion.`;

  const bulletPoints = [
    `Spitzenreiter: ${topTrends
      .map((trend) => `„${trend.title}“`)
      .join(", " )}.`,
    `Stimmungsbild: ${Math.round(
      data.reduce((acc, trend) => acc + trend.sentimentScore, 0) / data.length
    )}% positive Resonanz laut Social Listening.`,
    `Beobachte besonders ${topTrends[0].category.toLowerCase()} – ${
      topTrends[0].summary
    }`,
  ];

  summaryPoints.innerHTML = bulletPoints
    .map((point) => `<li>${point}</li>`)
    .join("");
}

function renderTrendCard(trend) {
  const node = template.content.cloneNode(true);
  const card = node.querySelector(".trend-card");
  card.querySelector(".trend-card__category").textContent = trend.category;
  card.querySelector(".trend-card__title").textContent = trend.title;
  card.querySelector(".trend-card__summary").textContent = trend.summary;

  const highlightsList = card.querySelector(".trend-card__highlights");
  trend.highlights.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    highlightsList.appendChild(li);
  });

  const dateFormatter = new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeZone: "Europe/Berlin",
  });
  card.querySelector(".trend-card__date").textContent = dateFormatter.format(
    trend.publishedAt
  );
  const link = card.querySelector(".trend-card__link");
  link.href = trend.url;
  link.setAttribute("aria-label", `Zum Artikel ${trend.title}`);

  const sentiment = document.createElement("span");
  sentiment.className = "trend-card__sentiment";
  sentiment.textContent = `Sentiment: ${trend.sentimentScore}% positiv`;
  card.querySelector(".trend-card__footer").prepend(sentiment);

  return node;
}

function render() {
  const timeframe = timeframeSelect.value;
  const query = searchInput.value;

  const filtered = filterBySearch(filterByTimeframe(trendsData, timeframe), query);

  trendsContainer.innerHTML = "";
  filtered
    .sort((a, b) => b.trendingScore - a.trendingScore)
    .forEach((trend) => {
      trendsContainer.appendChild(renderTrendCard(trend));
    });

  resultCount.textContent = `${filtered.length} Trend${
    filtered.length === 1 ? "" : "s"
  } gefunden`;

  generateSummary(filtered);
}

searchInput.addEventListener("input", () => {
  window.requestAnimationFrame(render);
});

timeframeSelect.addEventListener("change", render);

document.addEventListener("DOMContentLoaded", loadTrends);
