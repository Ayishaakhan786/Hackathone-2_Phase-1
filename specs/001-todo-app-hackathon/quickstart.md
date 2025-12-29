# Quickstart Guide: Todo App – Hackathon 2 (Phase 1)

## Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager
- TypeScript (will be installed as dependency)

## Project Setup

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

### 2. Initialize TypeScript Configuration

```bash
npx tsc --init
```

### 3. Install Development Dependencies

```bash
npm install --save-dev typescript @types/node
# or
yarn add --dev typescript @types/node
```

## Running the Application

### Development Mode

```bash
npm run dev
# or
yarn dev
```

### Build and Run

```bash
npm run build && npm start
# or
yarn build && yarn start
```

## Basic Usage

When the application starts, you'll see a main menu with options:

```
Todo App - Hackathon 2 (Phase 1)
===============================

1. View Tasks
2. Add Task
3. Update Task
4. Delete Task
5. Mark Task Complete/Incomplete
6. Search Tasks
7. Filter Tasks
8. Sort Tasks
9. Set Recurring Task
10. Set Due Date/Reminder
0. Exit

Enter your choice:
```

## Feature Examples

### Adding a Task
```
Enter task title: Buy groceries
Enter task description: Milk, bread, eggs
Select priority: 2 (Medium)
Add tags (comma-separated): shopping,needs
```

### Setting a Due Date
```
Select task: Buy groceries
Enter due date (YYYY-MM-DD): 2025-01-15
```

### Creating a Recurring Task
```
Select task: Daily exercise
Set recurrence: 1 (Daily)
Set interval: 1
Set end condition: 2 (After N occurrences)
Enter occurrence limit: 30
```

## File Structure

After setup, your project structure will look like:

```
src/
├── models/
│   ├── task.model.ts
│   └── index.ts
├── services/
│   ├── task-manager.service.ts
│   ├── storage.service.ts
│   ├── recurring-task.service.ts
│   └── index.ts
├── cli/
│   ├── cli-app.ts
│   ├── user-input.ts
│   └── display.ts
├── utils/
│   ├── validators.ts
│   ├── date-helpers.ts
│   └── id-generator.ts
└── app.ts
```

## Testing

### Running Tests

```bash
npm test
# or
yarn test
```

### Manual Testing Checklist

- [ ] Add a new task
- [ ] View all tasks
- [ ] Update an existing task
- [ ] Mark task as complete/incomplete
- [ ] Delete a task
- [ ] Search tasks by keyword
- [ ] Filter tasks by priority/tag
- [ ] Sort tasks by different criteria
- [ ] Create a recurring task
- [ ] Set a due date for a task
- [ ] Verify file-based storage persistence

## Troubleshooting

### Common Issues

**Issue**: Application crashes on startup
**Solution**: Check that you have Node.js 16+ installed

**Issue**: Tasks not saving to file
**Solution**: Verify the application has write permissions to the project directory

**Issue**: Invalid date format error
**Solution**: Ensure dates are entered in YYYY-MM-DD format