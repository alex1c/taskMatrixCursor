import { Route, Switch } from 'wouter';
import { Toaster } from './components/ui/toaster';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { TaskMatrix } from './components/TaskMatrix';

function App() {
	console.log('App - Component rendering');

	return (
		<div className='min-h-screen bg-background'>
			<Header />
			<main className='container mx-auto px-4 py-8'>
				<div className='mb-4 p-4 bg-blue-100 dark:bg-blue-900 rounded'>
					<p className='text-blue-800 dark:text-blue-200'>
						Отладочная информация: Приложение загружено
					</p>
				</div>
				<div className='mb-4 p-4 bg-green-100 dark:bg-green-900 rounded'>
					<p className='text-green-800 dark:text-green-200'>
						Тестовый контент - если вы видите это, то React работает
					</p>
				</div>
				<div className='mb-4 p-4 bg-yellow-100 dark:bg-yellow-900 rounded'>
					<p className='text-yellow-800 dark:text-yellow-200'>
						Проверка стилей - этот блок должен быть желтым
					</p>
				</div>
				<Switch>
					<Route
						path='/'
						component={TaskMatrix}
					/>
				</Switch>
			</main>
			<Footer />
			<Toaster />
		</div>
	);
}

export default App;
