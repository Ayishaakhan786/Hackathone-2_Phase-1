import { TaskManagerService } from '../services/task-manager.service';
import { RecurringTaskService } from '../services/recurring-task.service';
import { StorageService } from '../services/storage.service';
import {
  Task,
  TaskStatus,
  TaskPriority,
  RecurrenceType,
  RecurrencePattern,
  SortField,
  SortOrder
} from '../models';
import {
  displayHeader,
  displayMainMenu,
  displayTaskList,
  displayTask,
  displaySuccess,
  displayError,
  displayWarning,
  displayInfo,
  displayReminders,
  displayFilterMenu,
  displaySortMenu,
  displaySortOrderMenu,
  displayRecurrenceMenu,
  displayPriorityMenu,
  clearScreen
} from './display';
import {
  initializeInput,
  closeInput,
  prompt,
  promptNumber,
  promptConfirm,
  promptRequired,
  promptOptional,
  promptDate,
  promptTags,
  pressEnterToContinue
} from './user-input';
import { parseMenuChoice, validateDateFormat } from '../utils/validators';

export class CLIApp {
  private taskManager: TaskManagerService;
  private recurringTaskService: RecurringTaskService;
  private running: boolean = false;

  constructor() {
    const storageService = new StorageService();
    this.taskManager = new TaskManagerService(storageService);
    this.recurringTaskService = new RecurringTaskService(this.taskManager);
  }

  /**
   * Starts the CLI application
   */
  async start(): Promise<void> {
    this.running = true;
    initializeInput();

    clearScreen();
    displayHeader();

    // T056: Display reminders on startup
    const tasks = this.taskManager.getAllTasks();
    displayReminders(tasks);

    // Process any recurring tasks
    this.recurringTaskService.processRecurringTasks();

    while (this.running) {
      await this.showMainMenu();
    }

    closeInput();
  }

  /**
   * T027: Main menu loop
   */
  private async showMainMenu(): Promise<void> {
    displayMainMenu();
    const choice = await prompt('Enter your choice: ');

    const validation = parseMenuChoice(choice, 0, 10);
    if (!validation.valid) {
      displayError(validation.error!);
      await pressEnterToContinue();
      return;
    }

    switch (validation.value) {
      case 1:
        await this.viewAllTasks();
        break;
      case 2:
        await this.addTask();
        break;
      case 3:
        await this.updateTask();
        break;
      case 4:
        await this.deleteTask();
        break;
      case 5:
        await this.toggleComplete();
        break;
      case 6:
        await this.searchTasks();
        break;
      case 7:
        await this.filterTasks();
        break;
      case 8:
        await this.sortTasks();
        break;
      case 9:
        await this.setRecurringTask();
        break;
      case 10:
        await this.setDueDate();
        break;
      case 0:
        await this.exit();
        break;
    }
  }

  /**
   * T023: View all tasks handler
   */
  private async viewAllTasks(): Promise<void> {
    const tasks = this.taskManager.getAllTasks();
    displayTaskList(tasks, 'All Tasks');

    if (tasks.length > 0) {
      const viewDetail = await promptConfirm('Would you like to view task details?');
      if (viewDetail) {
        const taskNum = await promptNumber('Enter task number: ', 1, tasks.length);
        if (taskNum !== null) {
          displayTask(tasks[taskNum - 1]);
        }
      }
    }

    await pressEnterToContinue();
  }

  /**
   * T022, T038, T039: Add task handler with priority and tags
   */
  private async addTask(): Promise<void> {
    console.log('\n➕ Add New Task');
    console.log('─────────────────────────────────────');

    const title = await promptRequired('Enter task title: ');
    if (!title) {
      displayError('Task title is required.');
      await pressEnterToContinue();
      return;
    }

    const description = await promptOptional('Enter description (optional): ');

    // T038: Priority input
    displayPriorityMenu();
    const priorityChoice = await promptNumber('Select priority: ', 1, 3);
    let priority = TaskPriority.MEDIUM;
    if (priorityChoice === 1) priority = TaskPriority.HIGH;
    else if (priorityChoice === 3) priority = TaskPriority.LOW;

    // T039: Tags input
    const tags = await promptTags('Enter tags');

    // Due date
    const setDueDate = await promptConfirm('Would you like to set a due date?');
    let dueDate: Date | undefined;
    if (setDueDate) {
      dueDate = await promptDate('Enter due date') || undefined;
    }

    const task = this.taskManager.addTask({
      title,
      description,
      priority,
      tags,
      dueDate
    });

    if (task) {
      displaySuccess(`Task "${task.title}" added successfully!`);
      displayTask(task);
    } else {
      displayError('Failed to add task.');
    }

    await pressEnterToContinue();
  }

