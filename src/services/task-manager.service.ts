import {
  Task,
  TaskStatus,
  TaskPriority,
  CreateTaskInput,
  UpdateTaskInput,
  FilterOptions,
  SortOptions,
  SortField
} from '../models';
import { StorageService } from './storage.service';
import { generateId } from '../utils/id-generator';
import { validateTitle, validateDescription, validateTags } from '../utils/validators';
import { isOverdue } from '../utils/date-helpers';

export class TaskManagerService {
  private tasks: Task[] = [];
  private storageService: StorageService;

  constructor(storageService: StorageService) {
    this.storageService = storageService;
    this.loadTasks();
  }

  /**
   * Loads tasks from storage
   */
  private loadTasks(): void {
    this.tasks = this.storageService.loadTasks();
  }

  /**
   * Saves tasks to storage
   */
  private saveTasks(): boolean {
    return this.storageService.saveTasks(this.tasks);
  }

  /**
   * T016: Adds a new task
   */
  addTask(input: CreateTaskInput): Task | null {
    const titleValidation = validateTitle(input.title);
    if (!titleValidation.valid) {
      console.error(titleValidation.error);
      return null;
    }

    const descValidation = validateDescription(input.description);
    if (!descValidation.valid) {
      console.error(descValidation.error);
      return null;
    }

    const tagsValidation = validateTags(input.tags);
    if (!tagsValidation.valid) {
      console.error(tagsValidation.error);
      return null;
    }

    const now = new Date();
    const task: Task = {
      id: generateId(),
      title: input.title.trim(),
      description: input.description?.trim(),
      status: TaskStatus.PENDING,
      priority: input.priority || TaskPriority.MEDIUM,
      tags: input.tags?.map(t => t.trim()) || [],
      createdAt: now,
      updatedAt: now,
      dueDate: input.dueDate,
      recurrencePattern: input.recurrencePattern
    };

    this.tasks.push(task);
    this.saveTasks();

    return task;
  }

  /**
   * T017: Gets all tasks
   */
  getAllTasks(): Task[] {
    return [...this.tasks];
  }

  /**
   * T018: Updates an existing task
   */
  updateTask(id: string, input: UpdateTaskInput): Task | null {
    const taskIndex = this.tasks.findIndex(t => t.id === id);

    if (taskIndex === -1) {
      return null;
    }

    if (input.title !== undefined) {
      const titleValidation = validateTitle(input.title);
      if (!titleValidation.valid) {
        console.error(titleValidation.error);
        return null;
      }
    }

    if (input.description !== undefined) {
      const descValidation = validateDescription(input.description);
      if (!descValidation.valid) {
        console.error(descValidation.error);
        return null;
      }
    }

    if (input.tags !== undefined) {
      const tagsValidation = validateTags(input.tags);
      if (!tagsValidation.valid) {
        console.error(tagsValidation.error);
        return null;
      }
    }

    const task = this.tasks[taskIndex];
    const updatedTask: Task = {
      ...task,
      title: input.title !== undefined ? input.title.trim() : task.title,
      description: input.description !== undefined ? input.description?.trim() : task.description,
      priority: input.priority !== undefined ? input.priority : task.priority,
      tags: input.tags !== undefined ? input.tags.map(t => t.trim()) : task.tags,
      dueDate: input.dueDate !== undefined ? input.dueDate : task.dueDate,
      recurrencePattern: input.recurrencePattern !== undefined ? input.recurrencePattern : task.recurrencePattern,
      updatedAt: new Date()
    };

    this.tasks[taskIndex] = updatedTask;
    this.saveTasks();

    return updatedTask;
  }

  /**
   * T019: Deletes a task
   */
  deleteTask(id: string): boolean {
    const taskIndex = this.tasks.findIndex(t => t.id === id);

    if (taskIndex === -1) {
      return false;
    }

    this.tasks.splice(taskIndex, 1);
    this.saveTasks();

    return true;
  }

  /**
   * T020: Toggles task completion status
   */
  toggleTaskComplete(id: string): Task | null {
    const taskIndex = this.tasks.findIndex(t => t.id === id);

    if (taskIndex === -1) {
      return null;
    }

    const task = this.tasks[taskIndex];
    const now = new Date();

    const updatedTask: Task = {
      ...task,
      status: task.status === TaskStatus.COMPLETED ? TaskStatus.PENDING : TaskStatus.COMPLETED,
      completedAt: task.status === TaskStatus.PENDING ? now : undefined,
      updatedAt: now
    };

    this.tasks[taskIndex] = updatedTask;
    this.saveTasks();

    return updatedTask;
  }

  /**
   * T021: Gets a task by ID
   */
  getTaskById(id: string): Task | null {
    return this.tasks.find(t => t.id === id) || null;
  }

  /**
   * T030: Error handling for invalid task ID
   */
  taskExists(id: string): boolean {
    return this.tasks.some(t => t.id === id);
  }

  /**
   * T032: Searches tasks by keyword in title and description
   */
  searchTasks(keyword: string): Task[] {
    const lowerKeyword = keyword.toLowerCase();

    return this.tasks.filter(task =>
      task.title.toLowerCase().includes(lowerKeyword) ||
      (task.description && task.description.toLowerCase().includes(lowerKeyword))
    );
  }

  /**
   * T033: Filters tasks by various criteria
   */
  filterTasks(options: FilterOptions): Task[] {
    let filtered = [...this.tasks];

    if (options.status !== undefined) {
      filtered = filtered.filter(t => t.status === options.status);
    }

    if (options.priority !== undefined) {
      filtered = filtered.filter(t => t.priority === options.priority);
    }

    if (options.tag !== undefined) {
      filtered = filtered.filter(t => t.tags.includes(options.tag!));
    }

    if (options.overdue) {
      filtered = filtered.filter(t =>
        t.dueDate && isOverdue(t.dueDate) && t.status !== TaskStatus.COMPLETED
      );
    }

    return filtered;
  }

  /**
   * T034: Sorts tasks by specified criteria
   */
  sortTasks(tasks: Task[], options: SortOptions): Task[] {
    const sorted = [...tasks];

    sorted.sort((a, b) => {
      let comparison = 0;

      switch (options.field) {
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;

        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;

        case 'createdAt':
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;

        case 'dueDate':
          if (!a.dueDate && !b.dueDate) comparison = 0;
          else if (!a.dueDate) comparison = 1;
          else if (!b.dueDate) comparison = -1;
          else comparison = a.dueDate.getTime() - b.dueDate.getTime();
          break;
      }

      return options.order === 'desc' ? -comparison : comparison;
    });

    return sorted;
  }

  /**
   * T051: Sets due date for a task
   */
  setDueDate(id: string, dueDate: Date | undefined): Task | null {
    return this.updateTask(id, { dueDate });
  }

  /**
   * T052: Gets overdue tasks
   */
  getOverdueTasks(): Task[] {
    return this.filterTasks({ overdue: true });
  }

  /**
   * T053: Checks for upcoming reminders
   */
  checkReminders(): Task[] {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(23, 59, 59, 999);

    return this.tasks.filter(task => {
      if (!task.dueDate || task.status === TaskStatus.COMPLETED) {
        return false;
      }

      const dueDate = new Date(task.dueDate);
      return dueDate <= tomorrow;
    });
  }

  /**
   * Gets all unique tags from tasks
   */
  getAllTags(): string[] {
    const tagSet = new Set<string>();
    this.tasks.forEach(task => {
      task.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }

  /**
   * Reloads tasks from storage
   */
  refresh(): void {
    this.loadTasks();
  }
}
