const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog } = require('./helper')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset')
    await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Test User',
        username: 'testuser',
        password: 'password123',
      },
    })
    await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Second User',
        username: 'otheruser',
        password: 'password456',
      },
    })

    await page.goto('/')
  })

  test('Login link is shown on initial page', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'login' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'testuser', 'password123')
      await expect(page.getByText('Test User logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'testuser', 'wrongpass')
      await expect(page.getByText('wrong username or password')).toBeVisible()
      await expect(page.getByText('Test User logged in')).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'testuser', 'password123')
      await expect(page.getByText('Test User logged in')).toBeVisible()
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(
        page,
        'Playwright E2E Testing',
        'Jane Tester',
        'https://example.com/playwright'
      )
      await expect(page.getByRole('link', { name: 'Playwright E2E Testing' })).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await createBlog(
        page,
        'Likeable Blog',
        'Author One',
        'https://example.com/likeable'
      )
      await page.getByRole('link', { name: 'Likeable Blog' }).click()
      await expect(page.getByText('0 likes')).toBeVisible()

      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('1 likes')).toBeVisible()
    })

    test('the creator can delete their own blog', async ({ page }) => {
      await createBlog(
        page,
        'Blog To Delete',
        'Author One',
        'https://example.com/delete-me'
      )
      await page.getByRole('link', { name: 'Blog To Delete' }).click()

      page.on('dialog', (dialog) => dialog.accept())
      await page.getByRole('button', { name: 'delete' }).click()

      await expect(page.getByRole('link', { name: 'Blog To Delete' })).not.toBeVisible()
    })

    test('only the creator sees the delete button', async ({ page }) => {
      await createBlog(
        page,
        'Creators Only Blog',
        'Author One',
        'https://example.com/creators-only'
      )

      await page.getByRole('button', { name: 'logout' }).click()
      await loginWith(page, 'otheruser', 'password456')
      await expect(page.getByText('Second User logged in')).toBeVisible()

      await page.getByRole('link', { name: 'Creators Only Blog' }).click()
      await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'delete' })).not.toBeVisible()
    })

    test('blogs are ordered by likes descending', async ({ page }) => {
      await createBlog(page, 'First Blog', 'Author A', 'https://example.com/1')
      await createBlog(page, 'Second Blog', 'Author B', 'https://example.com/2')

      await page.getByRole('link', { name: 'Second Blog' }).click()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('1 likes')).toBeVisible()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('2 likes')).toBeVisible()

      await page.getByRole('link', { name: 'blogs' }).click()
      const rows = page.locator('tbody tr')
      await expect(rows.first()).toContainText('Second Blog')
      await expect(rows.last()).toContainText('First Blog')
    })
  })
})
