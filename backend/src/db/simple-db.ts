import { Task, User, UserPreferences, TaskQuadrant, TaskPriority, Theme, VisualStyle } from '../types';

// Simple in-memory storage
class SimpleDB {
  private users: Map<string, User> = new Map();
  private tasks: Map<string, Task> = new Map();
  private preferences: Map<string, UserPreferences> = new Map();

  // User methods
  createUser(name: string): User {
    const id = this.generateId();
    const user: User = {
      id,
      name,
      createdAt: new Date().toISOString(),
    };
    this.users.set(id, user);
    return user;
  }

  getUser(id: string): User | undefined {
    return this.users.get(id);
  }

  updateUser(id: string, name: string): User | undefined {
    const user = this.users.get(id);
    if (user) {
      user.name = name;
      this.users.set(id, user);
      return user;
    }
    return undefined;
  }

  // Task methods
  createTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const id = this.generateId();
    const now = new Date().toISOString();
    const task: Task = {
      id,
      ...taskData,
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.set(id, task);
    return task;
  }

  getTasks(userId: string, showCompleted: boolean = true, sortBy: string = 'date'): Task[] {
    let tasks = Array.from(this.tasks.values()).filter(task => task.userId === userId);
    
    if (!showCompleted) {
      tasks = tasks.filter(task => !task.completed);
    }

    // Sort tasks
    switch (sortBy) {
      case 'priority':
        tasks.sort((a, b) => {
          const priorityOrder = { [TaskPriority.HIGH]: 3, [TaskPriority.MEDIUM]: 2, [TaskPriority.LOW]: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
        break;
      case 'name':
        tasks.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'date':
      default:
        tasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    return tasks;
  }

  updateTask(id: string, userId: string, updateData: Partial<Task>): Task | undefined {
    const task = this.tasks.get(id);
    if (task && task.userId === userId) {
      const updatedTask = {
        ...task,
        ...updateData,
        updatedAt: new Date().toISOString(),
      };
      this.tasks.set(id, updatedTask);
      return updatedTask;
    }
    return undefined;
  }

  deleteTask(id: string, userId: string): boolean {
    const task = this.tasks.get(id);
    if (task && task.userId === userId) {
      this.tasks.delete(id);
      return true;
    }
    return false;
  }

  toggleTask(id: string, userId: string): Task | undefined {
    const task = this.tasks.get(id);
    if (task && task.userId === userId) {
      const updatedTask = {
        ...task,
        completed: !task.completed,
        updatedAt: new Date().toISOString(),
      };
      this.tasks.set(id, updatedTask);
      return updatedTask;
    }
    return undefined;
  }

  // Preferences methods
  getPreferences(userId: string): UserPreferences | undefined {
    return this.preferences.get(userId);
  }

  createPreferences(userId: string): UserPreferences {
    const preferences: UserPreferences = {
      theme: Theme.LIGHT,
      visualStyle: VisualStyle.MINIMAL,
      showCompletedTasks: true,
      sortBy: 'date',
    };
    this.preferences.set(userId, preferences);
    return preferences;
  }

  updatePreferences(userId: string, updateData: Partial<UserPreferences>): UserPreferences | undefined {
    const preferences = this.preferences.get(userId);
    if (preferences) {
      const updatedPreferences = { ...preferences, ...updateData };
      this.preferences.set(userId, updatedPreferences);
      return updatedPreferences;
    }
    return undefined;
  }

  // Statistics
  getTaskStatistics(userId: string) {
    const tasks = this.getTasks(userId, true);
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    // Count by quadrant
    const byQuadrant = {
      [TaskQuadrant.URGENT_IMPORTANT]: 0,
      [TaskQuadrant.IMPORTANT_NOT_URGENT]: 0,
      [TaskQuadrant.URGENT_NOT_IMPORTANT]: 0,
      [TaskQuadrant.NOT_URGENT_NOT_IMPORTANT]: 0,
    };

    // Count by priority
    const byPriority = {
      [TaskPriority.LOW]: 0,
      [TaskPriority.MEDIUM]: 0,
      [TaskPriority.HIGH]: 0,
    };

    tasks.forEach(task => {
      byQuadrant[task.quadrant]++;
      byPriority[task.priority]++;
    });

    // Calculate time distribution percentages
    const timeDistribution = Object.entries(byQuadrant).map(([quadrant, count]) => ({
      quadrant,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }));

    return {
      total,
      completed,
      pending,
      byQuadrant,
      byPriority,
      timeDistribution,
    };
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
}

export const db = new SimpleDB();
