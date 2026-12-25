import { useState, useEffect } from 'react'
import countryService from './services/countries'
import Country from './components/Country'

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    countryService
      .getAll()
      .then(allCountries => {
        setCountries(allCountries)
      })
  }, [])

  const handleQueryChange = (event) => {
    setQuery(event.target.value)
    setSelected(null)
  }

  const matches = query.trim() === ''
    ? []
    : countries.filter(country =>
        country.name.common.toLowerCase().includes(query.trim().toLowerCase())
      )

  // a country picked with the show button, or the only match
  const countryToShow = selected || (matches.length === 1 ? matches[0] : null)

  return (
    <div>
      <div>
        find countries <input value={query} onChange={handleQueryChange} />
      </div>

      {countryToShow ? (
        <Country country={countryToShow} />
      ) : matches.length > 10 ? (
        <p>Too many matches, specify another filter</p>
      ) : (
        matches.map(country =>
          <div key={country.cca3} className="country-row">
            {country.name.common}
            <button onClick={() => setSelected(country)}>show</button>
          </div>
        )
      )}
    </div>
  )
}

export default App
