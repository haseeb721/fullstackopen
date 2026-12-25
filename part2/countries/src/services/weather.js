import axios from 'axios'

const apiKey = import.meta.env.VITE_SOME_KEY

// latlng is [lat, lon] from the country's capitalInfo when available
const getWeather = (capital, latlng) => {
  const params = latlng
    ? { lat: latlng[0], lon: latlng[1] }
    : { q: capital }

  const request = axios.get('https://api.openweathermap.org/data/2.5/weather', {
    params: { ...params, units: 'metric', appid: apiKey }
  })
  return request.then(response => response.data)
}

export default { getWeather }
