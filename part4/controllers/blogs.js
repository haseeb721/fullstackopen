const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const { userExtractor } = require('../utils/middleware')

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })
  response.json(blogs)
})

blogsRouter.post('/', userExtractor, async (request, response) => {
  const { title, author, url, likes } = request.body
  const user = request.user

  if (!title || !url) {
    return response.status(400).json({ error: 'title and url are required' })
  }

  const blog = new Blog({
    title,
    author,
    url,
    likes: likes ?? 0,
    user: user._id,
  })

  const savedBlog = await blog.save()
  user.blogs = user.blogs.concat(savedBlog._id)
  await user.save()

  const populatedBlog = await savedBlog.populate('user', { username: 1, name: 1 })
  response.status(201).json(populatedBlog)
})

blogsRouter.delete('/:id', userExtractor, async (request, response) => {
  const user = request.user
  const blog = await Blog.findById(request.params.id)

  if (!blog) {
    return response.status(404).json({ error: 'blog not found' })
  }

  if (blog.user.toString() !== user._id.toString()) {
    return response.status(401).json({ error: 'only the creator can delete a blog' })
  }

  await Blog.findByIdAndDelete(request.params.id)
  user.blogs = user.blogs.filter((b) => b.toString() !== request.params.id)
  await user.save()

  response.status(204).end()
})

blogsRouter.put('/:id', userExtractor, async (request, response) => {
  const { title, author, url, likes } = request.body

  const blog = await Blog.findById(request.params.id)
  if (!blog) {
    return response.status(404).json({ error: 'blog not found' })
  }

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      return response.status(400).json({ error: 'title cannot be empty' })
    }
    blog.title = title
  }

  if (url !== undefined) {
    if (typeof url !== 'string' || url.trim() === '') {
      return response.status(400).json({ error: 'url cannot be empty' })
    }
    blog.url = url
  }

  if (author !== undefined) {
    blog.author = author
  }

  if (likes !== undefined) {
    if (!Number.isInteger(likes) || likes < 0) {
      return response.status(400).json({ error: 'likes must be a non-negative integer' })
    }
    blog.likes = likes
  }

  // the user field from the request is ignored, so the original creator stays
  const updatedBlog = await blog.save()
  const populatedBlog = await updatedBlog.populate('user', { username: 1, name: 1 })
  response.json(populatedBlog)
})

module.exports = blogsRouter









































































