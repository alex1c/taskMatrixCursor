import { z } from 'zod';

// Task Quadrant Enum
export enum TaskQuadrant {
  URGENT_IMPORTANT = 'urgent-important',
  IMPORTANT_NOT_URGENT = 'important-not-urgent',
  URGENT_NOT_IMPORTANT = 'urgent-not-important',
  NOT_URGENT_NOT_IMPORTANT = 'not-urgent-not-important'
}

// Task Priority Enum
export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

// Theme Enum
export enum Theme {
  LIGHT = 'light',
  DARK = 'dark'
}

// Visual Style Enum
export enum VisualStyle {
  RETRO = 'retro',
  MINIMAL = 'minimal',
  NEON = 'neon'
}

// Task Schema
export const TaskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  deadline: z.string().datetime().optional(),
  completed: z.boolean().default(false),
  quadrant: z.nativeEnum(TaskQuadrant),
  priority: z.nativeEnum(TaskPriority).default(TaskPriority.MEDIUM),
  userId: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

// Create Task Schema
export const CreateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  deadline: z.string().datetime().optional(),
  quadrant: z.nativeEnum(TaskQuadrant),
  priority: z.nativeEnum(TaskPriority).default(TaskPriority.MEDIUM)
});

// Update Task Schema
export const UpdateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  description: z.string().optional(),
  deadline: z.string().datetime().optional(),
  completed: z.boolean().optional(),
  quadrant: z.nativeEnum(TaskQuadrant).optional(),
  priority: z.nativeEnum(TaskPriority).optional()
});

// User Schema
export const UserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Name is required'),
  createdAt: z.string().datetime()
});

// Create User Schema
export const CreateUserSchema = z.object({
  name: z.string().min(1, 'Name is required')
});

// User Preferences Schema
export const UserPreferencesSchema = z.object({
  theme: z.nativeEnum(Theme).default(Theme.LIGHT),
  visualStyle: z.nativeEnum(VisualStyle).default(VisualStyle.MINIMAL),
  showCompletedTasks: z.boolean().default(true),
  sortBy: z.enum(['date', 'priority', 'name']).default('date')
});

// API Response Schemas
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional()
});

// Task Statistics Schema
export const TaskStatisticsSchema = z.object({
  total: z.number(),
  completed: z.number(),
  pending: z.number(),
  byQuadrant: z.record(z.nativeEnum(TaskQuadrant), z.number()),
  byPriority: z.record(z.nativeEnum(TaskPriority), z.number()),
  timeDistribution: z.array(z.object({
    quadrant: z.nativeEnum(TaskQuadrant),
    percentage: z.number()
  }))
});

// Type exports
export type Task = z.infer<typeof TaskSchema>;
export type CreateTask = z.infer<typeof CreateTaskSchema>;
export type UpdateTask = z.infer<typeof UpdateTaskSchema>;
export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;
export type ApiResponse = z.infer<typeof ApiResponseSchema>;
export type TaskStatistics = z.infer<typeof TaskStatisticsSchema>;
