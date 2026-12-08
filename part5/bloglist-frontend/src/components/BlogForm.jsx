import { useState } from 'react'
import { Box, Button, Stack, TextField, Typography } from '@mui/material'

const BlogForm = ({ createBlog, togglableRef }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = async (event) => {
    event.preventDefault()

    const blogObject = {
      title,
      author,
      url
    }

    const created = await createBlog(blogObject)
    if (!created) return

    setTitle('')
    setAuthor('')
    setUrl('')
    if (togglableRef && togglableRef.current) togglableRef.current.toggleVisibility()
  }

  return (
    <Box className="blog-form">
      <Typography variant="h6" component="h2" className="form-heading">Blog details</Typography>
      <Box component="form" onSubmit={addBlog}>
        <Stack spacing={2.25}>
          <TextField
            id="blog-title"
            label="title"
            value={title}
            onChange={({ target }) => setTitle(target.value)}
            fullWidth
          />
          <TextField
            id="blog-author"
            label="author"
            value={author}
            onChange={({ target }) => setAuthor(target.value)}
            fullWidth
          />
          <TextField
            id="blog-url"
            label="url"
            value={url}
            onChange={({ target }) => setUrl(target.value)}
            fullWidth
          />
          <Button type="submit" variant="contained" size="large">create</Button>
        </Stack>
      </Box>
    </Box>
  )
}

export default BlogForm
