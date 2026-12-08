const { test, expect, beforeEach, describe } = require('@playwright/test')

const apiUrl = 'http://127.0.0.1:3004/api'
const user = {
  username: 'playwright-user',
  name: 'Playwright User',
  password: 'playwright-password'
}

async function login(page, credentials = user) {
  await page.getByRole('link', { name: 'login' }).click()
  await page.getByLabel('username').fill(credentials.username)
  await page.getByLabel('password').fill(credentials.password)
  await page.getByRole('button', { name: 'login' }).click()
}

async function createBlog(page, blog) {
  await page.getByRole('link', { name: 'create new blog' }).click()
  await page.getByRole('textbox', { name: 'title' }).fill(blog.title)
  await page.getByRole('textbox', { name: 'author' }).fill(blog.author)
  await page.getByRole('textbox', { name: 'url' }).fill(blog.url)
  await page.getByRole('button', { name: 'create' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: blog.title })).toBeVisible()
}

const testBlog = {
  title: 'Playwright test blog',
  author: 'Test Author',
  url: 'https://example.com/playwright-test'
}

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.delete(`${apiUrl}/testing/reset`)
    await request.post(`${apiUrl}/users`, { data: user })
    await page.goto('/')
  })

  test('Login form is shown', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Log in to application' })).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
  })

  test('navigation links to the login route from the blog list', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
    await page.getByRole('link', { name: 'login' }).click()

    await expect(page).toHaveURL('/login')
    await expect(page.getByRole('heading', { name: 'Log in to application' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await login(page)

      await expect(page).toHaveURL('/')
      await expect(page.getByText('Playwright User logged in')).toBeVisible()
      await expect(page.getByRole('button', { name: 'logout' })).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await login(page, { ...user, password: 'wrong-password' })

      await expect(page.getByText('wrong username or password')).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Log in to application' })).toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await login(page)
      await expect(page.getByText('Playwright User logged in')).toBeVisible()
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, testBlog)

      await expect(page.getByRole('link', { name: testBlog.title })).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await createBlog(page, testBlog)
      await page.getByRole('link', { name: testBlog.title }).click()

      await expect(page.getByText('likes 0')).toBeVisible()
      await page.getByRole('button', { name: 'like' }).click()

      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('the blog creator can delete a blog', async ({ page }) => {
      await createBlog(page, testBlog)
      await page.getByRole('link', { name: testBlog.title }).click()
      page.once('dialog', (dialog) => dialog.accept())
      await page.getByRole('button', { name: 'remove' }).click()

      await expect(page).toHaveURL('/')
      await expect(page.getByRole('link', { name: testBlog.title })).toHaveCount(0)
    })

    test('only the creator sees the delete button', async ({ page, request }) => {
      await createBlog(page, testBlog)
      await page.getByRole('link', { name: testBlog.title }).click()
      await expect(page.getByRole('button', { name: 'remove' })).toBeVisible()

      await page.getByRole('button', { name: 'logout' }).click()
      await expect(page).toHaveURL('/')
      const otherUser = {
        username: 'other-playwright-user',
        name: 'Other User',
        password: 'other-playwright-password'
      }
      await request.post(`${apiUrl}/users`, { data: otherUser })
      await login(page, otherUser)
      await page.getByRole('link', { name: testBlog.title }).click()

      await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'remove' })).toHaveCount(0)
    })
  })
})