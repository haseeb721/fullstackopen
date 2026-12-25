import PropTypes from 'prop-types'
import {
  Box,
  Button,
  Card,
  CardContent,
  Link as MuiLink,
  Typography,
} from '@mui/material'

const Blog = ({ blog, user, handleLike, handleDelete }) => {
  if (!blog) {
    return null
  }

  const isCreator = Boolean(
    user && blog.user && blog.user.username === user.username
  )

  return (
    <Card sx={{ mt: 3, maxWidth: 640 }} className="blog">
      <CardContent>
        <Typography variant="h5" gutterBottom>
          {blog.title} {blog.author ? `by ${blog.author}` : ''}
        </Typography>
        <Box sx={{ mb: 1.5 }}>
          <MuiLink href={blog.url} target="_blank" rel="noreferrer">
            {blog.url}
          </MuiLink>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <Typography variant="body1">
            {blog.likes} likes
          </Typography>
          {user && (
            <Button
              size="small"
              variant="contained"
              onClick={() => handleLike(blog)}
            >
              like
            </Button>
          )}
        </Box>
        {blog.user && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            added by {blog.user.name}
          </Typography>
        )}
        {isCreator && (
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={() => handleDelete(blog)}
          >
            delete
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

Blog.propTypes = {
  blog: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    author: PropTypes.string,
    url: PropTypes.string.isRequired,
    likes: PropTypes.number.isRequired,
    user: PropTypes.shape({
      username: PropTypes.string,
      name: PropTypes.string,
    }),
  }),
  user: PropTypes.shape({
    username: PropTypes.string,
    name: PropTypes.string,
  }),
  handleLike: PropTypes.func.isRequired,
  handleDelete: PropTypes.func.isRequired,
}

export default Blog
