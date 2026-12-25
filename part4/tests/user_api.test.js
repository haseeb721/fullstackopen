const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const bcrypt = require('bcrypt')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

beforeEach(async () => {
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('sekret', 10)
  const user = new User({ username: 'root', name: 'Superuser', passwordHash })
  await user.save()
})

describe('user creation', () => {
  test('succeeds with a fresh username', async () => {
    const usersAtStart = await helper.usersInDb()

    const newUser = {
      username: 'mluukkai',
      name: 'Matti Luukkainen',
      password: 'strongpassword',
    }

    await api
      .post('/api/users')
      .send(newUser)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1)

    const usernames = usersAtEnd.map((u) => u.username)
    assert.ok(usernames.includes(newUser.username))
  })

  test('fails with 400 if username is already taken', async () => {
    const usersAtStart = await helper.usersInDb()

    const duplicate = {
      username: 'root',
      name: 'Duplicate Root',
      password: 'validpassword',
    }

    const result = await api
      .post('/api/users')
      .send(duplicate)
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert.ok(result.body.error.includes('expected username to be unique'))

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('fails with 400 if username is shorter than 3 characters', async () => {
    const usersAtStart = await helper.usersInDb()

    const shortUser = {
      username: 'ab',
      name: 'Short Name',
      password: 'validpassword',
    }

    await api
      .post('/api/users')
      .send(shortUser)
      .expect(400)

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('fails with 400 if password is shorter than 3 characters', async () => {
    const usersAtStart = await helper.usersInDb()

    const shortPass = {
      username: 'validuser',
      name: 'Valid User',
      password: 'pw',
    }

    await api
      .post('/api/users')
      .send(shortPass)
      .expect(400)

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })
})

after(async () => {
  await mongoose.connection.close()
})
