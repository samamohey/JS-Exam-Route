// ارجو الرأفه فالدرجات كان صعب اوي و الله و طويل :(


// 1-SideBar
const navLinks = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');

navLinks.forEach((link, i) => {
    link.addEventListener('click', function (e) {
        e.preventDefault(); 

        const viewName = this.dataset.view; 

        
        navLinks.forEach(l => l.classList.remove('active'));
        this.classList.add('active');

       
        views.forEach(v => v.classList.remove('active'));
        document.getElementById(`${viewName}-view`).classList.add('active');

        
        document.getElementById('page-title').innerText =
            this.querySelector('span').innerText;

       

            // For Bonus: Update URL
      history.pushState({ view: viewName }, "", `#${viewName}`);

    });
});







// 2-Current Time
setInterval(() => {
  document.getElementById('current-datetime').innerText = new Date().toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true
  });
}, 1000);





// 3-DashBoard countries , cities
const countrySelect = document.getElementById("global-country");
const dashboardInfoSection = document.getElementById("dashboard-country-info");


// Show Country List , Sort them
window.addEventListener('DOMContentLoaded', countryList);
async function countryList() {
    try {
      showLoading("Fetching country details...");
        const response = await fetch("https://restcountries.com/v3.1/all?fields=name,cca2,flag");
        const countries = await response.json();
        
     
       countries.sort((a, b) => {
         if (a.name.common < b.name.common) return -1;
         if (a.name.common > b.name.common) return 1;
        return 0;
          });

        let options = '<option value="">Select Country</option>';
        countries.forEach(country => {
            options += `<option value="${country.cca2}">${country.flag} ${country.name.common}</option>`;
        });
        countrySelect.innerHTML = options;
    } catch (error) {
        console.error("Error fetching countries:", error);
    }
    finally {
    hideLoading(); 
  }
}




countrySelect.addEventListener("change", async (e) => {
    const countryCode = e.target.value;
    if (!countryCode) {
        console.log("Please select a country");
        return; 
    }

    await countryD(countryCode);

    const year = new Date().getFullYear();
    await loadHolidays(countryCode, year);
    await loadLongWeekends(year, countryCode);
    await loadEvents(countryCode, citySelect.value);

    if (currentCountryData && currentCountryData.latlng) {
        const [lat, lon] = currentCountryData.latlng;
        await getweather(lat, lon); 
    }
});





let currentCountryData = null;
const citySelect = document.getElementById("global-city");

async function countryD(code) {

  try {
    showLoading("Fetching country details...");
    const response = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
    const [data] = await response.json();

    currentCountryData = data;

    document.getElementById("selected-country-flag").src = data.flags.svg;
    document.getElementById("selected-country-name").innerText = data.name.common;

    await loadCities(code);

    if (data.latlng && data.latlng.length === 2) {
      const [lat, lon] = data.latlng;
      loadWeather(lat, lon);

     
      const cityName = data.capital && data.capital.length ? data.capital[0] : data.name.common;
      loadSunTimes(lat, lon, data.name.common, cityName);
    }

  } catch (error) {
    console.error("Error fetching country details:", error);
  }
  finally {
    hideLoading(); 
  }
}


// Loading Cities
async function loadCities(countryCode) {
  showLoading("Fetching country details...");
    try {
        const response = await fetch(`https://restcountries.com/v3.1/alpha/${countryCode}`);
        const [data] = await response.json();
        

        let cityOptions = '<option value="">Select City</option>';
        
        if (data.capital && data.capital.length > 0) {
            data.capital.forEach(city => {
                cityOptions += `<option value="${city}">${city}</option>`;
            });
        }
        
        citySelect.innerHTML = cityOptions;
    } catch (error) {
        citySelect.innerHTML = '<option value="">Select City</option>';
    }finally {
    hideLoading(); 
  }
}




// Explore Btn
document.getElementById('selected-destination').style.display = 'none';
document.getElementById('dashboard-country-info-section').style.display = 'none';

const exploreBtn = document.getElementById("global-search-btn");
exploreBtn.addEventListener("click", () => {
    if (currentCountryData) {
       
        document.getElementById('selected-destination').style.display = 'flex';
        document.getElementById('dashboard-country-info-section').style.display = 'block';
      
        updateDashboard(currentCountryData);
        
        const countryCode = countrySelect.value;
        const year = new Date().getFullYear();
        
        loadHolidays(countryCode, year);
        loadEvents(countryCode, citySelect.value);
        loadLongWeekends(year, countryCode);
        startLiveClock();
        
    } else {
        alert("Please select a country first!");
    }
     showToast(`Exploring ${currentCountryData.name.common}!`);
});



