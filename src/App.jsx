import { useState } from 'react';
import './App.css';

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forecast, setForecast] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  const API_KEY = '6b37b9789a7bb050652ccae856578183';

  // Helper to get background class based on weather
  const getWeatherBgClass = () => {
    if (!weather || !weather.weather) return '';
    const main = weather.weather[0].main.toLowerCase();
    if (main.includes('cloud')) return 'bg-cloudy';
    if (main.includes('rain')) return 'bg-rainy';
    if (main.includes('clear')) return 'bg-clear';
    if (main.includes('snow')) return 'bg-snowy';
    if (main.includes('thunder')) return 'bg-thunder';
    if (main.includes('mist') || main.includes('fog')) return 'bg-mist';
    return 'bg-default';
  };

  const fetchWeatherByCity = async (cityName) => {
    setLoading(true);
    setError('');
    setWeather(null);
    setForecast(null);
    try {
      // Fetch current weather
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        throw new Error('City not found');
      }
      const data = await response.json();
      setWeather(data);

      // Fetch 5-day forecast
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`
      );
      if (!forecastRes.ok) {
        throw new Error('Forecast not found');
      }
      const forecastData = await forecastRes.json();
      setForecast(forecastData);
    } catch (err) {
      setError(err.message || 'Error fetching weather');
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherByCoords = async (lat, lon) => {
    setLoading(true);
    setError('');
    setWeather(null);
    setForecast(null);
    try {
      // Fetch current weather
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        throw new Error('Location not found');
      }
      const data = await response.json();
      setWeather(data);

      // Fetch 5-day forecast
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      if (!forecastRes.ok) {
        throw new Error('Forecast not found');
      }
      const forecastData = await forecastRes.json();
      setForecast(forecastData);
    } catch (err) {
      setError(err.message || 'Error fetching weather');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!city) return;
    fetchWeatherByCity(city);
  };

  const handleCurrentLocation = (e) => {
    e.preventDefault();
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
      },
      (err) => {
        setLoading(false);
        setError('Unable to retrieve your location');
      }
    );
  };

  return (
    <div className={`weather-app${darkMode ? ' dark' : ''} ${getWeatherBgClass()}`}>
      <div className="top-bar">
        <div className="toggle-group">
          <label className="switch">
            <input type="checkbox" checked={darkMode} onChange={() => setDarkMode(!darkMode)} />
            <span className="slider"></span>
          </label>
          <span className="toggle-label">Dark Mode</span>
        </div>
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search for your preferred city..."
            value={city}
            onChange={e => setCity(e.target.value)}
          />
          <button type="button" className="location-btn" onClick={handleCurrentLocation}>Current Location</button>
        </form>
      </div>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      <div className="dashboard-grid">
        {/* Location/Time */}
        <div className="location-card">
          <div className="city-name">{weather?.name || '--'}</div>
          <div className="time-large">{weather ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</div>
          <div className="date-small">{weather ? new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }) : '--'}</div>
        </div>
        {/* Main Weather */}
        <div className="main-weather-card">
          <div className="main-temp-row">
            <span className="main-temp">{weather ? Math.round(weather.main.temp) : '--'}°C</span>
            <span className="feels-like">Feels like: {weather ? Math.round(weather.main.feels_like) : '--'}°C</span>
          </div>
          <div className="main-weather-row">
            {weather && weather.weather && (
              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
                alt={weather.weather[0].description}
                className="main-weather-icon"
              />
            )}
            <div className="main-condition">{weather ? weather.weather[0].main : '--'}</div>
          </div>
          <div className="main-info-row">
            <div className="info-block">Humidity<br /><span>{weather ? weather.main.humidity : '--'}%</span></div>
            <div className="info-block">Wind Speed<br /><span>{weather ? weather.wind.speed : '--'} m/s</span></div>
            <div className="info-block">Pressure<br /><span>{weather ? weather.main.pressure : '--'} hPa</span></div>
            <div className="info-block">UV<br /><span>--</span></div>
          </div>
          <div className="main-sun-row">
            <div>Sunrise<br /><span>{weather ? new Date(weather.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</span></div>
            <div>Sunset<br /><span>{weather ? new Date(weather.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</span></div>
          </div>
        </div>
        {/* 5-Day Forecast */}
        <div className="forecast-card">
          <div className="forecast-title">5 Days Forecast:</div>
          <div className="forecast-list-vertical">
            {forecast && forecast.list && forecast.list.filter(item => item.dt_txt.includes('12:00:00')).slice(0, 5).map(item => (
              <div className="forecast-row" key={item.dt}>
                <img
                  src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                  alt={item.weather[0].description}
                  className="forecast-icon"
                />
                <span className="forecast-temp">{Math.round(item.main.temp)}°C</span>
                <span className="forecast-date">{new Date(item.dt_txt).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              </div>
            ))}
          </div>
        </div>
        {/* Hourly Forecast */}
        <div className="hourly-card">
          <div className="forecast-title">Hourly Forecast:</div>
          <div className="forecast-list-horizontal">
            {forecast && forecast.list && forecast.list.slice(0, 6).map(item => (
              <div className="forecast-row" key={item.dt}>
                <span className="forecast-hour">{new Date(item.dt_txt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <img
                  src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                  alt={item.weather[0].description}
                  className="forecast-icon"
                />
                <span className="forecast-temp">{Math.round(item.main.temp)}°C</span>
                <span className="forecast-wind">{item.wind.speed}m/h</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;