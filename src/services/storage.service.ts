import * as fs from 'fs';
import * as path from 'path';
import { Task, TaskStorage } from '../models';

const STORAGE_VERSION = '1.0.0';
const DEFAULT_STORAGE_PATH = path.join(process.cwd(), 'data', 'tasks.json');

export class StorageService {
  private storagePath: string;

  constructor(storagePath: string = DEFAULT_STORAGE_PATH) {
    this.storagePath = storagePath;
    this.ensureStorageDirectory();
  }

  /**
   * Ensures the storage directory exists
   */
  private ensureStorageDirectory(): void {
    const dir = path.dirname(this.storagePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  /**
   * Creates initial storage structure
   */
  private createInitialStorage(): TaskStorage {
    const now = new Date();
    return {
      tasks: [],
      metadata: {
        version: STORAGE_VERSION,
        createdAt: now,
        updatedAt: now
      }
    };
  }

  /**
   * Loads tasks from storage file
   */
  loadTasks(): Task[] {
    try {
      if (!fs.existsSync(this.storagePath)) {
        const initialStorage = this.createInitialStorage();
        this.saveStorage(initialStorage);
        return [];
      }

      const data = fs.readFileSync(this.storagePath, 'utf-8');
      const storage: TaskStorage = JSON.parse(data);

      return storage.tasks.map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
        completedAt: task.completedAt ? new Date(task.completedAt) : undefined,
        recurrencePattern: task.recurrencePattern ? {
          ...task.recurrencePattern,
          endDate: task.recurrencePattern.endDate ? new Date(task.recurrencePattern.endDate) : undefined
        } : undefined
      }));
    } catch (error) {
      console.error('Error loading tasks:', error);
      return [];
    }
  }

  /**
   * Saves tasks to storage file
   */
  saveTasks(tasks: Task[]): boolean {
    try {
      let storage: TaskStorage;

      if (fs.existsSync(this.storagePath)) {
        const data = fs.readFileSync(this.storagePath, 'utf-8');
        storage = JSON.parse(data);
        storage.tasks = tasks;
        storage.metadata.updatedAt = new Date();
      } else {
        storage = this.createInitialStorage();
        storage.tasks = tasks;
      }

      this.saveStorage(storage);
      return true;
    } catch (error) {
      console.error('Error saving tasks:', error);
      return false;
    }
  }

  /**
   * Saves the complete storage object to file
   */
  private saveStorage(storage: TaskStorage): void {
    this.ensureStorageDirectory();
    const data = JSON.stringify(storage, null, 2);
    fs.writeFileSync(this.storagePath, data, 'utf-8');
  }

  /**
   * Gets the storage file path
   */
  getStoragePath(): string {
    return this.storagePath;
  }

  /**
   * Checks if storage file exists
   */
  storageExists(): boolean {
    return fs.existsSync(this.storagePath);
  }

  /**
   * Deletes the storage file (useful for testing)
   */
  clearStorage(): boolean {
    try {
      if (fs.existsSync(this.storagePath)) {
        fs.unlinkSync(this.storagePath);
      }
      return true;
    } catch (error) {
      console.error('Error clearing storage:', error);
      return false;
    }
  }
}
