// WMO to OpenWeatherMap icon mapping
const wmoToIcon = {
  0: "01d", // Clear sky
  1: "02d", // Mainly clear
  2: "03d", // Partly cloudy
  3: "04d", // Overcast
  45: "50d", // Fog
  48: "50d", // Depositing rime fog
  51: "09d", // Drizzle: Light
  53: "09d", // Drizzle: Moderate
  55: "09d", // Drizzle: Dense
  61: "10d", // Rain: Slight
  63: "10d", // Rain: Moderate
  65: "10d", // Rain: Heavy
  71: "13d", // Snow: Slight
  73: "13d", // Snow: Moderate
  75: "13d", // Snow: Heavy
  95: "11d", // Thunderstorm
  96: "11d", // Thunderstorm with slight hail
  99: "11d", // Thunderstorm with heavy hail
};

// WMO code descriptions
const wmoCodes = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Drizzle: Light",
  53: "Drizzle: Moderate",
  55: "Drizzle: Dense",
  61: "Rain: Slight",
  63: "Rain: Moderate",
  65: "Rain: Heavy",
  71: "Snow: Slight",
  73: "Snow: Moderate",
  75: "Snow: Heavy",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail",
};

// DOM elements
const cityInput = document.getElementById("cityInput");
const getWeatherBtn = document.getElementById("getWeatherBtn");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const weatherDisplay = document.getElementById("weatherDisplay");
const cityName = document.getElementById("cityName");
const currentTemp = document.getElementById("currentTemp");
const conditionText = document.getElementById("conditionText");
const conditionIcon = document.getElementById("conditionIcon");

// Button click handler
getWeatherBtn.onclick = async () => {
  const city = cityInput.value.trim();
  if (!city) {
    error.textContent = "Please enter a city name";
    error.classList.remove("hidden");
    return;
  }

  loading.classList.remove("hidden");
  error.classList.add("hidden");
  weatherDisplay.classList.add("hidden");

  try {
    // Fetch coordinates
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`;
    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();

    if (!geoData.results) {
      error.textContent = "City not found";
      error.classList.remove("hidden");
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // Fetch weather
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`;
    const weatherResponse = await fetch(weatherUrl);
    const weatherData = await weatherResponse.json();

    if (weatherData.error) {
      error.textContent = weatherData.reason;
      error.classList.remove("hidden");
      return;
    }

    // Display weather
    cityName.textContent = `${name}, ${country}`;
    currentTemp.textContent = `Temperature: ${weatherData.current.temperature_2m}°C`;
    conditionText.textContent = `Condition: ${
      wmoCodes[weatherData.current.weather_code] || "Unknown"
    }`;
    conditionIcon.src = `http://openweathermap.org/img/wn/${
      wmoToIcon[weatherData.current.weather_code] || "01d"
    }.png`;

    weatherDisplay.classList.remove("hidden");
  } catch {
    error.textContent = "Failed to fetch weather data";
    error.classList.remove("hidden");
  }

  loading.classList.add("hidden");
};
