import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, test, expect, vi } from 'vitest'
import Blog from './Blog'

const sampleBlog = {
  id: '12345',
  title: 'Testing React Components',
  author: 'Ada Lovelace',
  url: 'https://example.com/testing-react',
  likes: 9,
  user: {
    username: 'ada',
    name: 'Ada Lovelace',
  },
}

describe('<Blog />', () => {
  test('shows blog info and likes to unauthenticated users without action buttons', () => {
    render(
      <Blog
        blog={sampleBlog}
        user={null}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
      />
    )

    expect(
      screen.getByText('Testing React Components by Ada Lovelace')
    ).toBeInTheDocument()
    expect(screen.getByText('https://example.com/testing-react')).toBeInTheDocument()
    expect(screen.getByText('9 likes')).toBeInTheDocument()
    expect(screen.getByText('added by Ada Lovelace')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'like' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'delete' })).toBeNull()
  })

  test('shows only the like button to an authenticated user who is not the creator', () => {
    const otherUser = { username: 'grace', name: 'Grace Hopper' }

    render(
      <Blog
        blog={sampleBlog}
        user={otherUser}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'like' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'delete' })).toBeNull()
  })

  test('shows both like and delete buttons to the blog creator', () => {
    const creator = { username: 'ada', name: 'Ada Lovelace' }

    render(
      <Blog
        blog={sampleBlog}
        user={creator}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'like' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'delete' })).toBeInTheDocument()
  })

  test('calls handleLike twice when like button is clicked twice', async () => {
    const creator = { username: 'ada', name: 'Ada Lovelace' }
    const likeHandler = vi.fn()
    const user = userEvent.setup()

    render(
      <Blog
        blog={sampleBlog}
        user={creator}
        handleLike={likeHandler}
        handleDelete={vi.fn()}
      />
    )

    const likeButton = screen.getByRole('button', { name: 'like' })
    await user.click(likeButton)
    await user.click(likeButton)

    expect(likeHandler).toHaveBeenCalledTimes(2)
  })
})
