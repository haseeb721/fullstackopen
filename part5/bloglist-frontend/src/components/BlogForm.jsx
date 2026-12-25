import { useState } from 'react'
import PropTypes from 'prop-types'
import { Box, Button, TextField, Typography } from '@mui/material'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    createBlog({ title, author, url })
    setTitle('')
    setAuthor('')
    setUrl('')
  }

  return (
    <Box sx={{ maxWidth: 480, mt: 3 }}>
      <Typography variant="h5" gutterBottom>
        Create new blog
      </Typography>
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="title"
            name="title"
            placeholder="write blog title here"
            value={title}
            onChange={({ target }) => setTitle(target.value)}
            required
          />
          <TextField
            label="author"
            name="author"
            placeholder="write blog author here"
            value={author}
            onChange={({ target }) => setAuthor(target.value)}
          />
          <TextField
            label="url"
            name="url"
            placeholder="write blog url here"
            value={url}
            onChange={({ target }) => setUrl(target.value)}
            required
          />
          <Button type="submit" variant="contained">
            create
          </Button>
        </Box>
      </form>
    </Box>
  )
}

BlogForm.propTypes = {
  createBlog: PropTypes.func.isRequired,
}

export default BlogForm
