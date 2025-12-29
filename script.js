const apiKey = "9a49c07a7aa7c6217fa0a4ad388d900f"; // 🔹 Replace with your OpenWeather API key // 🔹 Replace with your OpenWeather API key
const forecastContainer = document.getElementById("forecastContainer");
const cityInput = document.getElementById("cityInput");
const getWeatherBtn = document.getElementById("getWeatherBtn");

// 🌦 Fetch weather data
getWeatherBtn.addEventListener("click", async () => {
  const city = cityInput.value.trim();
  if (city === "") {
    alert("Please enter a city name!");
    return;
  }

  try {
    const geoResponse = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${city}&appid=${apiKey}`
    );
    const geoData = await geoResponse.json();
    if (!geoData.length) {
      alert("City not found!");
      return;
    }

    const { lat, lon } = geoData[0];

    const weatherResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    );
    const weatherData = await weatherResponse.json();

    // 🌞 Call the function to switch between Sun & Moon
    updateDayNightIcon(weatherData.city.timezone);

    displayForecast(weatherData);
  } catch (error) {
    console.error("Error fetching data:", error);
  }
});

// 🌍 Show 7-day weather
function displayForecast(data) {
  forecastContainer.innerHTML = "";
  const days = {};

  data.list.forEach((item) => {
    const date = item.dt_txt.split(" ")[0];
    if (!days[date]) days[date] = [];
    days[date].push(item);
  });

  let dayCount = 0;
  for (const [date, times] of Object.entries(days)) {
    if (dayCount >= 7) break;

    const dayCard = document.createElement("div");
    dayCard.classList.add("day-card");

    const dateTitle = document.createElement("h3");
    dateTitle.textContent = new Date(date).toDateString();
    dayCard.appendChild(dateTitle);

    times.forEach((timeData) => {
      const timeItem = document.createElement("div");
      timeItem.classList.add("time-item");

      const time = new Date(timeData.dt_txt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      const icon = timeData.weather[0].icon;
      const desc = timeData.weather[0].description;
      const temp = Math.round(timeData.main.temp);

      timeItem.innerHTML = `
        <div class="time">${time}</div>
        <img src="https://openweathermap.org/img/wn/${icon}.png" alt="${desc}">
        <div class="temp">${temp}°C</div>
        <div class="desc">${desc}</div>
      `;

      dayCard.appendChild(timeItem);
    });

    forecastContainer.appendChild(dayCard);
    dayCount++;
  }
}

// 🌞🌙 Change between day/night automatically
function updateDayNightIcon(cityTimezoneOffset) {
  const celestial = document.getElementById("celestial");
  if (!celestial) return;

  const currentUTCms = Date.now() + new Date().getTimezoneOffset() * 60000;
  const cityLocal = new Date(currentUTCms + cityTimezoneOffset * 1000);
  const hour = cityLocal.getHours();

  if (hour >= 6 && hour < 18) {
    celestial.className = "sun";
    document.body.style.background = "linear-gradient(135deg, #74ABE2, #5563DE)";
  } else {
    celestial.className = "moon";
    document.body.style.background = "linear-gradient(135deg, #0F2027, #203A43)";
  }
}

// 🌈 Gentle color transition (every 10s)
const colors = [
  "#001f3f", "#0074D9", "#7FDBFF", "#39CCCC", "#3D9970",
  "#2ECC40", "#FFDC00", "#FF851B", "#FF4136"
];
let index = 0;
setInterval(() => {
  document.body.style.background = `linear-gradient(135deg, ${colors[index]}, ${colors[(index + 1) % colors.length]})`;
  index = (index + 1) % colors.length;
}, 10000);