// Local Time for Each Country
 let timer;
function startLiveClock() {
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
        const capital = currentCountryData?.capital?.[0] || "UTC";
        const timeStr = new Date().toLocaleString('en-US', {
            timeZone: currentCountryData?.timezone_name || 'UTC', 
            hour: 'numeric',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
        const timeEl = document.getElementById('country-local-time');
        if (timeEl) timeEl.innerText = timeStr;
    }, 1000);
}



// Updating DashBoard
function updateDashboard(c) {
  const flagEl = document.querySelector(".dashboard-country-flag");
  if(flagEl) flagEl.src = c.flags?.svg ;

  const titleEl = document.querySelector(".dashboard-country-title h3");
  if(titleEl) titleEl.innerText = c.name?.common ;

  const officialEl = document.querySelector(".official-name");
  if(officialEl) officialEl.innerText = c.name?.official || "N/A";

  const regionEl = document.querySelector(".region");
  if(regionEl) {
    const continent = c.continents?.[0] || "N/A";
    const subregion = c.subregion || "";
    regionEl.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${continent} • ${subregion}`;
  }

  const values = document.querySelectorAll(".dashboard-country-detail .value");
  if(values.length) {
    if(values[0]) values[0].innerText = c.capital?.[0] || "N/A";
    if(values[1]) values[1].innerText = c.population?.toLocaleString() || "N/A";
    if(values[2]) values[2].innerText = c.area ? `${c.area.toLocaleString()} km²` : "N/A";
    if(values[3]) values[3].innerText = c.continents?.[0] || "N/A";
    if(values[4]) values[4].innerText = (c.idd?.root && c.idd?.suffixes?.[0]) ? c.idd.root + c.idd.suffixes[0] : "N/A";
    if(values[5]) values[5].innerText = c.car?.side ? c.car.side.charAt(0).toUpperCase() + c.car.side.slice(1) : "N/A";
    if(values[6]) values[6].innerText = c.startOfWeek ? c.startOfWeek.charAt(0).toUpperCase() + c.startOfWeek.slice(1) : "N/A";
  }

  const currencyHeader = Array.from(document.querySelectorAll('.dashboard-country-extra h4'))
    .find(el => el.textContent.includes('Currency'));
  if (currencyHeader && c.currencies) {
    const currency = Object.values(c.currencies)[0];
    currencyHeader.nextElementSibling.innerHTML = `<span class="extra-tag">${currency?.name || "N/A"} (${currency?.symbol || ""})</span>`;
  }


  const langHeader = Array.from(document.querySelectorAll('.dashboard-country-extra h4'))
    .find(el => el.textContent.includes('Languages'));
  if (langHeader && c.languages) {
    const langs = Object.values(c.languages).map(l => `<span class="extra-tag">${l}</span>`).join("");
    langHeader.nextElementSibling.innerHTML = langs;
  }

  const neighborsHeader = Array.from(document.querySelectorAll('.dashboard-country-extra h4'))
    .find(el => el.textContent.includes('Neighbors'));
  if (neighborsHeader) {
    if (Array.isArray(c.borders) && c.borders.length > 0) {
      neighborsHeader.nextElementSibling.innerHTML = c.borders
        .map(b => `<span class="extra-tag border-tag">${b}</span>`).join("");
    } else {
      neighborsHeader.nextElementSibling.innerHTML = '<span class="extra-tag">None</span>';
    }
  }

  const mapLink = document.querySelector(".btn-map-link");
  if(mapLink) mapLink.href = c.maps?.googleMaps || "#";
}




// 4- neighbors countries
document.addEventListener("click", async function (e) {
  if (e.target.classList.contains("border-tag")) {
    const code = e.target.innerText;

    countrySelect.value = code;

    await countryD(code);

    updateDashboard(currentCountryData);
  }
});




// 5-Holiday 
const holidaysContent = document.getElementById("holidays-content");
async function loadHolidays(countryCode, year = new Date().getFullYear()) {
    if (!countryCode) return;

    try {
        showLoading("Fetching Holiday details...");

        const response = await fetch(
            `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`
        );

        if (!response.ok) {
            holidaysContent.innerHTML = '<p>Unable to load holidays.</p>';
            return;
        }

       
        const text = await response.text();
        if (!text) {
            holidaysContent.innerHTML = '<p>No holidays found.</p>';
            return;
        }

        const holidays = JSON.parse(text);
        if (!Array.isArray(holidays) || holidays.length === 0) {
            holidaysContent.innerHTML = '<p>No holidays found.</p>';
            return;
        }

        holidaysContent.innerHTML = '';

        holidays.forEach(holiday => {
            const date = new Date(holiday.date);
            const day = date.getDate();
            const month = date.toLocaleString('en-US', { month: 'short' });
            const weekday = date.toLocaleString('en-US', { weekday: 'long' });

            holidaysContent.innerHTML += `
                <div class="holiday-card">
                    <div class="holiday-card-header">
                        <div class="holiday-date-box">
                            <span class="day">${day}</span>
                            <span class="month">${month}</span>
                        </div>
                        <button class="holiday-action-btn">
                            <i class="fa-regular fa-heart"></i>
                        </button>
                    </div>
                    <h3>${holiday.localName}</h3>
                    <p class="holiday-name">${holiday.name}</p>
                    <div class="holiday-card-footer">
                        <span class="holiday-day-badge">
                            <i class="fa-regular fa-calendar"></i> ${weekday}
                        </span>
                        <span class="holiday-type-badge">Public</span>
                    </div>
                </div>
            `;
        });

    } catch (error) {
        console.error("Error fetching holidays:", error);
        holidaysContent.innerHTML = '<p>Unable to load holidays.</p>';
    } finally {
        hideLoading();
    }
}







// Events
const eventsContent = document.getElementById("events-content");
async function loadEvents(countryCode, city) {
   showLoading("Fetching Events details...");
    if (!countryCode){
        eventsContent.innerHTML = '<p>Please select a country to view events.</p>';
        return;
    } 

    try {
        const url = city 
            ? `https://app.ticketmaster.com/discovery/v2/events.json?apikey=VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y&city=${encodeURIComponent(city)}&countryCode=${countryCode}&size=20`
            : `https://app.ticketmaster.com/discovery/v2/events.json?apikey=VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y&countryCode=${countryCode}&size=20`;

        const response = await fetch(url);

        if (!response.ok) {
              throw new Error("No data returned from API");
            eventsContent.innerHTML = '<p>Unable to load events.</p>';
            return;
        }

        const data = await response.json();

        eventsContent.innerHTML = '';

        if (!events || events.length === 0) {
            eventsContent.innerHTML = '<p>No events found.</p>';
            return;
        }

        const events = data._embedded.events;

        events.forEach(event => {
            const dateObj = new Date(event.dates.start.dateTime);
            const day = dateObj.getDate();
            const month = dateObj.toLocaleString('en-US', { month: 'short' });
            const weekday = dateObj.toLocaleString('en-US', { weekday: 'long' });
            const time = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            const image = event.images?.[0]?.url ;
            const venue = event._embedded.venues?.[0];
            const location = venue ? `${venue.name}, ${venue.city?.name || ''}` : 'Location Unknown';

            const eventHTML = `
            <div class="event-card">
              <div class="event-card-image">
                <img src="${image}" alt="${event.name}">
                <span class="event-card-category">${event.classifications?.[0]?.segment?.name || 'Event'}</span>
                <button class="event-card-save"><i class="fa-regular fa-heart"></i></button>
              </div>
              <div class="event-card-body">
                <h3>${event.name}</h3>
                <div class="event-card-info">
                  <div><i class="fa-regular fa-calendar"></i>${month} ${day}, ${dateObj.getFullYear()} at ${time}</div>
                  <div><i class="fa-solid fa-location-dot"></i>${location}</div>
                </div>
                <div class="event-card-footer">
                  <button class="btn-event"><i class="fa-regular fa-heart"></i> Save</button>
                  <a href="${event.url}" target="_blank" class="btn-buy-ticket"><i class="fa-solid fa-ticket"></i> Buy Tickets</a>
                </div>
              </div>
            </div>`;
            eventsContent.innerHTML += eventHTML;
        });

    } catch (error) {
        console.error("Error fetching events:", error);
        eventsContent.innerHTML = '<p>Unable to load events.</p>';
    }
    finally {
        hideLoading();
    }
}





