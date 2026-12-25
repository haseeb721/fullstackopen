import { useState, useEffect } from 'react'
import weatherService from '../services/weather'

const Weather = ({ capital, latlng }) => {
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    if (!capital || !import.meta.env.VITE_SOME_KEY) {
      return
    }

    weatherService
      .getWeather(capital, latlng)
      .then(data => setWeather(data))
      .catch(error => console.log('could not fetch weather', error.message))
  }, [capital, latlng])

  if (!capital) {
    return null
  }

  if (!import.meta.env.VITE_SOME_KEY) {
    return (
      <div>
        <h3>Weather in {capital}</h3>
        <p>No weather API key set (VITE_SOME_KEY).</p>
      </div>
    )
  }

  if (!weather) {
    return null
  }

  const icon = weather.weather[0].icon

  return (
    <div>
      <h3>Weather in {capital}</h3>
      <p>temperature {weather.main.temp} Celsius</p>
      <img
        src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
        alt={weather.weather[0].description}
      />
      <p>wind {weather.wind.speed} m/s</p>
    </div>
  )
}

const Country = ({ country }) => {
  const capital = country.capital ? country.capital[0] : null
  const languages = country.languages ? Object.values(country.languages) : []
  const latlng = country.capitalInfo ? country.capitalInfo.latlng : null

  return (
    <div>
      <h1>{country.name.common}</h1>
      {capital && <p>capital {capital}</p>}
      <p>area {country.area}</p>

      <h3>languages:</h3>
      <ul>
        {languages.map(language =>
          <li key={language}>{language}</li>
        )}
      </ul>

      <img
        className="flag"
        src={country.flags.png}
        alt={country.flags.alt || `flag of ${country.name.common}`}
        width="160"
      />

      <Weather key={country.cca3} capital={capital} latlng={latlng} />
    </div>
  )
}

export default Country
