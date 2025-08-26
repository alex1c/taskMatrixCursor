import {
	Task,
	CreateTask,
	UpdateTask,
	User,
	CreateUser,
	UserPreferences,
	TaskStatistics,
} from '../types';

const API_BASE = '/api';

class ApiClient {
	private async request<T>(
		endpoint: string,
		options: RequestInit = {}
	): Promise<T> {
		console.log('API request:', `${API_BASE}${endpoint}`, options);

		const response = await fetch(`${API_BASE}${endpoint}`, {
			headers: {
				'Content-Type': 'application/json',
				...options.headers,
			},
			credentials: 'include',
			...options,
		});

		console.log('API response status:', response.status);

		if (!response.ok) {
			const error = await response
				.json()
				.catch(() => ({ error: 'Network error' }));
			throw new Error(error.error || `HTTP ${response.status}`);
		}

		const data = await response.json();
		console.log('API response data:', data);
		return data;
	}

	// Task endpoints
	async getTasks(params?: {
		showCompleted?: boolean;
		sortBy?: string;
	}): Promise<{ success: boolean; data: Task[] }> {
		const searchParams = new URLSearchParams();
		if (params?.showCompleted !== undefined) {
			searchParams.append(
				'showCompleted',
				params.showCompleted.toString()
			);
		}
		if (params?.sortBy) {
			searchParams.append('sortBy', params.sortBy);
		}

		const query = searchParams.toString()
			? `?${searchParams.toString()}`
			: '';
		return this.request(`/tasks${query}`);
	}

	async getTaskStatistics(): Promise<{
		success: boolean;
		data: TaskStatistics;
	}> {
		return this.request('/tasks/statistics');
	}

	async createTask(
		task: CreateTask
	): Promise<{ success: boolean; data: Task }> {
		return this.request('/tasks', {
			method: 'POST',
			body: JSON.stringify(task),
		});
	}

	async updateTask(
		id: string,
		task: UpdateTask
	): Promise<{ success: boolean; data: Task }> {
		return this.request(`/tasks/${id}`, {
			method: 'PUT',
			body: JSON.stringify(task),
		});
	}

	async deleteTask(
		id: string
	): Promise<{ success: boolean; data: { message: string } }> {
		return this.request(`/tasks/${id}`, {
			method: 'DELETE',
		});
	}

	async toggleTask(id: string): Promise<{ success: boolean; data: Task }> {
		return this.request(`/tasks/${id}/toggle`, {
			method: 'PATCH',
		});
	}

	// User endpoints
	async getCurrentUser(): Promise<{ success: boolean; data: User }> {
		return this.request('/users/me');
	}

	async updateUser(data: {
		name: string;
	}): Promise<{ success: boolean; data: User }> {
		return this.request('/users/me', {
			method: 'PUT',
			body: JSON.stringify(data),
		});
	}

	async getUserPreferences(): Promise<{
		success: boolean;
		data: UserPreferences;
	}> {
		return this.request('/users/preferences');
	}

	async updateUserPreferences(
		preferences: Partial<UserPreferences>
	): Promise<{ success: boolean; data: UserPreferences }> {
		return this.request('/users/preferences', {
			method: 'PUT',
			body: JSON.stringify(preferences),
		});
	}

	// Health check
	async healthCheck(): Promise<{
		success: boolean;
		message: string;
		timestamp: string;
	}> {
		return this.request('/health');
	}
}

export const apiClient = new ApiClient();