// Currency Converter
const amountInput = document.getElementById("currency-amount");
const fromSelect = document.getElementById("currency-from");
const toSelect = document.getElementById("currency-to");
const convertBtn = document.getElementById("convert-btn");
const swapBtn = document.getElementById("swap-currencies-btn");
const resultBox = document.getElementById("currency-result");
const API_KEY = "9dd941aebbf7de3f3d563c6c"
async function convertCurrency() {
    const amount = amountInput.value;
    const from = fromSelect.value;
    const to = toSelect.value;

    try {
        showLoading("Fetching exchange rates...");
        const response = await fetch(
            `https://v6.exchangerate-api.com/v6/9dd941aebbf7de3f3d563c6c/pair/${from}/${to}/${amount}`
        );
        const data = await response.json();

        if (data.result === "success") {
           
            resultBox.innerHTML = `
                <div class="conversion-display">
                    <div class="conversion-from">
                        <span class="amount">${parseFloat(amount).toLocaleString()}</span>
                        <span class="currency-code">${from}</span>
                    </div>
                    <div class="conversion-equals">
                        <i class="fa-solid fa-equals"></i>
                    </div>
                    <div class="conversion-to">
                        <span class="amount">${data.conversion_result.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                        <span class="currency-code">${to}</span>
                    </div>
                </div>
                <div class="exchange-rate-info">
                    <p>1 ${from} = ${data.conversion_rate.toFixed(4)} ${to}</p>
                    <small>Last updated: ${new Date().toLocaleDateString()}</small>
                </div>
            `;
            showToast("Conversion updated!");
        } else {
            resultBox.innerHTML = "<p>Error  </p>";
        }
    } catch (error) {
        console.error("Currency error:", error);
        resultBox.innerHTML = "<p>Unable to connect to currency service.</p>";
    } finally {
        hideLoading();
    }
}


