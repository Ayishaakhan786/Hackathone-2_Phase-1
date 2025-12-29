import { Task, TaskStatus, TaskPriority, RecurrenceType } from '../models';
import { formatDateReadable, isOverdue, getRelativeTime, isToday, isDueWithinDays } from '../utils/date-helpers';

const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

/**
 * Clears the console screen
 */
export function clearScreen(): void {
  console.clear();
}

/**
 * Displays the application header
 */
export function displayHeader(): void {
  console.log('\n' + COLORS.cyan + COLORS.bright);
  console.log('═══════════════════════════════════════════════════════════');
  console.log('                    TODO APP - Hackathon 2                  ');
  console.log('                         Phase 1                            ');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(COLORS.reset);
}

/**
 * Displays the main menu
 */
export function displayMainMenu(): void {
  console.log('\n' + COLORS.bright + '📋 Main Menu' + COLORS.reset);
  console.log('─────────────────────────────────────');
  console.log('  1. 📝 View All Tasks');
  console.log('  2. ➕ Add New Task');
  console.log('  3. ✏️  Update Task');
  console.log('  4. 🗑️  Delete Task');
  console.log('  5. ✅ Mark Task Complete/Incomplete');
  console.log('  6. 🔍 Search Tasks');
  console.log('  7. 🔽 Filter Tasks');
  console.log('  8. 📊 Sort Tasks');
  console.log('  9. 🔄 Set Recurring Task');
  console.log(' 10. 📅 Set Due Date');
  console.log('  0. 🚪 Exit');
  console.log('─────────────────────────────────────');
}

/**
 * Gets priority display with color
 */
function getPriorityDisplay(priority: TaskPriority): string {
  switch (priority) {
    case TaskPriority.HIGH:
      return COLORS.red + '🔴 HIGH' + COLORS.reset;
    case TaskPriority.MEDIUM:
      return COLORS.yellow + '🟡 MEDIUM' + COLORS.reset;
    case TaskPriority.LOW:
      return COLORS.green + '🟢 LOW' + COLORS.reset;
    default:
      return priority;
  }
}

/**
 * Gets status display with color
 */
function getStatusDisplay(status: TaskStatus): string {
  switch (status) {
    case TaskStatus.COMPLETED:
      return COLORS.green + '✓ Completed' + COLORS.reset;
    case TaskStatus.PENDING:
      return COLORS.yellow + '○ Pending' + COLORS.reset;
    default:
      return status;
  }
}

/**
 * Gets due date display with overdue indicator
 */
function getDueDateDisplay(dueDate: Date | undefined): string {
  if (!dueDate) {
    return COLORS.dim + 'No due date' + COLORS.reset;
  }

  const relativeTime = getRelativeTime(dueDate);

  if (isOverdue(dueDate)) {
    return COLORS.red + COLORS.bright + '⚠️ OVERDUE: ' + relativeTime + COLORS.reset;
  } else if (isToday(dueDate)) {
    return COLORS.yellow + COLORS.bright + '📌 Due: ' + relativeTime + COLORS.reset;
  } else if (isDueWithinDays(dueDate, 3)) {
    return COLORS.yellow + '📅 Due: ' + relativeTime + COLORS.reset;
  } else {
    return COLORS.cyan + '📅 Due: ' + relativeTime + COLORS.reset;
  }
}

/**
 * Gets recurrence pattern display
 */
function getRecurrenceDisplay(task: Task): string {
  if (!task.recurrencePattern) {
    return '';
  }

  const pattern = task.recurrencePattern;
  let recurrenceStr = '';

  switch (pattern.type) {
    case RecurrenceType.DAILY:
      recurrenceStr = pattern.interval === 1 ? 'Daily' : `Every ${pattern.interval} days`;
      break;
    case RecurrenceType.WEEKLY:
      recurrenceStr = pattern.interval === 1 ? 'Weekly' : `Every ${pattern.interval} weeks`;
      break;
    case RecurrenceType.MONTHLY:
      recurrenceStr = pattern.interval === 1 ? 'Monthly' : `Every ${pattern.interval} months`;
      break;
    case RecurrenceType.YEARLY:
      recurrenceStr = pattern.interval === 1 ? 'Yearly' : `Every ${pattern.interval} years`;
      break;
  }

  if (pattern.endDate) {
    recurrenceStr += ` until ${formatDateReadable(pattern.endDate)}`;
  } else if (pattern.occurrenceLimit) {
    const remaining = pattern.occurrenceLimit - (pattern.occurrenceCount || 0);
    recurrenceStr += ` (${remaining} remaining)`;
  }

  return COLORS.magenta + '🔄 ' + recurrenceStr + COLORS.reset;
}