  /**
   * T024, T040, T041: Update task handler with priority and tags modification
   */
  private async updateTask(): Promise<void> {
    const tasks = this.taskManager.getAllTasks();

    if (tasks.length === 0) {
      displayWarning('No tasks to update.');
      await pressEnterToContinue();
      return;
    }

    displayTaskList(tasks, 'Select Task to Update');

    const taskNum = await promptNumber('Enter task number: ', 1, tasks.length);
    if (taskNum === null) {
      displayError('Invalid task number.');
      await pressEnterToContinue();
      return;
    }

    const task = tasks[taskNum - 1];
    displayTask(task);

    console.log('\nWhat would you like to update?');
    console.log('  1. Title');
    console.log('  2. Description');
    console.log('  3. Priority');
    console.log('  4. Tags');
    console.log('  5. Due Date');
    console.log('  0. Cancel');

    const updateChoice = await promptNumber('Select option: ', 0, 5);

    if (updateChoice === null || updateChoice === 0) {
      displayInfo('Update cancelled.');
      await pressEnterToContinue();
      return;
    }

    let updateData: Record<string, any> = {};

    switch (updateChoice) {
      case 1:
        const newTitle = await promptRequired('Enter new title: ');
        if (newTitle) updateData.title = newTitle;
        break;

      case 2:
        const newDesc = await promptOptional('Enter new description (leave empty to clear): ');
        updateData.description = newDesc || '';
        break;

      case 3:
        // T040: Update priority
        displayPriorityMenu();
        const priorityChoice = await promptNumber('Select new priority: ', 1, 3);
        if (priorityChoice === 1) updateData.priority = TaskPriority.HIGH;
        else if (priorityChoice === 2) updateData.priority = TaskPriority.MEDIUM;
        else if (priorityChoice === 3) updateData.priority = TaskPriority.LOW;
        break;

      case 4:
        // T041: Update tags
        console.log(`Current tags: ${task.tags.join(', ') || 'None'}`);
        const newTags = await promptTags('Enter new tags');
        updateData.tags = newTags;
        break;

      case 5:
        const newDueDate = await promptDate('Enter new due date');
        updateData.dueDate = newDueDate || undefined;
        break;
    }

    if (Object.keys(updateData).length > 0) {
      const updated = this.taskManager.updateTask(task.id, updateData);
      if (updated) {
        displaySuccess('Task updated successfully!');
        displayTask(updated);
      } else {
        displayError('Failed to update task.');
      }
    }

    await pressEnterToContinue();
  }

  /**
   * T025: Delete task handler
   */
  private async deleteTask(): Promise<void> {
    const tasks = this.taskManager.getAllTasks();

    if (tasks.length === 0) {
      displayWarning('No tasks to delete.');
      await pressEnterToContinue();
      return;
    }

    displayTaskList(tasks, 'Select Task to Delete');

    const taskNum = await promptNumber('Enter task number: ', 1, tasks.length);
    if (taskNum === null) {
      displayError('Invalid task number.');
      await pressEnterToContinue();
      return;
    }

    const task = tasks[taskNum - 1];
    displayTask(task);

    const confirm = await promptConfirm(`Are you sure you want to delete "${task.title}"?`);

    if (confirm) {
      const deleted = this.taskManager.deleteTask(task.id);
      if (deleted) {
        displaySuccess(`Task "${task.title}" deleted successfully!`);
      } else {
        displayError('Failed to delete task.');
      }
    } else {
      displayInfo('Delete cancelled.');
    }

    await pressEnterToContinue();
  }

  /**
   * T026: Mark complete/incomplete handler
   */
  private async toggleComplete(): Promise<void> {
    const tasks = this.taskManager.getAllTasks();

    if (tasks.length === 0) {
      displayWarning('No tasks available.');
      await pressEnterToContinue();
      return;
    }

    displayTaskList(tasks, 'Select Task to Toggle');

    const taskNum = await promptNumber('Enter task number: ', 1, tasks.length);
    if (taskNum === null) {
      displayError('Invalid task number.');
      await pressEnterToContinue();
      return;
    }

    const task = tasks[taskNum - 1];
    const newStatus = task.status === TaskStatus.COMPLETED ? 'pending' : 'completed';

    const confirm = await promptConfirm(`Mark "${task.title}" as ${newStatus}?`);

    if (confirm) {
      const updated = this.taskManager.toggleTaskComplete(task.id);

      if (updated) {
        // Handle recurring task completion
        if (updated.status === TaskStatus.COMPLETED && updated.recurrencePattern) {
          const nextTask = this.recurringTaskService.handleRecurringTaskCompletion(updated);
          if (nextTask) {
            displaySuccess(`Task completed! Next occurrence created.`);
          } else {
            displaySuccess(`Task completed! (Recurrence ended)`);
          }
        } else {
          displaySuccess(`Task marked as ${newStatus}!`);
        }
        displayTask(updated);
      } else {
        displayError('Failed to update task status.');
      }
    } else {
      displayInfo('Action cancelled.');
    }

    await pressEnterToContinue();
  }

