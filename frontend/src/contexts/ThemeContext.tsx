import React, { createContext, useContext, useEffect, useState } from 'react';
import { Theme, VisualStyle } from '../types';

interface ThemeContextType {
	theme: Theme;
	visualStyle: VisualStyle;
	setTheme: (theme: Theme) => void;
	setVisualStyle: (style: VisualStyle) => void;
	toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
	const [theme, setThemeState] = useState<Theme>(Theme.LIGHT);
	const [visualStyle, setVisualStyleState] = useState<VisualStyle>(
		VisualStyle.MINIMAL
	);

	useEffect(() => {
		// Load theme from localStorage
		const savedTheme = localStorage.getItem('theme') as Theme;
		const savedStyle = localStorage.getItem('visualStyle') as VisualStyle;

		if (savedTheme) setThemeState(savedTheme);
		if (savedStyle) setVisualStyleState(savedStyle);
	}, []);

	useEffect(() => {
		// Apply theme to document
		const root = document.documentElement;
		root.classList.remove('light', 'dark');
		root.classList.add(theme);

		// Apply visual style
		root.classList.remove('style-retro', 'style-minimal', 'style-neon');
		root.classList.add(`style-${visualStyle}`);

		// Save to localStorage
		localStorage.setItem('theme', theme);
		localStorage.setItem('visualStyle', visualStyle);
	}, [theme, visualStyle]);

	const setTheme = (newTheme: Theme) => {
		setThemeState(newTheme);
	};

	const setVisualStyle = (newStyle: VisualStyle) => {
		setVisualStyleState(newStyle);
	};

	const toggleTheme = () => {
		setThemeState(theme === Theme.LIGHT ? Theme.DARK : Theme.LIGHT);
	};

	return (
		<ThemeContext.Provider
			value={{
				theme,
				visualStyle,
				setTheme,
				setVisualStyle,
				toggleTheme,
			}}
		>
			{children}
		</ThemeContext.Provider>
	);
}

export function useTheme() {
	const context = useContext(ThemeContext);
	if (context === undefined) {
		throw new Error('useTheme must be used within a ThemeProvider');
	}
	return context;
}