// swapping currencies
swapBtn.addEventListener("click", () => {
    const temp = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = temp;
    convertCurrency(); 
});



convertBtn.addEventListener("click", convertCurrency);
async function updateQuickConvert() {
    try {
        const response = await fetch(`https://v6.exchangerate-api.com/v6/9dd941aebbf7de3f3d563c6c/latest/USD`);
        const data = await response.json();
        if (data.result === "success") {
            const rates = data.conversion_rates;
            const cards = document.querySelectorAll(".popular-currency-card");
            cards.forEach(card => {
                const code = card.querySelector(".code").innerText;
                if (rates[code]) {
                    card.querySelector(".rate").innerText = rates[code].toFixed(4);
                }
            });
        }
    } catch (e) { console.error("Quick convert update failed", e); }
}

window.onload = updateQuickConvert;





// Long Weekend 
const lwContainer = document.getElementById("lw-content");

async function loadLongWeekends(year, countryCode) {
  lwContainer.innerHTML = "";

  try {
     showLoading("Fetching Holiday details...");
    const res = await fetch(
      `https://date.nager.at/api/v3/LongWeekend/${year}/${countryCode}`
    );
    const data = await res.json();

    data.forEach((weekend, index) => {
      const start = new Date(weekend.startDate);
      const end = new Date(weekend.endDate);

      const options = { month: "short", day: "numeric" };
      const startText = start.toLocaleDateString("en-US", options);
      const endText = end.toLocaleDateString("en-US", options);

      lwContainer.innerHTML += `
        <div class="lw-card">
          <div class="lw-card-header">
            <span class="lw-badge">
              <i class="fa-solid fa-calendar-days"></i>
              ${weekend.dayCount} Days
            </span>
            <button class="holiday-action-btn">
              <i class="fa-regular fa-heart"></i>
            </button>
          </div>

          <h3>Long Weekend #${index + 1}</h3>

          <div class="lw-dates">
            <i class="fa-regular fa-calendar"></i>
            ${startText} - ${endText}, ${year}
          </div>

          <div class="lw-info-box ${weekend.needBridgeDay ? "warning" : "success"}">
            <i class="fa-solid ${
              weekend.needBridgeDay ? "fa-info-circle" : "fa-check-circle"
            }"></i>
            ${
              weekend.needBridgeDay
                ? "Requires taking a bridge day off"
                : "No extra days off needed!"
            }
          </div>
        </div>
      `;
    });
  } catch (err) {
    lwContainer.innerHTML = "<p>Error loading long weekends</p>";
    console.error(err);
  }
  finally {
        hideLoading();
    }
}