  /**
   * T035: Search tasks handler
   */
  private async searchTasks(): Promise<void> {
    console.log('\n🔍 Search Tasks');
    console.log('─────────────────────────────────────');

    const keyword = await promptRequired('Enter search keyword: ');
    if (!keyword) {
      displayError('Search keyword is required.');
      await pressEnterToContinue();
      return;
    }

    const results = this.taskManager.searchTasks(keyword);
    displayTaskList(results, `Search Results for "${keyword}"`);

    await pressEnterToContinue();
  }

  /**
   * T036: Filter tasks handler with submenu
   */
  private async filterTasks(): Promise<void> {
    displayFilterMenu();

    const filterChoice = await promptNumber('Select filter option: ', 0, 4);
    if (filterChoice === null || filterChoice === 0) {
      return;
    }

    let results: Task[] = [];
    let filterDesc = '';

    switch (filterChoice) {
      case 1:
        console.log('\n  1. Pending');
        console.log('  2. Completed');
        const statusChoice = await promptNumber('Select status: ', 1, 2);
        if (statusChoice === 1) {
          results = this.taskManager.filterTasks({ status: TaskStatus.PENDING });
          filterDesc = 'Pending Tasks';
        } else if (statusChoice === 2) {
          results = this.taskManager.filterTasks({ status: TaskStatus.COMPLETED });
          filterDesc = 'Completed Tasks';
        }
        break;

      case 2:
        displayPriorityMenu();
        const priorityChoice = await promptNumber('Select priority: ', 1, 3);
        if (priorityChoice === 1) {
          results = this.taskManager.filterTasks({ priority: TaskPriority.HIGH });
          filterDesc = 'High Priority Tasks';
        } else if (priorityChoice === 2) {
          results = this.taskManager.filterTasks({ priority: TaskPriority.MEDIUM });
          filterDesc = 'Medium Priority Tasks';
        } else if (priorityChoice === 3) {
          results = this.taskManager.filterTasks({ priority: TaskPriority.LOW });
          filterDesc = 'Low Priority Tasks';
        }
        break;

      case 3:
        const allTags = this.taskManager.getAllTags();
        if (allTags.length === 0) {
          displayWarning('No tags found.');
          await pressEnterToContinue();
          return;
        }
        console.log('\nAvailable tags:');
        allTags.forEach((tag, i) => console.log(`  ${i + 1}. ${tag}`));
        const tagChoice = await promptNumber('Select tag: ', 1, allTags.length);
        if (tagChoice !== null) {
          results = this.taskManager.filterTasks({ tag: allTags[tagChoice - 1] });
          filterDesc = `Tasks with tag "${allTags[tagChoice - 1]}"`;
        }
        break;

      case 4:
        results = this.taskManager.filterTasks({ overdue: true });
        filterDesc = 'Overdue Tasks';
        break;
    }

    if (filterDesc) {
      displayTaskList(results, filterDesc);
    }

    await pressEnterToContinue();
  }

  /**
   * T037: Sort tasks handler with options
   */
  private async sortTasks(): Promise<void> {
    displaySortMenu();

    const sortChoice = await promptNumber('Select sort option: ', 0, 4);
    if (sortChoice === null || sortChoice === 0) {
      return;
    }

    displaySortOrderMenu();
    const orderChoice = await promptNumber('Select order: ', 1, 2);
    if (orderChoice === null) {
      return;
    }

    let field: SortField = 'createdAt';
    let fieldDesc = '';

    switch (sortChoice) {
      case 1:
        field = 'priority';
        fieldDesc = 'Priority';
        break;
      case 2:
        field = 'title';
        fieldDesc = 'Title';
        break;
      case 3:
        field = 'createdAt';
        fieldDesc = 'Created Date';
        break;
      case 4:
        field = 'dueDate';
        fieldDesc = 'Due Date';
        break;
    }

    const order: SortOrder = orderChoice === 1 ? 'asc' : 'desc';
    const orderDesc = order === 'asc' ? 'Ascending' : 'Descending';

    const tasks = this.taskManager.getAllTasks();
    const sorted = this.taskManager.sortTasks(tasks, { field, order });

    displayTaskList(sorted, `Tasks sorted by ${fieldDesc} (${orderDesc})`);

    await pressEnterToContinue();
  }

