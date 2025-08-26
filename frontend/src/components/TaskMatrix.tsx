import { useState, useEffect } from 'react';
import {
	DragDropContext,
	Droppable,
	Draggable,
	DropResult,
} from '@hello-pangea/dnd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Filter, BarChart3 } from 'lucide-react';
import { apiClient } from '../lib/api';
import { Task, TaskQuadrant, TaskPriority } from '../types';
import { Button } from './ui/button';
import { TaskCard } from './TaskCard';
import { CreateTaskDialog } from './CreateTaskDialog';
import { TaskStatistics } from './TaskStatistics';
import { useToast } from '../hooks/use-toast';

const QUADRANT_CONFIG = {
	[TaskQuadrant.URGENT_IMPORTANT]: {
		title: 'Срочно и Важно',
		description: 'Сделать Первым',
		className: 'quadrant-urgent-important',
	},
	[TaskQuadrant.IMPORTANT_NOT_URGENT]: {
		title: 'Важно, Не Срочно',
		description: 'Запланировать',
		className: 'quadrant-important-not-urgent',
	},
	[TaskQuadrant.URGENT_NOT_IMPORTANT]: {
		title: 'Срочно, Не Важно',
		description: 'Делегировать',
		className: 'quadrant-urgent-not-important',
	},
	[TaskQuadrant.NOT_URGENT_NOT_IMPORTANT]: {
		title: 'Не Срочно, Не Важно',
		description: 'Устранить',
		className: 'quadrant-not-urgent-not-important',
	},
};

