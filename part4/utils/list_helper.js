const dummy = () => {
  return 1
}

const totalLikes = (blogs) => {
  return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const fav = blogs.reduce((best, current) => (
    current.likes > best.likes ? current : best
  ))

  return {
    title: fav.title,
    author: fav.author,
    likes: fav.likes,
  }
}

const mostBlogs = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const counts = {}
  for (const blog of blogs) {
    counts[blog.author] = (counts[blog.author] || 0) + 1
  }

  let topAuthor = null
  let maxCount = 0
  for (const [author, count] of Object.entries(counts)) {
    if (count > maxCount) {
      topAuthor = author
      maxCount = count
    }
  }

  return {
    author: topAuthor,
    blogs: maxCount,
  }
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const likeTotals = {}
  for (const blog of blogs) {
    likeTotals[blog.author] = (likeTotals[blog.author] || 0) + blog.likes
  }

  let topAuthor = null
  let maxLikes = -1
  for (const [author, likes] of Object.entries(likeTotals)) {
    if (likes > maxLikes) {
      topAuthor = author
      maxLikes = likes
    }
  }

  return {
    author: topAuthor,
    likes: maxLikes,
  }
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
}
