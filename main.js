const API_KEY = "7d8e226ec43da07117754c490d77af72";
const API_URL = "https://api.openweathermap.org/data/2.5/weather";

const form = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const searchButton = form.querySelector("button");
const message = document.querySelector("#message");
const weatherPanel = document.querySelector("#weather");

const icons = {
    clear: "images/clear.png",
    clouds: "images/clouds.png",
    drizzle: "images/drizzle.png",
    mist: "images/mist.png",
    rain: "images/rain.png",
    snow: "images/snow.png"
};

function showMessage(text, isError) {
    message.textContent = text;
    message.classList.toggle("is-error", isError);
}

function getWeatherIcon(condition) {
    const normalizedCondition = condition.toLowerCase();

    if (normalizedCondition === "clear") return icons.clear;
    if (normalizedCondition === "clouds") return icons.clouds;
    if (normalizedCondition === "drizzle") return icons.drizzle;
    if (normalizedCondition === "snow") return icons.snow;
    if (normalizedCondition === "rain" || normalizedCondition === "thunderstorm") {
        return icons.rain;
    }

    return icons.mist;
}

function renderWeather(data) {
    const condition = data.weather[0];
    const description = condition.description;
    const roundedTemperature = Math.round(data.main.temp);
    const windSpeedKmh = Math.round(data.wind.speed * 3.6);
    const cityName = data.sys.country
        ? `${data.name}, ${data.sys.country}`
        : data.name;

    document.querySelector("#weather-icon").src = getWeatherIcon(condition.main);
    document.querySelector("#weather-icon").alt = description;
    document.querySelector("#temperature").textContent = roundedTemperature;
    document.querySelector("#city").textContent = cityName;
    document.querySelector("#description").textContent =
        description.charAt(0).toLocaleUpperCase("de-DE") + description.slice(1);
    document.querySelector("#humidity").textContent = data.main.humidity;
    document.querySelector("#wind").textContent = windSpeedKmh;
    weatherPanel.hidden = false;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const city = cityInput.value.trim();
    if (!city) {
        showMessage("Bitte gib einen Städtenamen ein.", true);
        cityInput.focus();
        return;
    }

    const params = new URLSearchParams({
        q: city,
        appid: API_KEY,
        units: "metric",
        lang: "de"
    });

    weatherPanel.hidden = true;
    searchButton.disabled = true;
    showMessage("Wetterdaten werden geladen …", false);

    try {
        const response = await fetch(`${API_URL}?${params.toString()}`);

        if (response.status === 404) {
            throw new Error("Diese Stadt wurde nicht gefunden. Prüfe bitte die Schreibweise.");
        }
        if (response.status === 401) {
            throw new Error("Der API-Schlüssel ist ungültig. Prüfe den Schlüssel in main.js.");
        }
        if (response.status === 429) {
            throw new Error("Das API-Anfragelimit wurde erreicht. Bitte versuche es später erneut.");
        }
        if (!response.ok) {
            throw new Error("Die Wetterdaten konnten gerade nicht abgerufen werden.");
        }

        const data = await response.json();
        if (
            !data.main ||
            !Number.isFinite(data.main.temp) ||
            !Number.isFinite(data.main.humidity) ||
            !data.wind ||
            !Number.isFinite(data.wind.speed) ||
            !data.weather ||
            !data.weather[0] ||
            typeof data.weather[0].main !== "string" ||
            typeof data.weather[0].description !== "string"
        ) {
            throw new Error("Die Wetterdaten haben ein unerwartetes Format.");
        }

        renderWeather(data);
        showMessage("", false);
    } catch (error) {
        const errorMessage = error instanceof TypeError
            ? "Keine Verbindung zum Wetterdienst. Prüfe deine Internetverbindung."
            : error.message;
        showMessage(errorMessage, true);
    } finally {
        searchButton.disabled = false;
    }
});