const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

let token = null
let userId = null

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('secretpass', 10)
  const user = new User({ username: 'root', name: 'Root User', passwordHash })
  const savedUser = await user.save()
  userId = savedUser._id

  token = jwt.sign(
    { username: savedUser.username, id: savedUser._id },
    process.env.SECRET
  )

  const blogObjects = helper.initialBlogs.map(
    (blog) => new Blog({ ...blog, user: userId })
  )
  const savedBlogs = await Promise.all(blogObjects.map((b) => b.save()))
  savedUser.blogs = savedBlogs.map((b) => b._id)
  await savedUser.save()
})

describe('fetching blogs', () => {
  test('blogs are returned as json with the expected count', async () => {
    const response = await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  test('unique identifier property of blog posts is named id', async () => {
    const response = await api.get('/api/blogs')
    for (const blog of response.body) {
      assert.ok(blog.id)
      assert.strictEqual(blog._id, undefined)
    }
  })
})

describe('creating a blog', () => {
  test('succeeds with valid data and a valid token', async () => {
    const newBlog = {
      title: 'Async/Await in Express 5',
      author: 'Jane Doe',
      url: 'https://example.com/express5',
      likes: 11,
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)

    const titles = blogsAtEnd.map((b) => b.title)
    assert.ok(titles.includes('Async/Await in Express 5'))
  })

  test('defaults likes to 0 when missing from request', async () => {
    const newBlog = {
      title: 'No Likes Field Yet',
      author: 'John Smith',
      url: 'https://example.com/no-likes',
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    assert.strictEqual(response.body.likes, 0)
  })

  test('fails with 400 if title or url is missing', async () => {
    const missingTitle = { author: 'Anon', url: 'https://example.com/a' }
    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(missingTitle)
      .expect(400)

    const missingUrl = { title: 'No URL', author: 'Anon' }
    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(missingUrl)
      .expect(400)
  })

  test('fails with 401 if token is not provided', async () => {
    const newBlog = {
      title: 'Unauthorized Post',
      author: 'Nobody',
      url: 'https://example.com/unauth',
      likes: 1,
    }

    await api
      .post('/api/blogs')
      .send(newBlog)
      .expect(401)
  })
})

describe('deleting a blog', () => {
  test('succeeds with 204 when deleted by its creator', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length - 1)

    const ids = blogsAtEnd.map((b) => b.id)
    assert.ok(!ids.includes(blogToDelete.id))
  })

  test('fails with 401 when another user tries to delete it', async () => {
    const passwordHash = await bcrypt.hash('otherpass', 10)
    const otherUser = await new User({
      username: 'other',
      name: 'Other User',
      passwordHash,
    }).save()

    const otherToken = jwt.sign(
      { username: otherUser.username, id: otherUser._id },
      process.env.SECRET
    )

    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })
})

describe('updating a blog', () => {
  test('updates the number of likes for an existing blog when logged in', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const target = blogsAtStart[0]

    const updated = {
      title: target.title,
      author: target.author,
      url: target.url,
      likes: target.likes + 5,
    }

    const response = await api
      .put(`/api/blogs/${target.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updated)
      .expect(200)

    assert.strictEqual(response.body.likes, target.likes + 5)
  })

  test('does not change the creator even if the request tries to set another user', async () => {
    const passwordHash = await bcrypt.hash('otherpass', 10)
    const otherUser = await new User({
      username: 'someone',
      name: 'Some One',
      passwordHash,
    }).save()

    const blogsAtStart = await helper.blogsInDb()
    const target = blogsAtStart[0]

    const response = await api
      .put(`/api/blogs/${target.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ likes: target.likes + 1, user: otherUser._id.toString() })
      .expect(200)

    assert.strictEqual(response.body.user.id, userId.toString())
    assert.strictEqual(response.body.title, target.title)
  })

  test('fails with 400 if likes is not a valid number', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const target = blogsAtStart[0]

    await api
      .put(`/api/blogs/${target.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ likes: -3 })
      .expect(400)
  })

  test('fails with 401 if token is not provided', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const target = blogsAtStart[0]

    await api
      .put(`/api/blogs/${target.id}`)
      .send({ likes: target.likes + 5 })
      .expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    const unchanged = blogsAtEnd.find((b) => b.id === target.id)
    assert.strictEqual(unchanged.likes, target.likes)
  })
})

after(async () => {
  await mongoose.connection.close()
})
