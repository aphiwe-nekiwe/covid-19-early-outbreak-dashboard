# COVID-19 Early Outbreak Dashboard (February – March 2020)

**Author:** Aphiwe Nekiwe  
**GitHub Repository:** [github.com/aphiwe-nekiwe/covid-19-early-outbreak-dashboard](https://github.com)
An interactive epidemiological data dashboard built for public health researchers to visualize how the COVID-19 outbreak evolved across key countries from initial containment in February 2020 through the World Health Organization (WHO) pandemic declaration on March 11, 2020.

---

## Project Structure

```text
covid-19-dashboard/
├── index.html          # Main semantic HTML layout, country/date controls, KPI cards, and chart canvases
├── styles.css          # Responsive CSS Grid/Flexbox styling for desktop and tablet screens
├── app.js              # Data loading, active/new-case calculations, filtering, and Chart.js rendering
├── chart.umd.min.js    # Local Chart.js v4.4.1 bundle for reliable offline/firewall-safe rendering
├── covid-19.json       # Source epidemiological time-series dataset (Feb – Mar 2020)
├── README.md           # Project setup instructions, technical decisions, and data insights
└── screenshots/        # Verification screenshots across countries, calculations, and responsive viewports
    ├── China-peak.png
    ├── Italy-surge.png
    ├── South-africa-march5.png
    ├── Calculation-verification.png
    └── Tablet-responsive.png
```

---

## Core Features
- **Country Selector:** Dropdown menu supporting **China**, **Italy**, **South Korea**, **United States**, and **South Africa**.
- **Key Metrics Cards:** Displays the latest **Confirmed Cases**, **Active Cases**, **Recoveries**, and **Deaths** for the selected country and date range.
- **Cumulative Outbreak Trajectory (Line Chart):** Plots cumulative confirmed cases, recoveries, and deaths over time with clear axis labels (`Reporting Date` and `Cumulative People`) and hover tooltips.
- **Daily New Confirmed Cases (Bar Chart):** Visualizes new cases recorded per reporting date, derived from cumulative figures.
- **Date Range Filter:** Interactive `From` and `To` date pickers that dynamically filter both charts and update KPI cards while preserving accurate interval calculations.
- **Responsive Layout:** Adapts automatically from a 4-column KPI / 2-column chart desktop layout to a 2×2 KPI / stacked chart layout on tablet viewports (`<= 900px`).

---

## Setup & How to Run Locally

### 1. Clone the Repository
```bash
git clone https://://github.com.git
cd covid-19-early-outbreak-dashboard
```

### 2. Start a Local Web Server
Because the application loads `covid-19.json` asynchronously via the Fetch API (`fetch("./covid-19.json")`), it must be served over a local HTTP server rather than opened directly via `file://` (to prevent browser CORS restrictions).

* **Option A: VS Code Live Server (Recommended)**
  1. Open the project folder in **Visual Studio Code**.
  2. Install the **Live Server** extension (by Ritwick Dey) if not already installed.
  3. Right-click `index.html` and select **Open with Live Server**.
  4. The dashboard will launch automatically in your browser (typically at `http://127.0.0`).

* **Option B: Python Built-in HTTP Server**
  1. Open a terminal inside the project directory and run:
     ```bash
     python -m http.server 8000
     ```
  2. Visit `http://localhost:8000` in your browser.

---

## Technical Decisions & Methodology (SFIA Level 3)

### 1. Choice of Charting Library: Chart.js
- **Why Chart.js:** Selected over heavier alternatives like D3.js or Plotly because it provides lightweight, responsive HTML5 `<canvas>` rendering out of the box, native support for both multi-series line charts and bar charts, and clean hover interaction (`mode: "index"`).
- **Local Bundling (`chart.umd.min.js`):** Bundled directly into the project folder so the dashboard loads reliably without external CDN timeouts or network blocks.

### 2. Data Calculations
- **Current Active Cases:**
  $$\text{Active Cases} = \max(0,\ \text{Confirmed} - \text{Deaths} - \text{Recovered})$$
- **New Cases from Cumulative Data:**
  $$\text{New Cases}_t = \max(0,\ \text{Confirmed}_t - \text{Confirmed}_{t-1})$$
  - *Design Note:* New cases are calculated across each country's complete chronological array **before** applying the `From` / `To` date filters. This ensures that filtering to a later start date still displays accurate new-case counts rather than treating the filtered start date as zero. For the first recorded entry ($t = 0$), $\text{Confirmed}_{t-1}$ defaults to `0`.

### 3. Handling Missing Dates & Outbreak Timelines
- Different countries entered the outbreak at different times (for example, China's records begin in February 2020, whereas South Africa's first confirmed case appears on **March 5, 2020**).
- Missing or undefined numeric fields are safely defaulted to `0` using nullish coalescing (`entry.confirmed ?? 0`), and the date pickers automatically adjust their `min`, `max`, and default values to match the active country's available reporting window.

---

## Key Epidemiological Insights (Feb – Mar 2020)
- **China (Early Peak & Containment):** Experienced rapid case acceleration and peak new cases in February 2020, followed by a clear flattening of cumulative confirmed cases in March alongside a steady rise in recoveries.
- **Italy (March Epicenter Shift):** Transitioned from minimal February counts to steep exponential growth throughout March 2020, demonstrating rapid community transmission across Europe.
- **South Africa (March Introduction & Early Growth):** Recorded its first confirmed case on **March 5, 2020**, expanding rapidly over the following three weeks to reach **1,353 confirmed cases**, **31 recoveries**, **5 deaths**, and **1,317 active cases** by March 31, 2020.

---

## Testing & Verification Evidence

Screenshots validating data accuracy, country switching, calculations, and tablet responsiveness are included in the repository root:

| Test Case | Screenshot File | Verified Outcome |
| :--- | :--- | :--- |
| **China Outbreak Trend** | [`China-peak.png`](China-peak.png) | Confirms February peak in new cases and March plateau/recovery trend. |
| **Italy Outbreak Surge** | [`Italy-surge.png`](Italy-surge.png) | Confirms exponential growth curve in March 2020. |
| **South Africa Timeline** | [`South-africa-march5.png`](South-africa-march5.png) | Confirms first case on `2020-03-05` and accurate KPI math (`1,353 - 31 - 5 = 1,317` active). |
| **Daily New Cases Math** | [`Calculation-verification.png`](Calculation-verification.png) | Verifies bar chart tooltip values match `Confirmed(t) - Confirmed(t-1)` against raw JSON figures. |
| **Tablet Responsiveness** | [`Tablet-responsive.png`](Tablet-responsive.png) | Confirms clean 2×2 KPI grid and stacked chart layout at tablet viewport width. |

### Visual Previews

#### China – February Peak & March Flattening
![China Peak](China-peak.png)

#### Italy – Rapid March Acceleration
![Italy Surge](Italy-surge.png)

#### South Africa – First Case on March 5, 2020
![South Africa Timeline](South-africa-march5.png)

#### Daily New Cases Calculation Verification
![Calculation Verification](Calculation-verification.png)

#### Responsive Tablet Layout
![Tablet Responsive Layout](Tablet-responsive.png)
## Live Dashboard
View the live deployed dashboard here: https://github.io
