# Todo App - Hackathon 2 (Phase 1)

A console-based Todo application built with TypeScript for managing tasks with support for priorities, tags, due dates, and recurring tasks.

## Features

### Basic Level (User Story 1)
- Add new tasks with title and description
- View all tasks
- Update existing tasks
- Delete tasks
- Mark tasks as complete/incomplete

### Intermediate Level (User Story 2)
- Assign priorities (High/Medium/Low)
- Add tags for categorization
- Search tasks by keyword
- Filter tasks by status, priority, or tag
- Sort tasks by various criteria

### Advanced Level (User Story 3)
- Set due dates for tasks
- Recurring tasks with configurable patterns
- Overdue task detection and visual indicators
- Time-based reminders on app startup

## Prerequisites

- Node.js (version 16 or higher)
- npm package manager

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

### Build the project
```bash
npm run build
```

### Run the application
```bash
npm start
```

### Development mode (build and run)
```bash
npm run dev
```

## Main Menu Options

When you start the application, you'll see the following menu:

```
📋 Main Menu
─────────────────────────────────────
  1. 📝 View All Tasks
  2. ➕ Add New Task
  3. ✏️  Update Task
  4. 🗑️  Delete Task
  5. ✅ Mark Task Complete/Incomplete
  6. 🔍 Search Tasks
  7. 🔽 Filter Tasks
  8. 📊 Sort Tasks
  9. 🔄 Set Recurring Task
 10. 📅 Set Due Date
  0. 🚪 Exit
```

## Data Storage

Tasks are stored in `data/tasks.json` in the project directory. The application automatically creates this file on first run.

## Project Structure

```
src/
├── models/          # Data models and types
├── services/        # Business logic
├── cli/            # Console interface
├── utils/          # Helper utilities
└── app.ts          # Entry point

specs/              # Feature specifications
data/               # Task storage (auto-created)
```

## Technical Details

- **Language**: TypeScript
- **Runtime**: Node.js
- **Storage**: File-based JSON
- **ID Generation**: UUID v4

## License

MIT
