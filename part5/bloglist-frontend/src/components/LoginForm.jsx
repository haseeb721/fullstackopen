import { useState } from 'react'
import PropTypes from 'prop-types'
import { Box, Button, TextField, Typography } from '@mui/material'

const LoginForm = ({ handleLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const onSubmit = async (event) => {
    event.preventDefault()
    const ok = await handleLogin({ username, password })
    if (ok) {
      setUsername('')
      setPassword('')
    }
  }

  return (
    <Box sx={{ maxWidth: 400, mt: 3 }}>
      <Typography variant="h5" gutterBottom>
        Log in to application
      </Typography>
      <form onSubmit={onSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="username"
            name="username"
            value={username}
            onChange={({ target }) => setUsername(target.value)}
            required
          />
          <TextField
            label="password"
            name="password"
            type="password"
            value={password}
            onChange={({ target }) => setPassword(target.value)}
            required
          />
          <Button type="submit" variant="contained">
            login
          </Button>
        </Box>
      </form>
    </Box>
  )
}

LoginForm.propTypes = {
  handleLogin: PropTypes.func.isRequired,
}

export default LoginForm
