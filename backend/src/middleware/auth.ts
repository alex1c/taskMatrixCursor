import { Request, Response, NextFunction } from 'express';
import { db } from '../db/simple-db.js';

// Extend Express Request interface
declare global {
	namespace Express {
		interface Request {
			userId?: string;
			user?: any;
		}
	}
}

export async function identifyUser(
	req: Request,
	res: Response,
	next: NextFunction
) {
	try {
		// Get user ID from header or cookie
		let userId =
			(req.headers['x-user-id'] as string) || req.cookies?.userId;

		if (!userId) {
			// Create a new user if none exists
			const newUser = db.createUser('Anonymous User');
			userId = newUser.id;

			// Set cookie for future requests
			res.cookie('userId', userId, {
				httpOnly: false, // Allow JavaScript access
				secure: process.env.NODE_ENV === 'production',
				maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
			});
		}

		// Verify user exists
		const user = db.getUser(userId);

		if (!user) {
			// If user doesn't exist, create a new one and update the cookie
			const newUser = db.createUser('Anonymous User');
			userId = newUser.id;

			// Update cookie with new user ID
			res.cookie('userId', userId, {
				httpOnly: false, // Allow JavaScript access
				secure: process.env.NODE_ENV === 'production',
				maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
			});

			req.userId = userId;
			req.user = newUser;
			next();
			return;
		}

		req.userId = userId;
		req.user = user;
		next();
	} catch (error) {
		console.error('Auth middleware error:', error);
		res.status(500).json({
			success: false,
			error: 'Authentication failed',
		});
	}
}

export function requireUser(req: Request, res: Response, next: NextFunction) {
	console.log('Backend - requireUser middleware, userId:', req.userId);
	if (!req.userId) {
		console.log('Backend - requireUser middleware - No userId found');
		return res.status(401).json({
			success: false,
			error: 'User identification required',
		});
	}
	console.log('Backend - requireUser middleware - User authenticated');
	next();
}