  /**
   * T054: Set recurring task handler
   */
  private async setRecurringTask(): Promise<void> {
    const tasks = this.taskManager.getAllTasks().filter(t => !t.recurrencePattern);

    if (tasks.length === 0) {
      displayWarning('No tasks available or all tasks already have recurrence.');
      await pressEnterToContinue();
      return;
    }

    displayTaskList(tasks, 'Select Task to Set Recurrence');

    const taskNum = await promptNumber('Enter task number: ', 1, tasks.length);
    if (taskNum === null) {
      displayError('Invalid task number.');
      await pressEnterToContinue();
      return;
    }

    const task = tasks[taskNum - 1];
    displayRecurrenceMenu();

    const typeChoice = await promptNumber('Select recurrence type: ', 0, 4);
    if (typeChoice === null || typeChoice === 0) {
      displayInfo('Recurrence setup cancelled.');
      await pressEnterToContinue();
      return;
    }

    let type: RecurrenceType;
    switch (typeChoice) {
      case 1: type = RecurrenceType.DAILY; break;
      case 2: type = RecurrenceType.WEEKLY; break;
      case 3: type = RecurrenceType.MONTHLY; break;
      case 4: type = RecurrenceType.YEARLY; break;
      default: return;
    }

    const intervalStr = await prompt('Enter interval (e.g., 1 for every day/week): ');
    const interval = parseInt(intervalStr, 10);
    if (isNaN(interval) || interval < 1) {
      displayError('Invalid interval.');
      await pressEnterToContinue();
      return;
    }

    // End condition
    console.log('\nEnd condition:');
    console.log('  1. No end (continues indefinitely)');
    console.log('  2. End after date');
    console.log('  3. End after number of occurrences');

    const endChoice = await promptNumber('Select end condition: ', 1, 3);

    let endDate: Date | undefined;
    let occurrenceLimit: number | undefined;

    if (endChoice === 2) {
      endDate = await promptDate('Enter end date') || undefined;
    } else if (endChoice === 3) {
      const limitStr = await prompt('Enter number of occurrences: ');
      const limit = parseInt(limitStr, 10);
      if (!isNaN(limit) && limit > 0) {
        occurrenceLimit = limit;
      }
    }

    const pattern: RecurrencePattern = {
      type,
      interval,
      endDate,
      occurrenceLimit,
      occurrenceCount: 0
    };

    if (type === RecurrenceType.WEEKLY) {
      console.log('\nSelect days of the week (enter numbers separated by commas):');
      console.log('  1. Monday  2. Tuesday  3. Wednesday  4. Thursday');
      console.log('  5. Friday  6. Saturday  7. Sunday');
      const daysInput = await prompt('Days: ');
      const days = daysInput.split(',').map(d => parseInt(d.trim(), 10)).filter(d => d >= 1 && d <= 7);
      if (days.length > 0) {
        pattern.daysOfWeek = days;
      }
    }

    if (type === RecurrenceType.MONTHLY) {
      const dayOfMonthStr = await prompt('Enter day of month (1-31): ');
      const dayOfMonth = parseInt(dayOfMonthStr, 10);
      if (dayOfMonth >= 1 && dayOfMonth <= 31) {
        pattern.dayOfMonth = dayOfMonth;
      }
    }

    const updated = this.taskManager.updateTask(task.id, { recurrencePattern: pattern });

    if (updated) {
      displaySuccess('Recurrence pattern set successfully!');
      displayTask(updated);
    } else {
      displayError('Failed to set recurrence pattern.');
    }

    await pressEnterToContinue();
  }

  /**
   * T055: Set due date handler
   */
  private async setDueDate(): Promise<void> {
    const tasks = this.taskManager.getAllTasks();

    if (tasks.length === 0) {
      displayWarning('No tasks available.');
      await pressEnterToContinue();
      return;
    }

    displayTaskList(tasks, 'Select Task to Set Due Date');

    const taskNum = await promptNumber('Enter task number: ', 1, tasks.length);
    if (taskNum === null) {
      displayError('Invalid task number.');
      await pressEnterToContinue();
      return;
    }

    const task = tasks[taskNum - 1];

    if (task.dueDate) {
      displayInfo(`Current due date: ${task.dueDate.toISOString().split('T')[0]}`);
      const change = await promptConfirm('Would you like to change it?');
      if (!change) {
        const remove = await promptConfirm('Would you like to remove the due date?');
        if (remove) {
          const updated = this.taskManager.setDueDate(task.id, undefined);
          if (updated) {
            displaySuccess('Due date removed.');
          }
          await pressEnterToContinue();
          return;
        }
        return;
      }
    }

    const dueDate = await promptDate('Enter due date');

    if (dueDate) {
      const updated = this.taskManager.setDueDate(task.id, dueDate);
      if (updated) {
        displaySuccess('Due date set successfully!');
        displayTask(updated);
      } else {
        displayError('Failed to set due date.');
      }
    }

    await pressEnterToContinue();
  }

  /**
   * T027: Exit application
   */
  private async exit(): Promise<void> {
    const confirm = await promptConfirm('Are you sure you want to exit?');
    if (confirm) {
      displayInfo('Thank you for using Todo App. Goodbye!');
      this.running = false;
    }
  }
}
