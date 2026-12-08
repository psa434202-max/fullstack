import { useEffect, useRef, useState } from 'react'
import { Alert, AppBar, Box, Button, Container, Link as MuiLink, Paper, Stack, Toolbar, Typography } from '@mui/material'
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import blogService from './services/blogs'
import loginService from './services/login'

const BlogList = ({ blogs }) => (
  <Box component="section" className="page-section">
    <Typography variant="h4" component="h1" className="page-heading">blogs</Typography>
    <Stack className="blog-list" spacing={1.5}>
      {blogs
        .slice()
        .sort((first, second) => (second.likes || 0) - (first.likes || 0))
        .map((blog) => (
          <Paper className="blog-list-item" key={blog.id} variant="outlined" elevation={0}>
            <MuiLink className="blog-title" component={Link} to={`/blogs/${blog.id}`} underline="none">
              {blog.title}
            </MuiLink>
            <Typography variant="body2" color="text.secondary">{blog.author}</Typography>
          </Paper>
        ))}
    </Stack>
  </Box>
)

const BlogRoute = ({ blogs, blogsLoaded, currentUser, onLike, onDelete }) => {
  const { id } = useParams()

  if (!blogsLoaded) return <p>Loading blogs...</p>

  const blog = blogs.find((item) => item.id === id)
  if (!blog) return <p>Blog not found</p>

  return (
    <Blog
      blog={blog}
      currentUser={currentUser}
      onLike={onLike}
      onDelete={onDelete}
    />
  )
}

const CreateBlogRoute = ({ createBlog }) => {
  const navigate = useNavigate()

  const submitBlog = async (blog) => {
    const created = await createBlog(blog)
    if (created) navigate('/')
    return created
  }

  return (
    <Box component="section" className="page-section form-page">
      <Typography variant="h4" component="h1" className="page-heading">Create new blog</Typography>
      <Paper className="form-panel" variant="outlined" elevation={0}>
      <BlogForm createBlog={submitBlog} />
      </Paper>
    </Box>
  )
}

const App = () => {
  const navigate = useNavigate()
  const [blogs, setBlogs] = useState([])
  const [blogsLoaded, setBlogsLoaded] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const notificationTimeoutRef = useRef(null)

  const notify = (newMessage, type) => {
    setMessage(newMessage)
    setMessageType(type)

    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current)
    }

    notificationTimeoutRef.current = setTimeout(() => {
      setMessage('')
      setMessageType('')
      notificationTimeoutRef.current = null
    }, 5000)
  }

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setBlogs(await blogService.getAll())
      } catch (error) {
        console.error('Could not fetch blogs:', error)
      } finally {
        setBlogsLoaded(true)
      }
    }

    fetchBlogs()
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogUser')

    if (loggedUserJSON) {
      const loggedUser = JSON.parse(loggedUserJSON)
      setUser(loggedUser)
      blogService.setToken(loggedUser.token)
    }
  }, [])

  useEffect(() => {
    return () => clearTimeout(notificationTimeoutRef.current)
  }, [])

  const handleLogin = async (event) => {
    event.preventDefault()

    try {
      const loggedUser = await loginService.login({ username, password })
      blogService.setToken(loggedUser.token)
      window.localStorage.setItem('loggedBlogUser', JSON.stringify(loggedUser))
      setUser(loggedUser)
      setUsername('')
      setPassword('')
      notify(`Welcome ${loggedUser.name}!`, 'success')
      navigate('/')
    } catch {
      notify('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogUser')
    blogService.setToken(null)
    setUsername('')
    setPassword('')
    setMessage('')
    setMessageType('')
    clearTimeout(notificationTimeoutRef.current)
    notificationTimeoutRef.current = null
    setUser(null)
    navigate('/')
  }

  const createBlog = async (blogObject) => {
    try {
      const returnedBlog = await blogService.create(blogObject)
      setBlogs((currentBlogs) => currentBlogs.concat(returnedBlog))
      notify(`Blog '${returnedBlog.title}' created successfully!`, 'success')
      return true
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Error creating blog'
      notify(errorMessage, 'error')
      console.error('Error creating blog:', error)
      return false
    }
  }

  const likeBlog = async (blog) => {
    if (!user) return

    const userId = blog.user?.id || blog.user?._id || blog.user
    const updatedBlog = {
      user: userId,
      likes: (blog.likes || 0) + 1,
      author: blog.author,
      title: blog.title,
      url: blog.url
    }

    try {
      const returnedBlog = await blogService.update(blog.id, updatedBlog)
      const blogWithUser = returnedBlog.user ? returnedBlog : { ...returnedBlog, user: blog.user }
      setBlogs((currentBlogs) => currentBlogs.map(
        (item) => item.id === blog.id ? blogWithUser : item
      ))
    } catch (error) {
      console.error('Error liking blog:', error)
    }
  }

  const deleteBlog = async (blog) => {
    if (!user || !window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)) return

    try {
      await blogService.remove(blog.id)
      setBlogs((currentBlogs) => currentBlogs.filter((item) => item.id !== blog.id))
      navigate('/')
    } catch (error) {
      console.error('Error deleting blog:', error)
    }
  }

  return (
    <>
      <AppBar className="app-nav" position="static" elevation={0}>
        <Toolbar className="nav-toolbar">
          <MuiLink component={Link} to="/" className="nav-brand" color="inherit" underline="none">
            bloglist
          </MuiLink>
          <Box className="nav-spacer" />
          <MuiLink component={Link} to="/" color="inherit" underline="none" className="nav-link">
            blogs
          </MuiLink>
          {user ? (
            <>
              <Button component={Link} to="/blogs/create" color="inherit" className="nav-create">
                create new blog
              </Button>
              <Typography className="nav-user" variant="body2">{user.name} logged in</Typography>
              <Button onClick={handleLogout} color="inherit" variant="outlined" className="nav-logout">
                logout
              </Button>
            </>
          ) : (
            <Button component={Link} to="/login" color="inherit" variant="outlined" className="nav-login">
              login
            </Button>
          )}
        </Toolbar>
      </AppBar>

      {message && (
        <Alert className="app-notification" severity={messageType === 'success' ? 'success' : 'error'}>
          {message}
        </Alert>
      )}

      <Container className="app-shell" maxWidth="md">
        <Routes>
          <Route path="/" element={<BlogList blogs={blogs} />} />
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : (
              <Box component="section" className="page-section form-page">
                <Typography variant="h4" component="h1" className="page-heading">Log in to application</Typography>
                <Paper className="form-panel" variant="outlined" elevation={0}>
                  <LoginForm
                    username={username}
                    password={password}
                    setUsername={setUsername}
                    setPassword={setPassword}
                    handleLogin={handleLogin}
                  />
                </Paper>
              </Box>
            )}
          />
          <Route
            path="/blogs/create"
            element={user ? <CreateBlogRoute createBlog={createBlog} /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/blogs/:id"
            element={(
              <Box component="section" className="page-section">
                <BlogRoute
                  blogs={blogs}
                  blogsLoaded={blogsLoaded}
                  currentUser={user}
                  onLike={likeBlog}
                  onDelete={deleteBlog}
                />
              </Box>
            )}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Container>
    </>
  )
}

export default App