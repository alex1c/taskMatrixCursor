import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TaskQuadrant, TaskPriority, Task } from '../types';
import { apiClient } from '../lib/api';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { useToast } from '../hooks/use-toast';

interface CreateTaskDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSuccess: () => void;
	task?: Task | null;
}

export function CreateTaskDialog({
	open,
	onOpenChange,
	onSuccess,
	task,
}: CreateTaskDialogProps) {
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [deadline, setDeadline] = useState('');
	const [quadrant, setQuadrant] = useState<TaskQuadrant>(
		TaskQuadrant.URGENT_IMPORTANT
	);
	const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);

	const queryClient = useQueryClient();
	const { toast } = useToast();

	// Reset form when dialog opens/closes or task changes
	useEffect(() => {
		console.log(
			'CreateTaskDialog - useEffect triggered, task:',
			task,
			'open:',
			open
		);

		if (task && open) {
			// Редактирование существующей задачи
			console.log('CreateTaskDialog - Updating form with task data:', {
				title: task.title,
				description: task.description,
				deadline: task.deadline,
				quadrant: task.quadrant,
				priority: task.priority,
			});
			setTitle(task.title);
			setDescription(task.description || '');
			setDeadline(task.deadline ? task.deadline.split('T')[0] : '');
			setQuadrant(task.quadrant);
			setPriority(task.priority);
			console.log(
				'CreateTaskDialog - Form state updated with new priority:',
				task.priority
			);
		} else if (!task && open) {
			// Создание новой задачи
			console.log('CreateTaskDialog - Form reset for new task');
			setTitle('');
			setDescription('');
			setDeadline('');
			setQuadrant(TaskQuadrant.URGENT_IMPORTANT);
			setPriority(TaskPriority.MEDIUM);
		}
	}, [task?.id, open]);

	// Дополнительный эффект для принудительного обновления формы при изменении данных задачи
	useEffect(() => {
		if (task && open) {
			// Принудительно обновляем форму при изменении данных задачи
			setTitle(task.title);
			setDescription(task.description || '');
			setDeadline(task.deadline ? task.deadline.split('T')[0] : '');
			setQuadrant(task.quadrant);
			setPriority(task.priority);
			console.log(
				'CreateTaskDialog - Form state synchronized with task:',
				task
			);
		}
	}, [
		task?.priority,
		task?.quadrant,
		task?.title,
		task?.description,
		task?.deadline,
		open,
	]);

	const createTaskMutation = useMutation({
		mutationFn: (data: any) => apiClient.createTask(data),
		onSuccess: (data) => {
			console.log('CreateTaskDialog - mutation success:', data);
			toast({
				title: 'Задача создана',
				description: 'Ваша задача была успешно создана.',
			});
			onOpenChange(false);
			// Invalidate all task-related queries
			queryClient.invalidateQueries({
				queryKey: ['tasks'],
				exact: false,
			});
			queryClient.invalidateQueries({ queryKey: ['statistics'] });
			// Call onSuccess callback
			onSuccess();
		},
		onError: (error) => {
			console.log('CreateTaskDialog - mutation error:', error);
			toast({
				title: 'Ошибка',
				description: error.message || 'Не удалось создать задачу.',
				variant: 'destructive',
			});
		},
	});

	const updateTaskMutation = useMutation({
		mutationFn: (data: any) => {
			console.log('CreateTaskDialog - Updating task with data:', data);
			console.log('CreateTaskDialog - Task ID:', task!.id);
			return apiClient.updateTask(task!.id, data);
		},
		onSuccess: (data) => {
			console.log('CreateTaskDialog - update mutation success:', data);
			console.log(
				'CreateTaskDialog - update mutation success - data.data:',
				data.data
			);
			toast({
				title: 'Задача обновлена',
				description: 'Ваша задача была успешно обновлена.',
			});

			// Invalidate all task-related queries first
			queryClient.invalidateQueries({
				queryKey: ['tasks'],
				exact: false,
			});
			queryClient.invalidateQueries({ queryKey: ['statistics'] });

			// Call onSuccess callback
			onSuccess();

			// НЕ закрываем диалог после успешного обновления, чтобы пользователь мог видеть обновленные данные
			// onOpenChange(false);
			console.log(
				'CreateTaskDialog - Task updated successfully, dialog remains open'
			);
		},
		onError: (error) => {
			console.log('CreateTaskDialog - update mutation error:', error);
			console.log('CreateTaskDialog - update mutation error details:', {
				message: error.message,
				name: error.name,
				stack: error.stack,
			});
			toast({
				title: 'Ошибка',
				description: error.message || 'Не удалось обновить задачу.',
				variant: 'destructive',
			});
		},
	});

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();

		if (!title.trim()) {
			toast({
				title: 'Ошибка',
				description: 'Название задачи обязательно',
				variant: 'destructive',
			});
			return;
		}

		const taskData = {
			title: title.trim(),
			description: description.trim() || undefined,
			deadline: deadline ? deadline : undefined,
			quadrant,
			priority,
		};

		console.log('CreateTaskDialog - handleSubmit called with:', {
			taskData,
			isEditing: !!task,
			currentTask: task,
		});

		if (task) {
			// Обновление существующей задачи
			console.log('CreateTaskDialog - Updating existing task');
			console.log('CreateTaskDialog - Task data to update:', taskData);
			console.log('CreateTaskDialog - Current task:', task);
			updateTaskMutation.mutate(taskData);
		} else {
			// Создание новой задачи
			console.log('CreateTaskDialog - Creating new task');
			createTaskMutation.mutate(taskData);
		}
	};

	const quadrantOptions = [
		{
			value: TaskQuadrant.URGENT_IMPORTANT,
			label: '⏰ Срочно и Важно',
			desc: 'Сделать Первым',
		},
		{
			value: TaskQuadrant.IMPORTANT_NOT_URGENT,
			label: '📅 Важно, Не Срочно',
			desc: 'Запланировать',
		},
		{
			value: TaskQuadrant.URGENT_NOT_IMPORTANT,
			label: '🤝 Срочно, Не Важно',
			desc: 'Делегировать',
		},
		{
			value: TaskQuadrant.NOT_URGENT_NOT_IMPORTANT,
			label: '🗑 Не Срочно, Не Важно',
			desc: 'Устранить',
		},
	];

	const priorityOptions = [
		{ value: TaskPriority.LOW, label: 'Низкий' },
		{ value: TaskPriority.MEDIUM, label: 'Средний' },
		{ value: TaskPriority.HIGH, label: 'Высокий' },
	];

	return (
		<Dialog
			open={open}
			onOpenChange={onOpenChange}
		>
			<DialogContent className='sm:max-w-[500px]'>
				<DialogHeader>
					<DialogTitle>
						{task ? 'Редактировать Задачу' : 'Создать Новую Задачу'}
					</DialogTitle>
				</DialogHeader>

				<form
					onSubmit={handleSubmit}
					className='space-y-4'
				>
					<div>
						<Label htmlFor='title'>Название *</Label>
						<Input
							id='title'
							value={title}
							onChange={(e) => setTitle(e.target.value)}
							placeholder='Введите название задачи'
							required
						/>
					</div>

					<div>
						<Label htmlFor='description'>Описание</Label>
						<Textarea
							id='description'
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							placeholder='Введите описание задачи (необязательно)'
							rows={3}
						/>
					</div>

					<div>
						<Label htmlFor='deadline'>Срок Выполнения</Label>
						<Input
							id='deadline'
							type='date'
							value={deadline}
							onChange={(e) => setDeadline(e.target.value)}
						/>
					</div>

					<div>
						<Label>Квадрант *</Label>
						<RadioGroup
							value={quadrant}
							onValueChange={(value) =>
								setQuadrant(value as TaskQuadrant)
							}
							className='grid grid-cols-1 gap-2 mt-2'
						>
							{quadrantOptions.map((option) => (
								<div
									key={option.value}
									className='flex items-center space-x-2 border rounded-md p-2 hover:bg-gray-50 dark:hover:bg-gray-800'
								>
									<RadioGroupItem
										value={option.value}
										id={option.value}
									/>
									<Label
										htmlFor={option.value}
										className='flex-1 cursor-pointer'
									>
										<div className='font-medium'>
											{option.label}
										</div>
										<div className='text-sm text-gray-500'>
											{option.desc}
										</div>
									</Label>
								</div>
							))}
						</RadioGroup>
					</div>

					<div>
						<Label>Приоритет</Label>
						<RadioGroup
							value={priority}
							onValueChange={(value) =>
								setPriority(value as TaskPriority)
							}
							className='grid grid-cols-3 gap-2 mt-2'
						>
							{priorityOptions.map((option) => (
								<div
									key={option.value}
									className='flex items-center space-x-2 border rounded-md p-2 hover:bg-gray-50 dark:hover:bg-gray-800'
								>
									<RadioGroupItem
										value={option.value}
										id={option.value}
									/>
									<Label
										htmlFor={option.value}
										className='cursor-pointer'
									>
										{option.label}
									</Label>
								</div>
							))}
						</RadioGroup>
					</div>

					<div className='flex justify-end gap-2 pt-4'>
						<Button
							type='button'
							variant='outline'
							onClick={() => onOpenChange(false)}
						>
							Отмена
						</Button>
						<Button
							type='submit'
							disabled={
								createTaskMutation.isPending ||
								updateTaskMutation.isPending
							}
						>
							{createTaskMutation.isPending ||
							updateTaskMutation.isPending
								? task
									? 'Сохранение...'
									: 'Создание...'
								: task
								? 'Сохранить'
								: 'Создать Задачу'}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
