import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { identifyUser } from './middleware/auth.js';
import tasksRouter from './routes/tasks.js';
import usersRouter from './routes/users.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(
	cors({
		origin:
			process.env.NODE_ENV === 'production'
				? ['https://yourdomain.com']
				: ['http://localhost:5173', 'http://127.0.0.1:5173'],
		credentials: true,
	})
);

// Request logging middleware
app.use((req, res, next) => {
	console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
	next();
});

// User identification middleware
app.use(identifyUser);

// Routes
app.use('/api/tasks', tasksRouter);
app.use('/api/users', usersRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
	res.json({
		success: true,
		message: 'Task Matrix API is running',
		timestamp: new Date().toISOString(),
	});
});

// Error handling middleware
app.use(
	(
		err: any,
		req: express.Request,
		res: express.Response,
		next: express.NextFunction
	) => {
		console.error('Unhandled error:', err);
		res.status(500).json({
			success: false,
			error: 'Internal server error',
		});
	}
);

// 404 handler
app.use('*', (req, res) => {
	res.status(404).json({
		success: false,
		error: 'Endpoint not found',
	});
});

app.listen(PORT, () => {
	console.log(`🚀 Task Matrix API server running on port ${PORT}`);
	console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});
