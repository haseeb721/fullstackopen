import { useState, forwardRef, useImperativeHandle } from 'react'
import PropTypes from 'prop-types'
import { Button } from '@mui/material'

const Togglable = forwardRef(({ buttonLabel, children }, refs) => {
  const [visible, setVisible] = useState(false)

  const toggleVisibility = () => {
    setVisible(!visible)
  }

  useImperativeHandle(refs, () => ({
    toggleVisibility,
  }))

  return (
    <div>
      {!visible && (
        <Button variant="contained" onClick={toggleVisibility}>
          {buttonLabel}
        </Button>
      )}
      {visible && (
        <div>
          {children}
          <Button
            variant="outlined"
            onClick={toggleVisibility}
            sx={{ mt: 1 }}
          >
            cancel
          </Button>
        </div>
      )}
    </div>
  )
})

Togglable.displayName = 'Togglable'

Togglable.propTypes = {
  buttonLabel: PropTypes.string.isRequired,
  children: PropTypes.node,
}

export default Togglable