// Weather 
async function getweather(lat, lon) {
 
  if (lat === undefined || lon === undefined) {
    console.log("Please select a city first");
    return;
  }

  try {
    showLoading("Fetching Weather details...");
   const responseee = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,is_day,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,uv_index&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto`);
    
    if (!responseee.ok) throw new Error("Error fetching weather data");

    const data = await responseee.json();
    console.log("weather:", data);
    
   
    displayweather(data);
  } catch (error) {
    console.error("Error fetching weather:", error);
  }
    finally {
        hideLoading();
    }
}

const weatherView =document.getElementById('weather-view')

function displayweather(data) {
    console.log("Weather Data:", data);

    const currentHour = new Date().getHours();
    
   
    const displayName = (typeof selectedCityName !== 'undefined' && selectedCityName) ? selectedCityName : data.timezone;

 
   let code = data.current.weather_code;
let heroStyle = "";

if (code === 0 || code === 1 ) {  
    heroStyle = "background: linear-gradient(135deg, #ff5500, #ff0000); color: white;";
} else if (code === 3 || code === 45 || code === 48 || code ===2) {
   heroStyle = "background: linear-gradient(135deg, #808080, #a9a9a9); color: white;";
} else if (data.current.temperature_2m <= 10) {
    heroStyle = "background: linear-gradient(135deg, #1e3c72, #2a5298); color: white;";
} else {
    heroStyle = "background: linear-gradient(135deg, #ff9900, #ff5500); color: white;";
}



   let cartona = `
<div class="view-header-card gradient-blue">
  <div class="view-header-icon">
    <i class="${getWeatherIcon(code)}"></i>
  </div>
  <div class="view-header-content">
    <h2>Weather Forecast</h2>
    <p>Current weather and 7-day forecast for ${displayName}</p>
  </div>
  <div class="view-header-selection">
    <div class="current-selection-badge">
      <span><i class="fa-solid fa-location-arrow"></i></span>
      <span class="selection-city">${displayName}</span>
    </div>
  </div>
</div>

<div id="weather-content" class="weather-layout">

  <div class="weather-hero-card" style="${heroStyle} padding: 20px; border-radius: 20px; display: flex; flex-direction: column; justify-content: space-between;">
    <div class="weather-location">
      <i class="fa-solid fa-location-dot"></i>
      <span>${displayName}</span>
      <span class="weather-time">
        ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      </span>
    </div>

    <div class="weather-hero-main">
      <div class="weather-hero-left">
        <div class="weather-hero-icon">
          <i class="${getWeatherIcon(code)}"></i>
        </div>
        <div class="weather-hero-temp">
          <span class="temp-value">${Math.round(data.current.temperature_2m)}</span>
          <span class="temp-unit">°C</span>
        </div>
      </div>

      <div class="weather-hero-right">
        <div class="weather-condition">
          Weather Code: ${data.current.weather_code}
        </div>
        <div class="weather-feels">
          Feels like ${Math.round(data.current.apparent_temperature)}°C
        </div>
        <div class="weather-high-low">
          <span class="high">
            <i class="fa-solid fa-arrow-up"></i>
            ${Math.round(data.daily.temperature_2m_max[0])}°
          </span>
          <span class="low">
            <i class="fa-solid fa-arrow-down"></i>
            ${Math.round(data.daily.temperature_2m_min[0])}°
          </span>
        </div>
      </div>
    </div>
  </div>

  <div class="weather-details-grid">
    <div class="weather-detail-card">
      <div class="detail-icon humidity"><i class="fa-solid fa-droplet"></i></div>
      <div class="detail-info"><span class="detail-label">Humidity</span><span class="detail-value">${data.current.relative_humidity_2m}%</span></div>
    </div>
    <div class="weather-detail-card">
      <div class="detail-icon wind"><i class="fa-solid fa-wind"></i></div>
      <div class="detail-info"><span class="detail-label">Wind</span><span class="detail-value">${data.current.wind_speed_10m} km/h</span></div>
    </div>
    <div class="weather-detail-card">
      <div class="detail-icon uv"><i class="fa-solid fa-sun"></i></div>
      <div class="detail-info"><span class="detail-label">UV Index</span><span class="detail-value">${data.current.uv_index.toFixed(1)}</span></div>
    </div>
    <div class="weather-detail-card">
      <div class="detail-icon precip"><i class="fa-solid fa-cloud-rain"></i></div>
      <div class="detail-info"><span class="detail-label">Rain Chance</span><span class="detail-value">${data.daily.precipitation_probability_max[0]}%</span></div>
    </div>
  </div>

  <div class="weather-section">
    <h3 class="weather-section-title">
      <i class="fa-solid fa-clock"></i> 24-Hour Forecast
    </h3>

    <div class="hourly-scroll">
      ${(() => {
        let hourlyHTML = "";
        for (let i = currentHour; i < currentHour + 24; i++) {
          if (!data.hourly.time[i]) break;
          let timeStr = new Date(data.hourly.time[i]).toLocaleTimeString('en-US', {hour: 'numeric', hour12: true});
          if (i === currentHour) timeStr = "Now";
          hourlyHTML += `
            <div class="hourly-item ${i === currentHour ? "now" : ""}">
              <span class="hourly-time">${timeStr}</span>
              <div class="hourly-icon">
                <i class="${getWeatherIcon(data.hourly.weather_code[i])}"></i>
              </div>
              <span class="hourly-temp">${Math.round(data.hourly.temperature_2m[i])}°</span>
            </div>
          `;
        }
        return hourlyHTML;
      })()}
    </div>
  </div>

  <div class="weather-section">
    <h3 class="weather-section-title">
      <i class="fa-solid fa-calendar-week"></i> 7-Day Forecast
    </h3>

    <div class="forecast-list">
      ${data.daily.time.map((day, i) => `
        <div class="forecast-day ${i === 0 ? "today" : ""}">
          <div class="forecast-day-name">
            <span class="day-label">
              ${i === 0 ? "Today" : new Date(day).toLocaleDateString("en-US", { weekday: "short" })}
            </span>
            <span class="day-date">
              ${new Date(day).toLocaleDateString("en-US", { day: "numeric", month: "short" })}
            </span>
          </div>

          <div class="forecast-icon">
            <i class="${getWeatherIcon(data.daily.weather_code[i])}"></i>
          </div>

          <div class="forecast-temps">
            <span class="temp-max">${Math.round(data.daily.temperature_2m_max[i])}°</span>
            <span class="temp-min">${Math.round(data.daily.temperature_2m_min[i])}°</span>
          </div>

          <div class="forecast-precip">
            ${data.daily.precipitation_probability_max[i] > 0
              ? `<i class="fa-solid fa-droplet"></i> <span>${data.daily.precipitation_probability_max[i]}%</span>`
              : ""}
          </div>
        </div>
      `).join("")}
    </div>
  </div>

</div>
`;

    weatherView.innerHTML = cartona;
}





// SunRise 
const dawnEl = document.querySelector(".sun-time-card.dawn .time");
const sunriseEl = document.querySelector(".sun-time-card.sunrise .time");
const noonEl = document.querySelector(".sun-time-card.noon .time");
const sunsetEl = document.querySelector(".sun-time-card.sunset .time");
const duskEl = document.querySelector(".sun-time-card.dusk .time");
const dayLengthEl = document.querySelector(".sun-time-card.daylight .time");
const daylightBar = document.querySelector(".day-progress-fill");
const statValues = document.querySelectorAll(".day-length-stats .day-stat .value");

const dateEl = document.querySelector(".sun-date-display .date");
const dayEl = document.querySelector(".sun-date-display .day");

async function loadSunTimes(lat, lon) {
  const res = await fetch(
    `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&formatted=0`
  );

  const data = await res.json();
  const r = data.results;

  const formatTime = (t) =>
    new Date(t).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });


  dawnEl.innerText  = formatTime(r.civil_twilight_begin);
  sunriseEl.innerText  = formatTime(r.sunrise);
  noonEl.innerText  = formatTime(r.solar_noon);
  sunsetEl.innerText  = formatTime(r.sunset);
  duskEl.innerText  = formatTime(r.civil_twilight_end);


  const daylightSeconds = r.day_length;
  const totalSeconds = 24*60*60;
  const darknessSeconds = totalSeconds - daylightSeconds;

  const dh = Math.floor(daylightSeconds / 3600);
  const dm = Math.floor((daylightSeconds % 3600) / 60);

  const kh = Math.floor(darknessSeconds / 3600);
  const km = Math.floor((darknessSeconds % 3600) / 60);

  dayLengthEl.textContent = `${dh}h ${dm}m`;

  const percent = ((daylightSeconds / totalSeconds) * 100).toFixed(1);

  statValues[0].textContent = `${dh}h ${dm}m`; 
  statValues[1].textContent = `${percent}%`;  
  statValues[2].textContent = `${kh}h ${km}m`;

  daylightBar.style.width = `${percent}%`;

  const today = new Date(r.sunrise);
  dateEl.textContent = today.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  dayEl.textContent = today.toLocaleDateString("en-US", { weekday: "long" });
}









// crud Part(save)
let savedPlans = JSON.parse(localStorage.getItem("savedPlans")) || [];

const filterButtons = document.querySelectorAll(".plan-filter");
filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
     
        filterButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
       
        const filterValue = btn.getAttribute("data-filter");
        displaySavedPlans(filterValue);
    });
});


function displaySavedPlans(filterType = "all") {
    const plansContent = document.getElementById("plans-content");
    

    let filteredPlans = savedPlans;
    if (filterType !== "all") {
        filteredPlans = savedPlans.filter(p => p.type === filterType);
    }

 
    if (filteredPlans.length === 0) {
        plansContent.innerHTML = `
            <div class="empty-state"> 
                <div class="empty-icon"><i class="fa-solid fa-heart-crack"></i></div>
                <h3>No ${filterType !== 'all' ? filterType : ''} Plans Found</h3>
                <p>Start exploring and save items you like!</p>
            </div>`;
        updateFilterCounts();
        return;
    }


    plansContent.innerHTML = filteredPlans.map(plan => `
        <div class="plan-card-item">
            <div class="plan-badge ${plan.type}">${plan.type.toUpperCase()}</div>
            <div class="plan-card-body">
                <h3>${plan.title}</h3>
                <div class="plan-meta">
                    <i class="fa-regular fa-calendar"></i>
                    <span>${plan.dates}</span>
                </div>
                <div class="plan-meta">
                    <i class="fa-solid fa-circle-info"></i>
                    <span>${plan.title} details</span>
                </div>
                <button class="btn-remove-plan" onclick="confirmDeletePlan(${plan.id})">
                    <i class="fa-solid fa-trash"></i> Remove
                </button>
            </div>
        </div>
    `).join('');

    updateFilterCounts();
}



window.deletePlan = function(id) {
    savedPlans = savedPlans.filter(p => p.id !== id);
    localStorage.setItem("savedPlans", JSON.stringify(savedPlans));
    const currentFilter = document.querySelector(".plan-filter.active").getAttribute("data-filter");
    displaySavedPlans(currentFilter);
};




window.confirmDeletePlan = function(id) {
  openModal(`
    <div class="confirm-modal-content">
      <div class="modal-icon-warning">
        <i class="fa-solid fa-trash"></i>
      </div>
      <h2>Delete This Plan?</h2>
      <p>Are you sure you want to delete this plan? This action cannot be undone.</p>

      <div class="modal-actions">
        <button class="btn-confirm-delete" onclick="deletePlanConfirmed(${id})">
          Yes, delete
        </button>
        <button class="btn-cancel-modal" onclick="closeModal()">
          Cancel
        </button>
      </div>
    </div>
  `);
};




window.deletePlanConfirmed = function(id) {
  deletePlan(id);     
  closeModal();      
  showToast("Plan deleted successfully!");
};




function updateFilterCounts() {
   
    const statSavedEl = document.getElementById("stat-saved");
    if (statSavedEl) {
        statSavedEl.innerText = savedPlans.length;
    }

    
    const filterAll = document.getElementById("filter-all-count");
    const filterHoliday = document.getElementById("filter-holiday-count");
    const filterEvent = document.getElementById("filter-event-count");
    const filterLW = document.getElementById("filter-lw-count");

    if (filterAll) filterAll.innerText = savedPlans.length;
    if (filterHoliday) filterHoliday.innerText = savedPlans.filter(p => p.type === "holiday").length;
    if (filterEvent) filterEvent.innerText = savedPlans.filter(p => p.type === "event").length;
    if (filterLW) filterLW.innerText = savedPlans.filter(p => p.type === "longweekend").length;
}


window.closeModal = function() {
    const modalOverlay = document.getElementById("modal-overlay");
    if (modalOverlay) {
        modalOverlay.classList.add("hidden");
        modalOverlay.style.display = "none";
    }
};


document.getElementById("clear-all-plans-btn").addEventListener("click", () => {
 
 if (savedPlans.length === 0) {
        openModal(`
        <div class="confirm-modal-content" style="text-align:center; padding: 20px;">
            <div class="modal-icon-info"><i class="fa-solid fa-circle-info" style="color: #3498db; font-size: 60px;"></i></div>
            <h2 style="margin-top: 15px;">No Plans</h2>
            <p>There are no saved plans to clear.</p>
            <button class="btn-cancel-modal" onclick="closeModal()" style="margin-top: 20px; background: #3498db; color: white; border: none; padding: 10px 25px; border-radius: 5px; cursor: pointer;">OK</button>
        </div>`);
        return;
    }

    openModal(`
    <div class="confirm-modal-content">
        <div class="modal-icon-warning"><i class="fa-solid fa-exclamation"></i></div>
        <h2>Clear All Plans?</h2>
        <p>This will permanently delete all your saved plans. This action cannot be undone!</p>
        
        <div class="modal-actions">
            <button class="btn-confirm-delete" onclick="confirmClearAll()">Yes, clear all!</button>
            <button class="btn-cancel-modal" onclick="closeModal()">Cancel</button>
        </div>
    </div>
    `);
});


window.confirmClearAll = function() {
    savedPlans = [];
    localStorage.removeItem("savedPlans");
    displaySavedPlans();
    
    
    modalBody.innerHTML = `
    <div class="confirm-modal-content" style="text-align:center;">
        <div class="modal-icon-success" style="color:#28a745; font-size:50px;"><i class="fa-solid fa-circle-check"></i></div>
        <h2>Deleted!</h2>
        <p>All your plans have been cleared successfully.</p>
        <button class="btn-cancel-modal" onclick="closeModal()">Close</button>
    </div>`;
};

displaySavedPlans();




document.addEventListener("click", (e) => {
    
    
    if (e.target.closest(".holiday-action-btn") && e.target.closest(".holiday-card")) {
        const card = e.target.closest(".holiday-card");
        const plan = {
            id: Date.now(),
            title: card.querySelector("h3").innerText,
           dates: card.querySelector(".holiday-date-box").innerText.replaceAll('\n', ' '),
            type: "holiday"
        };
        saveToLocalStorage(plan);

    }

    
    if (e.target.closest(".holiday-action-btn") && e.target.closest(".lw-card")) {
        const card = e.target.closest(".lw-card");
        const plan = {
            id: Date.now(),
            title: card.querySelector("h3").innerText,
            dates: card.querySelector(".lw-dates").innerText.trim(),
            type: "longweekend"
        };
        saveToLocalStorage(plan);
    }

    if (e.target.closest(".event-card-save") || e.target.closest(".btn-event")) {
        const card = e.target.closest(".event-card");
        if (!card) return;
        
        const plan = {
            id: Date.now(),
            title: card.querySelector("h3").innerText,
            dates: card.querySelector(".event-card-info div").innerText.trim(),
            type: "event"
        };
        saveToLocalStorage(plan);
    }
});





function saveToLocalStorage(plan) {
   
   let isExist = false;
  for (let i = 0; i < savedPlans.length; i++) {
    if (savedPlans[i].title === plan.title && savedPlans[i].dates === plan.dates) {
        isExist = true;
        break; 
    }
}
    
    if (!isExist) {
        savedPlans.push(plan);
        localStorage.setItem("savedPlans", JSON.stringify(savedPlans));
        displaySavedPlans(); 

      showToast("Saved to My Plans!" );
    } else {
        showToast("Already Saved !"  , "info" );
    }
}





// Loading Overlay

const loadingOverlay = document.getElementById("loading-overlay");
const loadingText = document.getElementById("loading-text");

function showLoading(text = "Loading...") {
  if (!loadingOverlay) return;
  loadingText.innerText = text;
  loadingOverlay.classList.remove("hidden");
}


function hideLoading() {
  if (!loadingOverlay) return;
  loadingOverlay.classList.add("hidden");
}




// Toast 

const toastContainer = document.getElementById("toast-container");

function showToast(message, type = "success", duration = 1000) {
  if (!toastContainer) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${message}</span>
    <button class="toast-close">&times;</button>
  `;

  toastContainer.appendChild(toast);

  toast.querySelector(".toast-close").onclick = () => toast.remove();

  setTimeout(() => {
    toast.classList.add("hide");
    setTimeout(() => toast.remove(), 300);
  }, duration);
}





// Modal

const modalOverlay = document.getElementById("modal-overlay");
const modalBody = document.getElementById("modal-body");

function openModal(contentHTML) {
  if (!modalOverlay || !modalBody) return;
  modalBody.innerHTML = contentHTML;
  modalOverlay.classList.remove("hidden");
}



function getWeatherIcon(code) {
    const icons = {
        0: "fa-solid fa-sun",
        1: "fa-solid fa-cloud-sun",
        2: "fa-solid fa-cloud-sun",
        3: "fa-solid fa-cloud",
        45: "fa-solid fa-smog",
        61: "fa-solid fa-cloud-rain",
        95: "fa-solid fa-bolt"
    };
    return icons[code] || "fa-solid fa-cloud";
}



updateFilterCounts();

