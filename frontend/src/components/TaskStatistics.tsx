import { TaskStatistics as TaskStatisticsType, TaskQuadrant } from '../types';
import {
	PieChart,
	Pie,
	Cell,
	ResponsiveContainer,
	Tooltip,
	Legend,
} from 'recharts';

interface TaskStatisticsProps {
	statistics: TaskStatisticsType;
}

const COLORS = {
	[TaskQuadrant.URGENT_IMPORTANT]: '#ef4444',
	[TaskQuadrant.IMPORTANT_NOT_URGENT]: '#22c55e',
	[TaskQuadrant.URGENT_NOT_IMPORTANT]: '#eab308',
	[TaskQuadrant.NOT_URGENT_NOT_IMPORTANT]: '#6b7280',
};

const QUADRANT_LABELS = {
	[TaskQuadrant.URGENT_IMPORTANT]: 'Срочно и Важно',
	[TaskQuadrant.IMPORTANT_NOT_URGENT]: 'Важно, Не Срочно',
	[TaskQuadrant.URGENT_NOT_IMPORTANT]: 'Срочно, Не Важно',
	[TaskQuadrant.NOT_URGENT_NOT_IMPORTANT]: 'Не Срочно, Не Важно',
};

export function TaskStatistics({ statistics }: TaskStatisticsProps) {
	const chartData = statistics.timeDistribution.map((item) => ({
		name: QUADRANT_LABELS[item.quadrant as TaskQuadrant],
		value: item.percentage,
		color: COLORS[item.quadrant as TaskQuadrant],
	}));

	return (
		<div className='bg-card border rounded-lg p-6 space-y-6'>
			<h2 className='text-xl font-semibold'>Статистика Задач</h2>

			<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
				{/* Overview Stats */}
				<div className='space-y-4'>
					<h3 className='font-medium'>Обзор</h3>
					<div className='space-y-2'>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>
								Всего Задач:
							</span>
							<span className='font-medium'>
								{statistics.total}
							</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>
								Завершено:
							</span>
							<span className='font-medium text-green-600'>
								{statistics.completed}
							</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>
								В Ожидании:
							</span>
							<span className='font-medium text-orange-600'>
								{statistics.pending}
							</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>
								Процент Завершения:
							</span>
							<span className='font-medium'>
								{statistics.total > 0
									? Math.round(
											(statistics.completed /
												statistics.total) *
												100
									  )
									: 0}
								%
							</span>
						</div>
					</div>
				</div>

				{/* Priority Distribution */}
				<div className='space-y-4'>
					<h3 className='font-medium'>По Приоритету</h3>
					<div className='space-y-2'>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>
								Высокий:
							</span>
							<span className='font-medium text-red-600'>
								{statistics.byPriority.high}
							</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>
								Средний:
							</span>
							<span className='font-medium text-yellow-600'>
								{statistics.byPriority.medium}
							</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>
								Низкий:
							</span>
							<span className='font-medium text-green-600'>
								{statistics.byPriority.low}
							</span>
						</div>
					</div>
				</div>

				{/* Quadrant Distribution */}
				<div className='space-y-4'>
					<h3 className='font-medium'>По Квадранту</h3>
					<div className='space-y-2'>
						{Object.entries(statistics.byQuadrant).map(
							([quadrant, count]) => (
								<div
									key={quadrant}
									className='flex justify-between'
								>
									<span className='text-muted-foreground text-sm'>
										{
											QUADRANT_LABELS[
												quadrant as TaskQuadrant
											].split(' ')[0]
										}
										:
									</span>
									<span className='font-medium'>{count}</span>
								</div>
							)
						)}
					</div>
				</div>
			</div>

			{/* Time Distribution Chart */}
			<div className='space-y-4'>
				<h3 className='font-medium'>Распределение Времени</h3>
				<div className='h-64'>
					<ResponsiveContainer
						width='100%'
						height='100%'
					>
						<PieChart>
							<Pie
								data={chartData}
								cx='50%'
								cy='50%'
								labelLine={false}
								label={({ name, percent }) =>
									`${name} ${(percent * 100).toFixed(0)}%`
								}
								outerRadius={80}
								fill='#8884d8'
								dataKey='value'
							>
								{chartData.map((entry, index) => (
									<Cell
										key={`cell-${index}`}
										fill={entry.color}
									/>
								))}
							</Pie>
							<Tooltip
								formatter={(value: number) => [
									`${value}%`,
									'Процент',
								]}
								labelFormatter={(label) => label}
							/>
							<Legend />
						</PieChart>
					</ResponsiveContainer>
				</div>
			</div>

			{/* Insights */}
			<div className='space-y-4'>
				<h3 className='font-medium'>Анализ</h3>
				<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
					<div className='bg-muted/50 rounded-lg p-4'>
						<h4 className='font-medium text-sm mb-2'>
							Области Фокуса
						</h4>
						<p className='text-sm text-muted-foreground'>
							{statistics.byQuadrant[
								TaskQuadrant.URGENT_IMPORTANT
							] > 0
								? `У вас есть ${
										statistics.byQuadrant[
											TaskQuadrant.URGENT_IMPORTANT
										]
								  } срочных и важных задач, требующих немедленного внимания.`
								: 'Отлично! Сейчас нет срочных и важных задач.'}
						</p>
					</div>

					<div className='bg-muted/50 rounded-lg p-4'>
						<h4 className='font-medium text-sm mb-2'>
							Планирование
						</h4>
						<p className='text-sm text-muted-foreground'>
							{statistics.byQuadrant[
								TaskQuadrant.IMPORTANT_NOT_URGENT
							] > 0
								? `У вас есть ${
										statistics.byQuadrant[
											TaskQuadrant.IMPORTANT_NOT_URGENT
										]
								  } важных задач для планирования на потом.`
								: 'Рассмотрите добавление большего количества важных, несрочных задач для лучшего долгосрочного планирования.'}
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}
