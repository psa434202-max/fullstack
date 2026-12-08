import { Box, Button, Stack, TextField } from '@mui/material'

const LoginForm = ({
  username,
  password,
  setUsername,
  setPassword,
  handleLogin
}) => {
  return (
    <Box component="form" onSubmit={handleLogin} className="login-form">
      <Stack spacing={2.25}>
        <TextField
          id="login-username"
          label="username"
          value={username}
          onChange={({ target }) => setUsername(target.value)}
          autoComplete="username"
          fullWidth
        />
        <TextField
          id="login-password"
          label="password"
          type="password"
          value={password}
          onChange={({ target }) => setPassword(target.value)}
          autoComplete="current-password"
          fullWidth
        />
        <Button type="submit" variant="contained" size="large">login</Button>
      </Stack>
    </Box>
  )
}

export default LoginForm