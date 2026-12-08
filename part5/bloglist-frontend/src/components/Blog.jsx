import { Button, Link as MuiLink, Paper, Stack, Typography } from '@mui/material'

const Blog = ({ blog, onLike, onDelete, currentUser }) => {
  const blogOwner = blog.user
  const canDelete = () => {
    if (!blogOwner || !currentUser) return false
    const blogUserId = blogOwner.id || blogOwner._id || blogOwner
    const currentUserId = currentUser.id || currentUser._id

    if (blogUserId && currentUserId) {
      return blogUserId.toString() === currentUserId.toString()
    }

    return Boolean(
      blogOwner.username && currentUser.username &&
      blogOwner.username === currentUser.username
    )
  }

  return (
    <Paper component="article" className="blog-detail" variant="outlined" elevation={0}>
      <Typography variant="h4" component="h1" className="blog-title">{blog.title}</Typography>
      <Typography variant="subtitle1" className="blog-author">{blog.author}</Typography>
      <MuiLink className="blog-url" href={blog.url} target="_blank" rel="noreferrer">
        {blog.url}
      </MuiLink>
      <Stack className="blog-meta" direction="row" spacing={1.5} alignItems="center">
        <Typography className="blog-likes" variant="body1">likes {blog.likes || 0}</Typography>
        {blogOwner && (
          <Typography className="blog-owner" variant="body2">
            Added by {blogOwner.name || blogOwner.username}
          </Typography>
        )}
      </Stack>
      {(currentUser || canDelete()) && (
        <Stack className="blog-actions" direction="row" spacing={1.5}>
          {currentUser && <Button onClick={() => onLike(blog)} variant="contained">like</Button>}
          {canDelete() && <Button onClick={() => onDelete(blog)} variant="outlined" color="secondary">remove</Button>}
        </Stack>
      )}
    </Paper>
  )
}

export default Blog