import { DueStatus } from '../types/workflow';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function getLocalTodayString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidDateString(value: string | null | undefined): value is string {
  if (!value || !DATE_PATTERN.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export function getDueStatus(dueDate: string | null, completed: boolean, todayOverride?: string): DueStatus {
  if (!isValidDateString(dueDate)) {
    return 'unset';
  }
  if (completed) {
    return 'completed';
  }
  const today = todayOverride ?? getLocalTodayString();
  if (dueDate === today) {
    return 'today';
  }
  if (dueDate < today) {
    return 'overdue';
  }
  return 'scheduled';
}

export function isTaskOverdue(dueDate: string | null, completed: boolean, todayOverride?: string): boolean {
  return getDueStatus(dueDate, completed, todayOverride) === 'overdue';
}

export function formatDisplayDate(dueDate: string | null): string {
  if (!isValidDateString(dueDate)) {
    return '마감일 미설정';
  }
  return dueDate;
}

export function getDaysRemaining(targetDate: string | null, todayOverride?: string): number | null {
  if (!isValidDateString(targetDate)) {
    return null;
  }
  const today = todayOverride ?? getLocalTodayString();
  if (!isValidDateString(today)) {
    return null;
  }

  const [ty, tm, td] = targetDate.split('-').map(Number);
  const [ny, nm, nd] = today.split('-').map(Number);

  const targetLocalMidnight = new Date(ty, tm - 1, td).getTime();
  const todayLocalMidnight = new Date(ny, nm - 1, nd).getTime();

  return Math.round((targetLocalMidnight - todayLocalMidnight) / 86_400_000);
}