/**
 * Displays a single task in detail
 */
export function displayTask(task: Task, index?: number): void {
  const prefix = index !== undefined ? `${index + 1}. ` : '';

  console.log('\n┌─────────────────────────────────────────────────────────┐');
  console.log(`│ ${prefix}${COLORS.bright}${task.title}${COLORS.reset}`);
  console.log('├─────────────────────────────────────────────────────────┤');
  console.log(`│ ID: ${COLORS.dim}${task.id.substring(0, 8)}...${COLORS.reset}`);
  console.log(`│ Status: ${getStatusDisplay(task.status)}`);
  console.log(`│ Priority: ${getPriorityDisplay(task.priority)}`);

  if (task.description) {
    console.log(`│ Description: ${task.description}`);
  }

  if (task.tags.length > 0) {
    const tagsStr = task.tags.map(tag => COLORS.cyan + '#' + tag + COLORS.reset).join(' ');
    console.log(`│ Tags: ${tagsStr}`);
  }

  console.log(`│ ${getDueDateDisplay(task.dueDate)}`);

  const recurrenceStr = getRecurrenceDisplay(task);
  if (recurrenceStr) {
    console.log(`│ ${recurrenceStr}`);
  }

  console.log(`│ Created: ${COLORS.dim}${formatDateReadable(task.createdAt)}${COLORS.reset}`);

  if (task.completedAt) {
    console.log(`│ Completed: ${COLORS.dim}${formatDateReadable(task.completedAt)}${COLORS.reset}`);
  }

  console.log('└─────────────────────────────────────────────────────────┘');
}

/**
 * Displays a list of tasks in compact format
 */
export function displayTaskList(tasks: Task[], title: string = 'Tasks'): void {
  console.log('\n' + COLORS.bright + `📋 ${title} (${tasks.length})` + COLORS.reset);
  console.log('─────────────────────────────────────────────────────────────');

  if (tasks.length === 0) {
    console.log(COLORS.dim + '  No tasks found.' + COLORS.reset);
    return;
  }

  tasks.forEach((task, index) => {
    const statusIcon = task.status === TaskStatus.COMPLETED ? '✓' : '○';
    const statusColor = task.status === TaskStatus.COMPLETED ? COLORS.green : COLORS.yellow;

    let overdueIndicator = '';
    if (task.dueDate && isOverdue(task.dueDate) && task.status !== TaskStatus.COMPLETED) {
      overdueIndicator = COLORS.red + ' ⚠️ OVERDUE' + COLORS.reset;
    }

    const priorityShort = task.priority === TaskPriority.HIGH ? '🔴' :
      task.priority === TaskPriority.MEDIUM ? '🟡' : '🟢';

    console.log(`  ${index + 1}. ${statusColor}${statusIcon}${COLORS.reset} ${priorityShort} ${task.title}${overdueIndicator}`);

    if (task.dueDate) {
      console.log(`     ${COLORS.dim}Due: ${getRelativeTime(task.dueDate)}${COLORS.reset}`);
    }
  });

  console.log('─────────────────────────────────────────────────────────────');
}

/**
 * Displays a success message
 */
export function displaySuccess(message: string): void {
  console.log('\n' + COLORS.green + '✅ ' + message + COLORS.reset);
}

/**
 * Displays an error message
 */
export function displayError(message: string): void {
  console.log('\n' + COLORS.red + '❌ Error: ' + message + COLORS.reset);
}

/**
 * Displays a warning message
 */
export function displayWarning(message: string): void {
  console.log('\n' + COLORS.yellow + '⚠️  Warning: ' + message + COLORS.reset);
}

/**
 * Displays an info message
 */
export function displayInfo(message: string): void {
  console.log('\n' + COLORS.cyan + 'ℹ️  ' + message + COLORS.reset);
}

/**
 * Displays reminder notifications
 */
