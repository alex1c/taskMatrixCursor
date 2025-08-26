import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
	const d = new Date(date);
	return d.toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
	});
}

export function formatDateTime(date: string | Date): string {
	const d = new Date(date);
	return d.toLocaleString('en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	});
}

export function getDaysUntilDeadline(deadline: string | Date): number {
	const now = new Date();
	const deadlineDate = new Date(deadline);
	const diffTime = deadlineDate.getTime() - now.getTime();
	const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
	return diffDays;
}

export function getDeadlineColor(deadline: string | Date): string {
	const days = getDaysUntilDeadline(deadline);
	if (days < 0) return 'text-red-600 dark:text-red-400';
	if (days <= 1) return 'text-orange-600 dark:text-orange-400';
	if (days <= 3) return 'text-yellow-600 dark:text-yellow-400';
	return 'text-green-600 dark:text-green-400';
}
