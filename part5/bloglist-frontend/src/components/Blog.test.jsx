import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Blog from './Blog'

const blog = {
  id: 'blog-id',
  title: 'The Testing Blog',
  author: 'Ada Lovelace',
  url: 'https://example.com/testing',
  likes: 7,
  user: { id: 'owner-id', username: 'ada', name: 'Ada Lovelace' }
}

describe('Blog', () => {
  it('shows blog information and likes without controls to unauthenticated users', () => {
    render(<Blog blog={blog} currentUser={null} onLike={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByRole('heading', { name: blog.title })).toBeTruthy()
    expect(document.querySelector('.blog-author').textContent).toBe(blog.author)
    expect(screen.getByRole('link', { name: blog.url })).toBeTruthy()
    expect(screen.getByText(`likes ${blog.likes}`)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'like' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  it('shows only the like button to an authenticated non-owner', () => {
    const currentUser = { id: 'another-user-id', username: 'another-user' }
    render(<Blog blog={blog} currentUser={currentUser} onLike={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'like' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  it('shows like and delete buttons to the blog creator', () => {
    const currentUser = { id: 'owner-id', username: 'ada' }
    render(<Blog blog={blog} currentUser={currentUser} onLike={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'like' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'remove' })).toBeTruthy()
  })
})