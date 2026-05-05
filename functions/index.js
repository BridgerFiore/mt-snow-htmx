const functions = require("firebase-functions")
const express = require("express")

// ✅ LOCAL FILES (must be inside /functions folder)
const skiAreas = require("./data/skiAreas")
const { fetchAllWeather } = require("./services/weather")

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static("public"))

// ===== NAVBAR =====
function navbar() {
  return `
  <nav class="navbar">
    <div class="navbar-container">
      <div class="logo-section">
        <img src="/mtsnow_logo.png" class="logo-img"/>
        <span class="site-title">MT Snow</span>
      </div>

      <div class="nav-links">
        <a hx-get="/" hx-target="#main-content" hx-push-url="true">Home</a>
        <a hx-get="/ski-areas" hx-target="#main-content" hx-push-url="true">Ski Areas</a>
        <a hx-get="/favorites" hx-target="#main-content" hx-push-url="true">Favorites</a>
        <a hx-get="/about" hx-target="#main-content" hx-push-url="true">About</a>
      </div>
    </div>
  </nav>
  `
}

// ===== LAYOUT =====
function layout(content) {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <title>MT Snow</title>
    <script src="https://unpkg.com/htmx.org@2.0.4"></script>
    <link rel="stylesheet" href="/styles.css">
  </head>
  <body>
    ${navbar()}
    <main id="main-content">${content}</main>
    <script src="/app.js"></script>
  </body>
  </html>
  `
}

// ===== PAGE WRAPPER =====
function pageWrapper(content) {
  return `
  <div class="page-background rotating-bg">
    <div class="page-overlay">
      <div class="page">
        ${content}
      </div>
    </div>
  </div>
  `
}

// ===== WEATHER CARD =====
function weatherCard(area) {
  const daily = area.daily || {}

  const forecast = (daily.time || []).slice(0, 7).map((date, i) => `
    <div class="forecast-tile">
      <p class="forecast-date">
        ${new Date(date).toLocaleDateString("en-US", { weekday: "short" })}
      </p>
      <p class="forecast-temp">
        ${daily.temperature_2m_max?.[i] ?? "N/A"}°
      </p>
      <p class="forecast-label">
        Snow: ${daily.snowfall_sum?.[i] ?? 0}"
      </p>
    </div>
  `).join("")

  return `
  <div class="weather-card">
    <h2>${area.name}</h2>
    <p>${area.location.city}, ${area.location.state}</p>
    <p class="current-temp">${area.currentTemp ?? "N/A"}°F</p>

    <div class="forecast-grid">
      ${forecast}
    </div>
  </div>
  `
}

// ===== RESPONSE HELPER =====
function sendResponse(req, res, content) {
  if (req.headers["hx-request"]) {
    res.send(content)
  } else {
    res.send(layout(content))
  }
}

// ===== ROUTES =====

// 🔥 MAIN ROUTE WITH DEBUGGING
app.get("/", async (req, res) => {
  try {
    const data = await fetchAllWeather(skiAreas)

    const content = pageWrapper(`
      <h1>Montana Weather</h1>

      <button hx-post="/save-weather" hx-target="#status">
        Save to Database
      </button>
      <p id="status"></p>

      <div class="weather-grid">
        ${data.map(weatherCard).join("")}
      </div>
    `)

    sendResponse(req, res, content)

  } catch (err) {
    console.error("ERROR:", err)
    res.status(500).send("ERROR: " + err.message)
  }
})

// SAVE ROUTE (TEMP)
app.post("/save-weather", async (req, res) => {
  res.send("Saved!")
})

// SKI AREAS
app.get("/ski-areas", (req, res) => {
  const content = pageWrapper(`
    <h1>Ski Areas</h1>

    <div class="ski-grid">
      ${skiAreas.map(area => `
        <div class="ski-card">
          <h2>${area.name}</h2>
          <p>${area.location.city}</p>
        </div>
      `).join("")}
    </div>
  `)

  sendResponse(req, res, content)
})

// FAVORITES
app.get("/favorites", (req, res) => {
  const content = pageWrapper(`
    <h1>Favorites</h1>
    <p>Coming soon...</p>
  `)

  sendResponse(req, res, content)
})

// ABOUT
app.get("/about", (req, res) => {
  const content = pageWrapper(`
    <h1>About</h1>
    <p>MT Snow provides Montana ski weather.</p>
  `)

  sendResponse(req, res, content)
})

// ===== EXPORT FUNCTION =====
exports.app = functions.https.onRequest(app)