'use client';
import { ThemeProvider, createTheme } from '@mui/material';
import { theme as muiItaliaTheme } from '@pagopa/mui-italia';

// Without CssBaseline the box-sizing is content-box: components that give DialogContent a fixed
// width plus padding (e.g. MISpidSelectOIDialog) would overflow the dialog horizontally
const theme = createTheme(muiItaliaTheme, {
  components: {
    MuiDialogContent: {
      styleOverrides: { root: { boxSizing: 'border-box' } },
    },
  },
});

const ThemeProviderComponent = ({ children }: { readonly children: React.ReactNode }) => (
  <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

export default ThemeProviderComponent;