export function TaskMatrix() {
	console.log('TaskMatrix - Component rendering - START');

	try {
		const [showCreateDialog, setShowCreateDialog] = useState(false);
		const [editingTask, setEditingTask] = useState<Task | null>(null);
		const [showStatistics, setShowStatistics] = useState(false);
		const [showCompleted, setShowCompleted] = useState(true);
		const [sortBy, setSortBy] = useState<'date' | 'priority' | 'name'>(
			'date'
		);
		const queryClient = useQueryClient();
		const { toast } = useToast();

		console.log('TaskMatrix - Component rendering - AFTER HOOKS');

		const {
			data: tasksResponse,
			isLoading,
			error,
		} = useQuery({
			queryKey: ['tasks', showCompleted, sortBy],
			queryFn: () => {
				console.log('TaskMatrix - Fetching tasks...');
				return apiClient.getTasks({ showCompleted, sortBy });
			},
			retry: 1,
			retryDelay: 1000,
		});

		console.log('TaskMatrix - tasksResponse after query:', tasksResponse);
		console.log('TaskMatrix - isLoading:', isLoading);
		console.log('TaskMatrix - error:', error);

		console.log('TaskMatrix - tasksResponse:', tasksResponse);
		console.log('TaskMatrix - isLoading:', isLoading);
		console.log('TaskMatrix - error:', error);

		const { data: statisticsResponse } = useQuery({
			queryKey: ['statistics'],
			queryFn: () => apiClient.getTaskStatistics(),
			retry: 1,
		});

		const updateTaskMutation = useMutation({
			mutationFn: ({ id, data }: { id: string; data: any }) =>
				apiClient.updateTask(id, data),
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['tasks'],
					exact: false,
				});
				queryClient.invalidateQueries({ queryKey: ['statistics'] });
			},
		});

		const toggleTaskMutation = useMutation({
			mutationFn: (id: string) => apiClient.toggleTask(id),
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['tasks'],
					exact: false,
				});
				queryClient.invalidateQueries({ queryKey: ['statistics'] });
			},
		});

		const deleteTaskMutation = useMutation({
			mutationFn: (id: string) => apiClient.deleteTask(id),
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['tasks'],
					exact: false,
				});
				queryClient.invalidateQueries({ queryKey: ['statistics'] });
				toast({
					title: 'Задача удалена',
					description: 'Задача была успешно удалена.',
				});
			},
		});

		const handleDragEnd = (result: DropResult) => {
			if (!result.destination) return;

			const { source, destination, draggableId } = result;

			if (source.droppableId === destination.droppableId) {
				// Same quadrant - just reordering
				return;
			}

			// Moving to different quadrant
			const newQuadrant = destination.droppableId as TaskQuadrant;

			updateTaskMutation.mutate({
				id: draggableId,
				data: { quadrant: newQuadrant },
			});
		};

		const handleToggleTask = (taskId: string) => {
			toggleTaskMutation.mutate(taskId);
		};

		const handleDeleteTask = (taskId: string) => {
			deleteTaskMutation.mutate(taskId);
		};

		const tasks = tasksResponse?.data || [];

		const handleEditTask = (task: Task) => {
			console.log('TaskMatrix - handleEditTask called with task:', task);
			setEditingTask(task);
			setShowCreateDialog(true);
		};

		// Обновляем editingTask когда данные задач обновляются
		useEffect(() => {
			console.log(
				'TaskMatrix - useEffect triggered, editingTask:',
				editingTask?.id,
				'tasks count:',
				tasks.length
			);

			if (editingTask && tasks.length > 0) {
				const updatedTask = tasks.find((t) => t.id === editingTask.id);
				console.log('TaskMatrix - Found updatedTask:', updatedTask);

				if (updatedTask) {
					// Обновляем editingTask с новыми данными с сервера
					console.log(
						'TaskMatrix - Updating editingTask with new data:',
						updatedTask
					);
					setEditingTask(updatedTask);
				} else {
					console.log(
						'TaskMatrix - Task not found in updated tasks list'
					);
				}
			}
		}, [tasks, editingTask?.id]);

		const statistics = statisticsResponse?.data;

		// Filter and sort tasks
		const getFilteredTasks = (quadrant: TaskQuadrant) => {
			let filteredTasks = tasks.filter(
				(task) => task.quadrant === quadrant
			);

			if (!showCompleted) {
				filteredTasks = filteredTasks.filter((task) => !task.completed);
			}

			// Sort tasks
			filteredTasks.sort((a, b) => {
				switch (sortBy) {
					case 'date':
						if (!a.deadline && !b.deadline) return 0;
						if (!a.deadline) return 1;
						if (!b.deadline) return -1;
						return (
							new Date(a.deadline).getTime() -
							new Date(b.deadline).getTime()
						);
					case 'name':
						return a.title.localeCompare(b.title);
					case 'priority':
						const priorityOrder = [
							TaskPriority.HIGH,
							TaskPriority.MEDIUM,
							TaskPriority.LOW,
						];
						return (
							priorityOrder.indexOf(a.priority) -
							priorityOrder.indexOf(b.priority)
						);
					default:
						return 0;
				}
			});

			return filteredTasks;
		};

		console.log('TaskMatrix - tasks:', tasks);

		// Показываем отладочную информацию при ошибке
		if (error) {
			console.error('TaskMatrix - Error details:', error);
			return (
				<div className='flex items-center justify-center min-h-[400px]'>
					<div className='text-center max-w-md'>
						<p className='text-destructive text-lg font-semibold mb-4'>
							Ошибка загрузки задач
						</p>
						<p className='text-sm text-muted-foreground mb-4'>
							{error instanceof Error
								? error.message
								: 'Неизвестная ошибка'}
						</p>
						<div className='bg-muted p-4 rounded-md text-left'>
							<p className='text-xs font-mono text-muted-foreground'>
								Отладочная информация:
							</p>
							<p className='text-xs font-mono'>
								Error: {JSON.stringify(error, null, 2)}
							</p>
						</div>
						<Button
							onClick={() => window.location.reload()}
							className='mt-4'
						>
							Обновить страницу
						</Button>
					</div>
				</div>
			);
		}

		if (isLoading) {
			return (
				<div className='flex items-center justify-center min-h-[400px]'>
					<div className='text-center'>
						<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4'></div>
						<p className='text-muted-foreground'>
							Загрузка задач...
						</p>
					</div>
				</div>
			);
		}

		console.log('TaskMatrix - Component rendering - BEFORE RETURN');

		return (
			<div className='space-y-6'>
				{/* Header Controls */}
				<div className='flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between'>
					<div className='flex items-center gap-4'>
						<Button onClick={() => setShowCreateDialog(true)}>
							<Plus className='h-4 w-4 mr-2' />
							Добавить Задачу
						</Button>

						<div className='flex items-center gap-2'>
							<Button
								variant='outline'
								size='sm'
								onClick={() => setShowCompleted(!showCompleted)}
							>
								<Filter className='h-4 w-4 mr-2' />
								{showCompleted ? 'Скрыть' : 'Показать'}{' '}
								Завершенные
							</Button>
						</div>
					</div>

					<div className='flex items-center gap-2'>
						<select
							value={sortBy}
							onChange={(e) => setSortBy(e.target.value as any)}
							className='px-3 py-2 border rounded-md bg-background text-sm'
						>
							<option value='date'>Сортировать по Дате</option>
							<option value='priority'>
								Сортировать по Приоритету
							</option>
							<option value='name'>
								Сортировать по Названию
							</option>
						</select>

						<Button
							variant='outline'
							size='sm'
							onClick={() => setShowStatistics(!showStatistics)}
						>
							<BarChart3 className='h-4 w-4 mr-2' />
							Статистика
						</Button>
					</div>
				</div>

				{/* Statistics Panel */}
				{showStatistics && statistics && (
					<TaskStatistics statistics={statistics} />
				)}

				{/* Eisenhower Matrix */}
				<DragDropContext onDragEnd={handleDragEnd}>
					<div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
						{Object.entries(QUADRANT_CONFIG).map(
							([quadrant, config]) => (
								<div
									key={quadrant}
									className={`quadrant-card ${config.className} min-h-[400px]`}
								>
									<div className='mb-4'>
										<h3 className='text-lg font-semibold'>
											{config.title}
										</h3>
										<p className='text-sm text-muted-foreground'>
											{config.description}
										</p>
										<div className='mt-2 text-xs text-muted-foreground'>
											{
												getFilteredTasks(
													quadrant as TaskQuadrant
												).length
											}{' '}
											задач
										</div>
									</div>

									<Droppable droppableId={quadrant}>
										{(provided, snapshot) => (
											<div
												ref={provided.innerRef}
												{...provided.droppableProps}
												className={`space-y-2 min-h-[300px] ${
													snapshot.isDraggingOver
														? 'bg-accent/20 rounded-md'
														: ''
												}`}
											>
												{getFilteredTasks(
													quadrant as TaskQuadrant
												).map((task, index) => (
													<Draggable
														key={task.id}
														draggableId={task.id}
														index={index}
													>
														{(
															provided,
															snapshot
														) => (
															<div
																ref={
																	provided.innerRef
																}
																{...provided.draggableProps}
																{...provided.dragHandleProps}
																className={`${
																	snapshot.isDragging
																		? 'rotate-2 shadow-lg'
																		: ''
																}`}
															>
																<TaskCard
																	task={task}
																	onToggle={
																		handleToggleTask
																	}
																	onDelete={
																		handleDeleteTask
																	}
																	onEdit={
																		handleEditTask
																	}
																/>
															</div>
														)}
													</Draggable>
												))}
												{provided.placeholder}

												{getFilteredTasks(
													quadrant as TaskQuadrant
												).length === 0 && (
													<div className='text-center text-gray-500 dark:text-gray-400 py-8'>
														<p>
															Нет задач в этом
															квадранте
														</p>
													</div>
												)}
											</div>
										)}
									</Droppable>
								</div>
							)
						)}
					</div>
				</DragDropContext>

				{/* Create Task Dialog */}
				<CreateTaskDialog
					open={showCreateDialog}
					onOpenChange={(open) => {
						console.log(
							'TaskMatrix - onOpenChange received:',
							open
						);
						setShowCreateDialog(open);
						// Очищаем editingTask при закрытии диалога
						if (!open) {
							console.log('TaskMatrix - Clearing editingTask');
							setEditingTask(null);
						}
					}}
					task={editingTask}
					onSuccess={() => {
						console.log(
							'TaskMatrix - CreateTaskDialog onSuccess called'
						);
						// Принудительно обновляем данные задач после успешного обновления
						queryClient.invalidateQueries({
							queryKey: ['tasks'],
							exact: false,
						});
						queryClient.invalidateQueries({
							queryKey: ['statistics'],
						});
						console.log('TaskMatrix - Queries invalidated');

						// НЕ очищаем editingTask, чтобы он мог обновиться с новыми данными
						// setEditingTask(null);
					}}
				/>
			</div>
		);
	} catch (error) {
		console.error('TaskMatrix - Component error:', error);
		return (
			<div className='flex items-center justify-center min-h-[400px]'>
				<div className='text-center max-w-md'>
					<p className='text-destructive text-lg font-semibold mb-4'>
						Ошибка в компоненте TaskMatrix
					</p>
					<p className='text-sm text-muted-foreground mb-4'>
						{error instanceof Error
							? error.message
							: 'Неизвестная ошибка'}
					</p>
					<div className='bg-muted p-4 rounded-md text-left'>
						<p className='text-xs font-mono text-muted-foreground'>
							Отладочная информация:
						</p>
						<p className='text-xs font-mono'>
							Error: {JSON.stringify(error, null, 2)}
						</p>
					</div>
					<Button
						onClick={() => window.location.reload()}
						className='mt-4'
					>
						Обновить страницу
					</Button>
				</div>
			</div>
		);
	}
}
