import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import BlogForm from './BlogForm'

describe('BlogForm', () => {
  it('calls createBlog with the entered blog details', async () => {
    const user = userEvent.setup()
    const createBlog = vi.fn().mockResolvedValue(true)
    const blog = {
      title: 'A new blog',
      author: 'Grace Hopper',
      url: 'https://example.com/new-blog'
    }

    render(<BlogForm createBlog={createBlog} />)

    await user.type(screen.getByRole('textbox', { name: 'title' }), blog.title)
    await user.type(screen.getByRole('textbox', { name: 'author' }), blog.author)
    await user.type(screen.getByRole('textbox', { name: 'url' }), blog.url)
    await user.click(screen.getByRole('button', { name: 'create' }))

    expect(createBlog).toHaveBeenCalledWith(blog)
  })
})