import { Router, Request, Response } from 'express';
import { db } from '../db/simple-db.js';
import { TaskQuadrant, TaskPriority, UpdateTaskSchema } from '../types';
import { requireUser } from '../middleware/auth.js';

const router = Router();

// Get all tasks for a user
router.get('/', requireUser, async (req: Request, res: Response) => {
	try {
		const { showCompleted = 'true', sortBy = 'date' } = req.query;
		const userId = req.userId!;

		const userTasks = db.getTasks(
			userId,
			showCompleted === 'true',
			sortBy as string
		);

		res.json({
			success: true,
			data: userTasks,
		});
	} catch (error) {
		console.error('Error fetching tasks:', error);
		res.status(500).json({
			success: false,
			error: 'Failed to fetch tasks',
		});
	}
});

// Get task statistics
router.get('/statistics', requireUser, async (req: Request, res: Response) => {
	try {
		const userId = req.userId!;
		const statistics = db.getTaskStatistics(userId);

		res.json({
			success: true,
			data: statistics,
		});
	} catch (error) {
		console.error('Error fetching statistics:', error);
		res.status(500).json({
			success: false,
			error: 'Failed to fetch statistics',
		});
	}
});

// Create a new task
router.post('/', requireUser, async (req: Request, res: Response) => {
	try {
		const {
			title,
			description,
			deadline,
			quadrant,
			priority = TaskPriority.MEDIUM,
		} = req.body;
		const userId = req.userId!;

		if (!title || !quadrant) {
			return res.status(400).json({
				success: false,
				error: 'Title and quadrant are required',
			});
		}

		const newTask = db.createTask({
			title,
			description,
			deadline,
			completed: false,
			quadrant,
			priority,
			userId,
		});

		res.status(201).json({
			success: true,
			data: newTask,
		});
	} catch (error) {
		console.error('Error creating task:', error);
		res.status(500).json({
			success: false,
			error: 'Failed to create task',
		});
	}
});

// Update a task
router.put('/:id', requireUser, async (req: Request, res: Response) => {
	try {
		const { id } = req.params;
		const userId = req.userId!;
		const updateData = req.body;

		console.log('Backend - Updating task:', { id, userId, updateData });

		// Валидируем данные обновления
		try {
			const validatedData = UpdateTaskSchema.parse(updateData);
			console.log('Backend - Validated update data:', validatedData);

			const updatedTask = db.updateTask(id, userId, validatedData);

			console.log('Backend - Updated task result:', updatedTask);

			if (!updatedTask) {
				console.log('Backend - Task not found');
				return res.status(404).json({
					success: false,
					error: 'Task not found',
				});
			}

			console.log('Backend - Sending success response');
			res.json({
				success: true,
				data: updatedTask,
			});
		} catch (validationError) {
			console.error('Backend - Validation error:', validationError);
			return res.status(400).json({
				success: false,
				error: 'Invalid update data',
			});
		}
	} catch (error) {
		console.error('Error updating task:', error);
		res.status(500).json({
			success: false,
			error: 'Failed to update task',
		});
	}
});

// Delete a task
router.delete('/:id', requireUser, async (req: Request, res: Response) => {
	try {
		const { id } = req.params;
		const userId = req.userId!;

		const deleted = db.deleteTask(id, userId);

		if (!deleted) {
			return res.status(404).json({
				success: false,
				error: 'Task not found',
			});
		}

		res.json({
			success: true,
			data: { message: 'Task deleted successfully' },
		});
	} catch (error) {
		console.error('Error deleting task:', error);
		res.status(500).json({
			success: false,
			error: 'Failed to delete task',
		});
	}
});

// Toggle task completion
router.patch(
	'/:id/toggle',
	requireUser,
	async (req: Request, res: Response) => {
		try {
			const { id } = req.params;
			const userId = req.userId!;

			const updatedTask = db.toggleTask(id, userId);

			if (!updatedTask) {
				return res.status(404).json({
					success: false,
					error: 'Task not found',
				});
			}

			res.json({
				success: true,
				data: updatedTask,
			});
		} catch (error) {
			console.error('Error toggling task:', error);
			res.status(500).json({
				success: false,
				error: 'Failed to toggle task',
			});
		}
	}
);

export default router;
