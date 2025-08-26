import { z } from 'zod';

// Task quadrants based on Eisenhower Matrix
export enum TaskQuadrant {
  URGENT_IMPORTANT = 'urgent_important',
  IMPORTANT_NOT_URGENT = 'important_not_urgent',
  URGENT_NOT_IMPORTANT = 'urgent_not_important',
  NOT_URGENT_NOT_IMPORTANT = 'not_urgent_not_important',
}

// Task priority levels
export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

// Theme options
export enum Theme {
  LIGHT = 'light',
  DARK = 'dark',
}

// Visual style options
export enum VisualStyle {
  MINIMAL = 'minimal',
  RETRO = 'retro',
  NEON = 'neon',
}

// Zod schemas for validation
export const TaskSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  deadline: z.string().optional(),
  completed: z.boolean().default(false),
  quadrant: z.nativeEnum(TaskQuadrant),
  priority: z.nativeEnum(TaskPriority).default(TaskPriority.MEDIUM),
  userId: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const CreateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  deadline: z.string().optional(),
  quadrant: z.nativeEnum(TaskQuadrant),
  priority: z.nativeEnum(TaskPriority).default(TaskPriority.MEDIUM),
});

export const UpdateTaskSchema = CreateTaskSchema.partial();

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.string(),
});

export const CreateUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
});

export const UserPreferencesSchema = z.object({
  theme: z.nativeEnum(Theme).default(Theme.LIGHT),
  visualStyle: z.nativeEnum(VisualStyle).default(VisualStyle.MINIMAL),
  showCompletedTasks: z.boolean().default(true),
  sortBy: z.enum(['date', 'priority', 'name']).default('date'),
});

export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
});

export const TaskStatisticsSchema = z.object({
  total: z.number(),
  completed: z.number(),
  pending: z.number(),
  byPriority: z.record(z.string(), z.number()),
  byQuadrant: z.record(z.string(), z.number()),
  timeDistribution: z.array(z.object({
    quadrant: z.string(),
    count: z.number(),
    percentage: z.number(),
  })),
});

// TypeScript types
export type Task = z.infer<typeof TaskSchema>;
export type CreateTask = z.infer<typeof CreateTaskSchema>;
export type UpdateTask = z.infer<typeof UpdateTaskSchema>;
export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;
export type ApiResponse = z.infer<typeof ApiResponseSchema>;
export type TaskStatistics = z.infer<typeof TaskStatisticsSchema>;
