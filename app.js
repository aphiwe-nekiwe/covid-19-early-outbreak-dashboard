const TARGET_COUNTRIES = [
  "China",
  "Italy",
  "South Korea",
  "United States",
  "South Africa"
];

let covidData = null;
let cumulativeChart = null;
let dailyChart = null;

const countrySelect = document.getElementById("countrySelect");
const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");

// 1. Populate the country dropdown
function populateCountrySelector() {
  TARGET_COUNTRIES.forEach((country) => {
    const option = document.createElement("option");
    option.value = country;
    option.textContent = country;
    countrySelect.appendChild(option);
  });
}

// 2. Fetch the JSON file
async function loadDataset() {
  try {
    const response = await fetch("./covid-19.json");
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    covidData = await response.json();
    setInitialDateBounds();
    updateDashboard();
  } catch (error) {
    console.error("❌ Error loading covid-19.json:", error);
  }
}

// 3. Get the selected country's sorted time-series array
function getCountryRecords(country) {
  if (!covidData || !covidData.countries) return [];

  const countryObj = covidData.countries.find(
    (item) => item.country === country
  );

  if (!countryObj || !Array.isArray(countryObj.data)) return [];

  return [...countryObj.data]
    .map((entry) => ({
      date: entry.date,
      confirmed: Number(entry.confirmed ?? 0),
      deaths: Number(entry.deaths ?? 0),
      recovered: Number(entry.recovered ?? 0)
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

// 4. Set default date picker bounds from the dataset
function setInitialDateBounds() {
  const records = getCountryRecords(countrySelect.value);
  if (records.length > 0) {
    const minDate = records[0].date;
    const maxDate = records[records.length - 1].date;

    startDateInput.min = minDate;
    startDateInput.max = maxDate;
    startDateInput.value = minDate;

    endDateInput.min = minDate;
    endDateInput.max = maxDate;
    endDateInput.value = maxDate;
  }
}

// 5. Update KPI cards, line chart, and bar chart
function updateDashboard() {
  const selectedCountry = countrySelect.value;
  const start = startDateInput.value;
  const end = endDateInput.value;

  const fullSeries = getCountryRecords(selectedCountry);

  // Calculate daily new cases across the full series first so filtered ranges stay accurate
  const enrichedSeries = fullSeries.map((entry, idx) => {
    const prevConfirmed = idx > 0 ? fullSeries[idx - 1].confirmed : 0;
    const dailyNew = Math.max(0, entry.confirmed - prevConfirmed);
    return { ...entry, dailyNew };
  });

  // Apply date range filter
  const filteredSeries = enrichedSeries.filter((entry) => {
    if (start && entry.date < start) return false;
    if (end && entry.date > end) return false;
    return true;
  });

  updateKPICards(filteredSeries);
  renderCharts(selectedCountry, filteredSeries);
}

// 6. Update the 4 KPI cards
function updateKPICards(series) {
  const latest = series[series.length - 1] || {
    confirmed: 0,
    deaths: 0,
    recovered: 0
  };
  const active = Math.max(0, latest.confirmed - latest.deaths - latest.recovered);

  document.getElementById("kpiConfirmed").textContent = latest.confirmed.toLocaleString();
  document.getElementById("kpiActive").textContent = active.toLocaleString();
  document.getElementById("kpiRecovered").textContent = latest.recovered.toLocaleString();
  document.getElementById("kpiDeaths").textContent = latest.deaths.toLocaleString();
}

// 7. Render Cumulative Line Chart & Daily New Cases Bar Chart
function renderCharts(country, series) {
  const labels = series.map((d) => d.date);
  const confirmedData = series.map((d) => d.confirmed);
  const recoveredData = series.map((d) => d.recovered);
  const deathsData = series.map((d) => d.deaths);
  const dailyNewData = series.map((d) => d.dailyNew);

  if (cumulativeChart) cumulativeChart.destroy();
  if (dailyChart) dailyChart.destroy();

  const ctxLine = document.getElementById("cumulativeChart").getContext("2d");
  cumulativeChart = new Chart(ctxLine, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Confirmed Cases",
          data: confirmedData,
          borderColor: "#2563eb",
          backgroundColor: "rgba(37, 99, 235, 0.1)",
          tension: 0.2,
          fill: false
        },
        {
          label: "Recovered",
          data: recoveredData,
          borderColor: "#16a34a",
          backgroundColor: "rgba(22, 163, 74, 0.1)",
          tension: 0.2,
          fill: false
        },
        {
          label: "Deaths",
          data: deathsData,
          borderColor: "#dc2626",
          backgroundColor: "rgba(220, 38, 38, 0.1)",
          tension: 0.2,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: `${country} — Cumulative Trends`
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "Reporting Date",
            font: { weight: "bold" }
          }
        },
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: "Cumulative People",
            font: { weight: "bold" }
          }
        }
      },
      interaction: {
        mode: "index",
        intersect: false
      }
    }
  });

  const ctxBar = document.getElementById("dailyChart").getContext("2d");
  dailyChart = new Chart(ctxBar, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "New Cases",
          data: dailyNewData,
          backgroundColor: "#3b82f6",
          borderRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: `${country} — New Cases by Date`
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "Reporting Date",
            font: { weight: "bold" }
          }
        },
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: "New Confirmed Cases",
            font: { weight: "bold" }
          }
        }
      }
    }
  });
}

// Update date bounds and charts when switching countries
countrySelect.addEventListener("change", () => {
  setInitialDateBounds();
  updateDashboard();
});

startDateInput.addEventListener("change", updateDashboard);
endDateInput.addEventListener("change", updateDashboard);

populateCountrySelector();
loadDataset();
