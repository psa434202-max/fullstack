require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const blogsRouter = require('./controllers/blogs')
const usersRouter = require('./controllers/users')
const loginRouter = require('./controllers/login')
const Blog = require('./models/blog')
const User = require('./models/user')
const middleware = require('./utils/middleware')

const app = express()

console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'Set' : 'NOT SET')

const mongoUri = new URL(process.env.MONGODB_URI)
if (process.env.NODE_ENV === 'test') {
  mongoUri.pathname = '/bloglist_e2e'
}

mongoose.connect(mongoUri.toString())
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => {
    console.log('Error connecting to MongoDB:', err.message)
    console.log('Full error:', err)
  })

app.use(express.json())

if (process.env.NODE_ENV === 'test') {
  app.delete('/api/testing/reset', async (req, res, next) => {
    try {
      await Promise.all([Blog.deleteMany({}), User.deleteMany({})])
      res.status(204).end()
    } catch (error) {
      next(error)
    }
  })
}

// Middleware
app.use(middleware.tokenExtractor)

// Routes
app.use('/api/blogs', middleware.userExtractor, blogsRouter)
app.use('/api/users', usersRouter)
app.use('/api/login', loginRouter)

app.get('/', (req, res) => {
  res.send('<h1>Bloglist Backend Running</h1><p>Use /api/blogs, /api/users, /api/login</p>')
})

module.exports = app