import { Check, Trash2, Edit, Calendar, Flag } from 'lucide-react';
import { Task, TaskPriority } from '../types';
import { Button } from './ui/button';
import { formatDate, getDeadlineColor } from '../lib/utils';

interface TaskCardProps {
	task: Task;
	onToggle: (taskId: string) => void;
	onDelete: (taskId: string) => void;
	onEdit: (task: Task) => void;
}

const priorityColors = {
	[TaskPriority.HIGH]: 'priority-high',
	[TaskPriority.MEDIUM]: 'priority-medium',
	[TaskPriority.LOW]: 'priority-low',
};

const priorityIcons = {
	[TaskPriority.HIGH]: '🔴',
	[TaskPriority.MEDIUM]: '🟡',
	[TaskPriority.LOW]: '🟢',
};

export function TaskCard({ task, onToggle, onDelete, onEdit }: TaskCardProps) {
	return (
		<div className={`task-card ${task.completed ? 'completed' : ''}`}>
			<div className='flex items-start justify-between gap-2'>
				<div className='flex-1 min-w-0'>
					<div className='flex items-center gap-2 mb-2'>
						<button
							onClick={() => onToggle(task.id)}
							className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
								task.completed
									? 'bg-primary border-primary text-primary-foreground'
									: 'border-muted-foreground hover:border-primary'
							}`}
						>
							{task.completed && <Check className='w-3 h-3' />}
						</button>

						<h4
							className={`font-medium text-sm ${
								task.completed ? 'line-through' : ''
							}`}
						>
							{task.title}
						</h4>
					</div>

					{task.description && (
						<p className='text-xs text-muted-foreground mb-2 line-clamp-2'>
							{task.description}
						</p>
					)}

					<div className='flex items-center gap-2 flex-wrap'>
						<span
							className={`priority-badge ${
								priorityColors[task.priority]
							}`}
						>
							{priorityIcons[task.priority]}{' '}
							{task.priority === TaskPriority.HIGH
								? 'Высокий'
								: task.priority === TaskPriority.MEDIUM
								? 'Средний'
								: 'Низкий'}
						</span>

						{task.deadline && (
							<div className='flex items-center gap-1 text-xs'>
								<Calendar className='w-3 h-3' />
								<span
									className={getDeadlineColor(task.deadline)}
								>
									{formatDate(task.deadline)}
								</span>
							</div>
						)}
					</div>
				</div>

				<div className='flex items-center gap-1'>
					<Button
						variant='ghost'
						size='sm'
						className='h-6 w-6 p-0'
						onClick={() => onEdit(task)}
					>
						<Edit className='w-3 h-3' />
					</Button>

					<Button
						variant='ghost'
						size='sm'
						className='h-6 w-6 p-0 text-destructive hover:text-destructive'
						onClick={() => onDelete(task.id)}
					>
						<Trash2 className='w-3 h-3' />
					</Button>
				</div>
			</div>
		</div>
	);
}
