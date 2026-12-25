import { useState, useEffect } from 'react'
import Filter from './components/Filter'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import Notification from './components/Notification'
import personService from './services/persons'

// picks a readable message out of an axios error
const errorText = (error, fallback) => {
  if (error.response && error.response.data && error.response.data.error) {
    return error.response.data.error
  }
  if (!error.response) {
    return 'Could not connect to the server, please try again later'
  }
  return fallback
}

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  useEffect(() => {
    personService
      .getAll()
      .then(initialPersons => {
        setPersons(initialPersons)
      })
      .catch(error => {
        notify(errorText(error, 'Could not load the phonebook from the server'), 'error')
      })
  }, [])

  const addPerson = (event) => {
    event.preventDefault()

    const name = newName.trim()
    if (name === '') {
      return
    }

    const existing = persons.find(p => p.name.toLowerCase() === name.toLowerCase())

    if (existing) {
      const ok = window.confirm(
        `${existing.name} is already added to phonebook, replace the old number with a new one?`
      )
      if (!ok) {
        return
      }

      const changedPerson = { ...existing, number: newNumber }

      personService
        .update(existing.id, changedPerson)
        .then(returnedPerson => {
          setPersons(persons.map(p => p.id !== existing.id ? p : returnedPerson))
          setNewName('')
          setNewNumber('')
          notify(`Updated ${returnedPerson.name}`)
        })
        .catch(error => {
          if (error.response && error.response.status === 404) {
            notify(
              `Information of ${existing.name} has already been removed from server`,
              'error'
            )
            setPersons(persons.filter(p => p.id !== existing.id))
            return
          }
          notify(errorText(error, `Could not update ${existing.name}`), 'error')
        })
      return
    }

    const personObject = {
      name: name,
      number: newNumber
    }

    personService
      .create(personObject)
      .then(returnedPerson => {
        setPersons(persons.concat(returnedPerson))
        setNewName('')
        setNewNumber('')
        notify(`Added ${returnedPerson.name}`)
      })
      .catch(error => {
        notify(errorText(error, `Could not add ${name}`), 'error')
      })
  }

  const deletePerson = (person) => {
    if (!window.confirm(`Delete ${person.name}?`)) {
      return
    }

    personService
      .remove(person.id)
      .then(() => {
        setPersons(persons.filter(p => p.id !== person.id))
        notify(`Deleted ${person.name}`)
      })
      .catch(error => {
        if (error.response && error.response.status === 404) {
          notify(
            `Information of ${person.name} has already been removed from server`,
            'error'
          )
          setPersons(persons.filter(p => p.id !== person.id))
          return
        }
        notify(errorText(error, `Could not delete ${person.name}`), 'error')
      })
  }

  const personsToShow = persons.filter(person =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>

      <Notification notification={notification} />

      <Filter value={filter} onChange={(event) => setFilter(event.target.value)} />

      <h3>Add a new</h3>

      <PersonForm
        onSubmit={addPerson}
        newName={newName}
        onNameChange={(event) => setNewName(event.target.value)}
        newNumber={newNumber}
        onNumberChange={(event) => setNewNumber(event.target.value)}
      />

      <h3>Numbers</h3>

      <Persons persons={personsToShow} onDelete={deletePerson} />
    </div>
  )
}

export default App
