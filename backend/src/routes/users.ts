import { Router, Request, Response } from 'express';
import { db } from '../db/simple-db.js';
import { Theme, VisualStyle } from '../types';
import { requireUser } from '../middleware/auth.js';

const router = Router();

// Get current user
router.get('/me', requireUser, async (req: Request, res: Response) => {
	try {
		const userId = req.userId!;
		const user = db.getUser(userId);

		if (!user) {
			return res.status(404).json({
				success: false,
				error: 'User not found',
			});
		}

		res.json({
			success: true,
			data: user,
		});
	} catch (error) {
		console.error('Error fetching user:', error);
		res.status(500).json({
			success: false,
			error: 'Failed to fetch user',
		});
	}
});

// Update user name
router.put('/me', requireUser, async (req: Request, res: Response) => {
	try {
		const userId = req.userId!;
		const { name } = req.body;

		if (!name || name.trim().length === 0) {
			return res.status(400).json({
				success: false,
				error: 'Name is required',
			});
		}

		const updatedUser = db.updateUser(userId, name.trim());

		if (!updatedUser) {
			return res.status(404).json({
				success: false,
				error: 'User not found',
			});
		}

		res.json({
			success: true,
			data: updatedUser,
		});
	} catch (error) {
		console.error('Error updating user:', error);
		res.status(500).json({
			success: false,
			error: 'Failed to update user',
		});
	}
});

// Get user preferences
router.get('/preferences', requireUser, async (req: Request, res: Response) => {
	try {
		const userId = req.userId!;
		let preferences = db.getPreferences(userId);

		if (!preferences) {
			// Create default preferences
			preferences = db.createPreferences(userId);
		}

		res.json({
			success: true,
			data: preferences,
		});
	} catch (error) {
		console.error('Error fetching preferences:', error);
		res.status(500).json({
			success: false,
			error: 'Failed to fetch preferences',
		});
	}
});

// Update user preferences
router.put('/preferences', requireUser, async (req: Request, res: Response) => {
	try {
		const userId = req.userId!;
		const { theme, visualStyle, showCompletedTasks, sortBy } = req.body;

		const updateData: any = {};
		if (theme !== undefined) updateData.theme = theme;
		if (visualStyle !== undefined) updateData.visualStyle = visualStyle;
		if (showCompletedTasks !== undefined)
			updateData.showCompletedTasks = showCompletedTasks;
		if (sortBy !== undefined) updateData.sortBy = sortBy;

		const updatedPreferences = db.updatePreferences(userId, updateData);

		if (!updatedPreferences) {
			// Create preferences if they don't exist
			const newPreferences = db.createPreferences(userId);
			const finalPreferences =
				db.updatePreferences(userId, updateData) || newPreferences;

			res.json({
				success: true,
				data: finalPreferences,
			});
		} else {
			res.json({
				success: true,
				data: updatedPreferences,
			});
		}
	} catch (error) {
		console.error('Error updating preferences:', error);
		res.status(500).json({
			success: false,
			error: 'Failed to update preferences',
		});
	}
});

export default router;
