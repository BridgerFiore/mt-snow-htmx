const fetch = require("node-fetch")
const admin = require("./firebaseAdmin")

const db = admin.firestore()

async function fetchWeatherForArea(area) {
  const params = new URLSearchParams({
    latitude: area.latitude,
    longitude: area.longitude,
    current: "temperature_2m",
    daily: "temperature_2m_max,temperature_2m_min,snowfall_sum",
    temperature_unit: "fahrenheit",
    timezone: "America/Denver",
    forecast_days: "7"
  })

  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?${params}`
  )

  const data = await res.json()

  return {
    ...area,
    currentTemp: data.current?.temperature_2m,
    daily: data.daily
  }
}

async function fetchAllWeather(areas) {
  return Promise.all(areas.map(fetchWeatherForArea))
}

async function saveAllWeatherToFirestore(areas) {
  const data = await fetchAllWeather(areas)

  for (const area of data) {
    await db.collection("weather").doc(area.id).set(area)
  }
}

module.exports = {
  fetchWeatherForArea,
  fetchAllWeather,
  saveAllWeatherToFirestore
}