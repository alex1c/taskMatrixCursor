import { Moon, Sun, Palette } from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from '../contexts/ThemeContext';
import { Theme, VisualStyle } from '../types';

export function Header() {
	const { theme, visualStyle, setTheme, setVisualStyle, toggleTheme } =
		useTheme();

	console.log('Header - Component rendering');

	return (
		<header className='border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'>
			<div className='container mx-auto px-4 py-4'>
				<div className='flex items-center justify-between'>
					<div className='flex items-center space-x-4'>
						<h1 className='text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent'>
							Матрица Задач
						</h1>
						<span className='text-sm text-muted-foreground'>
							Тестовый Пользователь
						</span>
					</div>

					<div className='flex items-center space-x-2'>
						{/* Visual Style Selector */}
						<Button
							variant='outline'
							size='sm'
							onClick={() => setVisualStyle(VisualStyle.MINIMAL)}
							className='w-32'
						>
							<Palette className='h-4 w-4 mr-2' />
							Стиль
						</Button>

						{/* Theme Toggle */}
						<Button
							variant='ghost'
							size='icon'
							onClick={toggleTheme}
							className='h-9 w-9'
						>
							{theme === Theme.LIGHT ? (
								<Moon className='h-4 w-4' />
							) : (
								<Sun className='h-4 w-4' />
							)}
						</Button>
					</div>
				</div>
			</div>
		</header>
	);
}
