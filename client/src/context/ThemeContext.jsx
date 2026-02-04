import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  FluentProvider, 
  webLightTheme, 
  webDarkTheme,
  teamsLightTheme,
  teamsDarkTheme
} from '@fluentui/react-components';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // 1. Initialize state from localStorage or default to 'light'
  const [currentThemeName, setCurrentThemeName] = useState(() => {
    return localStorage.getItem('appTheme') || 'light';
  });

  // 2. Map string names to actual Fluent UI theme objects
  const themes = {
    light: webLightTheme,
    dark: webDarkTheme,
    teamsLight: teamsLightTheme,
    teamsDark: teamsDarkTheme,
  };

  const theme = themes[currentThemeName] || webLightTheme;

  // 3. Toggle Function
  const toggleTheme = () => {
    const newTheme = currentThemeName === 'light' ? 'dark' : 'light';
    setCurrentThemeName(newTheme);
    localStorage.setItem('appTheme', newTheme);
  };

  useEffect(() => {
    document.body.style.backgroundColor = theme.colorNeutralBackground1;
    document.body.style.color = theme.colorNeutralForeground1;
    
    // Optional: Add a transition for smooth switching
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ currentThemeName, toggleTheme }}>
      <FluentProvider theme={theme}>
        {children}
      </FluentProvider>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);