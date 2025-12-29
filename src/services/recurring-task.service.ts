import {
  Task,
  TaskStatus,
  RecurrenceType,
  RecurrencePattern,
  DayOfWeek
} from '../models';
import { TaskManagerService } from './task-manager.service';
import { addDays, addWeeks, addMonths, addYears, getDayOfWeek } from '../utils/date-helpers';

export class RecurringTaskService {
  private taskManager: TaskManagerService;

  constructor(taskManager: TaskManagerService) {
    this.taskManager = taskManager;
  }

  /**
   * T048: Sets recurrence pattern for a task
   */
  setRecurrencePattern(taskId: string, pattern: RecurrencePattern): Task | null {
    return this.taskManager.updateTask(taskId, { recurrencePattern: pattern });
  }

  /**
   * T049: Calculates the next occurrence date based on recurrence pattern
   */
  calculateNextOccurrence(fromDate: Date, pattern: RecurrencePattern): Date | null {
    // T062: Check end conditions first
    if (pattern.endDate && fromDate >= pattern.endDate) {
      return null;
    }

    if (pattern.occurrenceLimit !== undefined && pattern.occurrenceCount !== undefined) {
      if (pattern.occurrenceCount >= pattern.occurrenceLimit) {
        return null;
      }
    }

    let nextDate: Date;

    switch (pattern.type) {
      case RecurrenceType.DAILY:
        nextDate = addDays(fromDate, pattern.interval);
        break;

      case RecurrenceType.WEEKLY:
        if (pattern.daysOfWeek && pattern.daysOfWeek.length > 0) {
          nextDate = this.getNextWeeklyOccurrence(fromDate, pattern.interval, pattern.daysOfWeek);
        } else {
          nextDate = addWeeks(fromDate, pattern.interval);
        }
        break;

      case RecurrenceType.MONTHLY:
        nextDate = addMonths(fromDate, pattern.interval);
        if (pattern.dayOfMonth) {
          nextDate.setDate(Math.min(pattern.dayOfMonth, this.getDaysInMonth(nextDate)));
        }
        break;

      case RecurrenceType.YEARLY:
        nextDate = addYears(fromDate, pattern.interval);
        break;

      default:
        return null;
    }

    // Check if next date exceeds end date
    if (pattern.endDate && nextDate > pattern.endDate) {
      return null;
    }

    return nextDate;
  }

  /**
   * Gets the next occurrence date for weekly recurrence with specific days
   */
  private getNextWeeklyOccurrence(fromDate: Date, interval: number, daysOfWeek: DayOfWeek[]): Date {
    const sortedDays = [...daysOfWeek].sort((a, b) => a - b);
    const currentDay = getDayOfWeek(fromDate);

    // Find next day in the current week
    for (const day of sortedDays) {
      if (day > currentDay) {
        const daysUntil = day - currentDay;
        return addDays(fromDate, daysUntil);
      }
    }

    // Move to the next week and pick the first day
    const daysUntilNextWeek = 7 - currentDay + sortedDays[0];
    const baseDate = addDays(fromDate, daysUntilNextWeek);

    // If interval > 1, add additional weeks
    if (interval > 1) {
      return addWeeks(baseDate, interval - 1);
    }

    return baseDate;
  }

  /**
   * Gets the number of days in a month
   */
  private getDaysInMonth(date: Date): number {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  }

  /**
   * T050: Generates recurring task instances
   */
  generateRecurringInstances(task: Task): Task | null {
    if (!task.recurrencePattern) {
      return null;
    }

    const nextDate = this.calculateNextOccurrence(
      task.dueDate || task.createdAt,
      task.recurrencePattern
    );

    if (!nextDate) {
      return null;
    }

    // Create new task instance
    const newTask = this.taskManager.addTask({
      title: task.title,
      description: task.description,
      priority: task.priority,
      tags: task.tags,
      dueDate: nextDate,
      recurrencePattern: {
        ...task.recurrencePattern,
        occurrenceCount: (task.recurrencePattern.occurrenceCount || 0) + 1
      }
    });

    return newTask;
  }

  /**
   * T061: Handles recurring task completion (maintains pattern)
   */
  handleRecurringTaskCompletion(task: Task): Task | null {
    if (!task.recurrencePattern) {
      return null;
    }

    // Update the original task's occurrence count
    const updatedPattern: RecurrencePattern = {
      ...task.recurrencePattern,
      occurrenceCount: (task.recurrencePattern.occurrenceCount || 0) + 1
    };

    // Check if we've reached the occurrence limit
    if (updatedPattern.occurrenceLimit !== undefined &&
        updatedPattern.occurrenceCount !== undefined &&
        updatedPattern.occurrenceCount >= updatedPattern.occurrenceLimit) {
      // Remove the recurrence pattern from the completed task
      this.taskManager.updateTask(task.id, { recurrencePattern: undefined });
      return null;
    }

    // Generate the next recurring instance
    const nextTask = this.generateRecurringInstances(task);

    // Update the original task to remove recurrence (it's now complete)
    this.taskManager.updateTask(task.id, { recurrencePattern: undefined });

    return nextTask;
  }

  /**
   * T062: Checks and applies end conditions for recurring tasks
   */
  isRecurrenceEnded(pattern: RecurrencePattern): boolean {
    const now = new Date();

    if (pattern.endDate && now > pattern.endDate) {
      return true;
    }

    if (pattern.occurrenceLimit !== undefined && pattern.occurrenceCount !== undefined) {
      return pattern.occurrenceCount >= pattern.occurrenceLimit;
    }

    return false;
  }

  /**
   * Processes all recurring tasks and generates new instances as needed
   */
  processRecurringTasks(): void {
    const tasks = this.taskManager.getAllTasks();
    const now = new Date();

    for (const task of tasks) {
      if (task.recurrencePattern && task.dueDate && task.dueDate < now && task.status !== TaskStatus.COMPLETED) {
        // Auto-generate next instance for overdue recurring tasks
        // This is a passive check - actual generation happens on completion
      }
    }
  }
}
