import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, test, expect, vi } from 'vitest'
import BlogForm from './BlogForm'

describe('<BlogForm />', () => {
  test('calls createBlog with the details entered by the user', async () => {
    const createBlog = vi.fn()
    const user = userEvent.setup()

    render(<BlogForm createBlog={createBlog} />)

    await user.type(
      screen.getByPlaceholderText('write blog title here'),
      'Full Stack Testing'
    )
    await user.type(
      screen.getByPlaceholderText('write blog author here'),
      'Alan Turing'
    )
    await user.type(
      screen.getByPlaceholderText('write blog url here'),
      'https://example.com/fullstack-testing'
    )

    await user.click(screen.getByRole('button', { name: 'create' }))

    expect(createBlog).toHaveBeenCalledTimes(1)
    expect(createBlog).toHaveBeenCalledWith({
      title: 'Full Stack Testing',
      author: 'Alan Turing',
      url: 'https://example.com/fullstack-testing',
    })
  })
})
