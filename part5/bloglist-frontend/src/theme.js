import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    primary: {
      main: '#175b49',
      dark: '#104536',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#bd5638',
      dark: '#963e29',
      contrastText: '#ffffff'
    },
    background: {
      default: '#f1f6f2',
      paper: '#ffffff'
    },
    text: {
      primary: '#20382f',
      secondary: '#63756d'
    }
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: '"Aptos", "Segoe UI", sans-serif',
    button: { fontWeight: 700, textTransform: 'none' },
    h1: { fontWeight: 750 },
    h2: { fontWeight: 700 },
    h4: { fontWeight: 750 }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 7, minHeight: 40 }
      }
    },
    MuiPaper: {
      styleOverrides: {
        outlined: { borderColor: '#dbe6de' }
      }
    }
  }
})

export default theme