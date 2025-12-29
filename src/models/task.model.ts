/**
 * Task Model - Core data structures for the Todo application
 */

export enum TaskStatus {
  PENDING = 'pending',
  COMPLETED = 'completed'
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export enum RecurrenceType {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly'
}

export enum DayOfWeek {
  MONDAY = 1,
  TUESDAY = 2,
  WEDNESDAY = 3,
  THURSDAY = 4,
  FRIDAY = 5,
  SATURDAY = 6,
  SUNDAY = 7
}

export interface RecurrencePattern {
  type: RecurrenceType;
  interval: number;
  endDate?: Date;
  occurrenceLimit?: number;
  daysOfWeek?: DayOfWeek[];
  dayOfMonth?: number;
  occurrenceCount?: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  completedAt?: Date;
  recurrencePattern?: RecurrencePattern;
}

export interface TaskStorage {
  tasks: Task[];
  metadata: {
    version: string;
    createdAt: Date;
    updatedAt: Date;
  };
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
  tags?: string[];
  dueDate?: Date;
  recurrencePattern?: RecurrencePattern;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  tags?: string[];
  dueDate?: Date;
  recurrencePattern?: RecurrencePattern;
}

export interface FilterOptions {
  status?: TaskStatus;
  priority?: TaskPriority;
  tag?: string;
  overdue?: boolean;
}

export type SortField = 'priority' | 'title' | 'createdAt' | 'dueDate';
export type SortOrder = 'asc' | 'desc';

export interface SortOptions {
  field: SortField;
  order: SortOrder;
}