export function displayReminders(tasks: Task[]): void {
  const overdueTasksList = tasks.filter(t =>
    t.dueDate && isOverdue(t.dueDate) && t.status !== TaskStatus.COMPLETED
  );

  const dueTodayTasks = tasks.filter(t =>
    t.dueDate && isToday(t.dueDate) && t.status !== TaskStatus.COMPLETED
  );

  const upcomingTasks = tasks.filter(t =>
    t.dueDate && isDueWithinDays(t.dueDate, 3) && !isToday(t.dueDate) &&
    !isOverdue(t.dueDate) && t.status !== TaskStatus.COMPLETED
  );

  if (overdueTasksList.length > 0 || dueTodayTasks.length > 0 || upcomingTasks.length > 0) {
    console.log('\n' + COLORS.bright + '🔔 Reminders' + COLORS.reset);
    console.log('─────────────────────────────────────');

    if (overdueTasksList.length > 0) {
      console.log(COLORS.red + `  ⚠️  ${overdueTasksList.length} overdue task(s)!` + COLORS.reset);
      overdueTasksList.forEach(t => console.log(COLORS.red + `     • ${t.title}` + COLORS.reset));
    }

    if (dueTodayTasks.length > 0) {
      console.log(COLORS.yellow + `  📌 ${dueTodayTasks.length} task(s) due today!` + COLORS.reset);
      dueTodayTasks.forEach(t => console.log(COLORS.yellow + `     • ${t.title}` + COLORS.reset));
    }

    if (upcomingTasks.length > 0) {
      console.log(COLORS.cyan + `  📅 ${upcomingTasks.length} task(s) due in the next 3 days` + COLORS.reset);
      upcomingTasks.forEach(t => console.log(COLORS.cyan + `     • ${t.title} (${getRelativeTime(t.dueDate!)})` + COLORS.reset));
    }

    console.log('─────────────────────────────────────\n');
  }
}

/**
 * Displays a separator line
 */
export function displaySeparator(): void {
  console.log('─────────────────────────────────────────────────────────────');
}

/**
 * Displays filter menu
 */
export function displayFilterMenu(): void {
  console.log('\n' + COLORS.bright + '🔽 Filter Options' + COLORS.reset);
  console.log('─────────────────────────────────────');
  console.log('  1. By Status (Pending/Completed)');
  console.log('  2. By Priority (High/Medium/Low)');
  console.log('  3. By Tag');
  console.log('  4. Overdue Tasks');
  console.log('  0. Back to Main Menu');
  console.log('─────────────────────────────────────');
}

/**
 * Displays sort menu
 */
export function displaySortMenu(): void {
  console.log('\n' + COLORS.bright + '📊 Sort Options' + COLORS.reset);
  console.log('─────────────────────────────────────');
  console.log('  1. By Priority');
  console.log('  2. By Title (Alphabetical)');
  console.log('  3. By Created Date');
  console.log('  4. By Due Date');
  console.log('  0. Back to Main Menu');
  console.log('─────────────────────────────────────');
}

/**
 * Displays sort order menu
 */
export function displaySortOrderMenu(): void {
  console.log('\n' + COLORS.bright + 'Sort Order' + COLORS.reset);
  console.log('─────────────────────────────────────');
  console.log('  1. Ascending (A-Z, Low-High, Oldest-Newest)');
  console.log('  2. Descending (Z-A, High-Low, Newest-Oldest)');
  console.log('─────────────────────────────────────');
}

/**
 * Displays recurrence type menu
 */
export function displayRecurrenceMenu(): void {
  console.log('\n' + COLORS.bright + '🔄 Recurrence Type' + COLORS.reset);
  console.log('─────────────────────────────────────');
  console.log('  1. Daily');
  console.log('  2. Weekly');
  console.log('  3. Monthly');
  console.log('  4. Yearly');
  console.log('  0. Cancel');
  console.log('─────────────────────────────────────');
}

/**
 * Displays priority selection menu
 */
export function displayPriorityMenu(): void {
  console.log('\n' + COLORS.bright + 'Priority' + COLORS.reset);
  console.log('─────────────────────────────────────');
  console.log('  1. 🔴 High');
  console.log('  2. 🟡 Medium');
  console.log('  3. 🟢 Low');
  console.log('─────────────────────────────────────');
}
