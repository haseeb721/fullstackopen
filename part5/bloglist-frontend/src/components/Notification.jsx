import PropTypes from 'prop-types'
import { Alert } from '@mui/material'

const Notification = ({ notification }) => {
  if (!notification) {
    return null
  }

  return (
    <Alert
      severity={notification.type === 'error' ? 'error' : 'success'}
      sx={{ my: 2 }}
    >
      {notification.message}
    </Alert>
  )
}

Notification.propTypes = {
  notification: PropTypes.shape({
    message: PropTypes.string.isRequired,
    type: PropTypes.oneOf(['success', 'error']),
  }),
}

export default Notification
