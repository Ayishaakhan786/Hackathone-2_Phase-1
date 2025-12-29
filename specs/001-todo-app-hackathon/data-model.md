# Data Model: Todo App – Hackathon 2 (Phase 1)

## Overview
This document defines the data structures and relationships for the console-based Todo application.

## Core Entities

### Task Entity
The primary entity representing a user's todo item.

```typescript
interface Task {
  id: string;              // Auto-generated unique identifier (UUID format)
  title: string;           // Task title (required, max 200 chars)
  description?: string;    // Optional task description (max 1000 chars)
  status: TaskStatus;      // Task completion status ('pending' | 'completed')
  priority: TaskPriority;  // Task priority level ('low' | 'medium' | 'high')
  tags: string[];          // Array of tags for categorization (max 10 tags, 20 chars each)
  createdAt: Date;         // Timestamp when task was created
  updatedAt: Date;         // Timestamp when task was last updated
  dueDate?: Date;          // Optional due date for the task
  completedAt?: Date;      // Optional timestamp when task was marked complete
  recurrencePattern?: RecurrencePattern; // Optional recurrence configuration
}
```

#### Validation Rules
- `id`: Required, auto-generated, unique
- `title`: Required, 1-200 characters, trimmed
- `description`: Optional, 0-1000 characters, trimmed
- `status`: Required, enum value from TaskStatus
- `priority`: Required, enum value from TaskPriority
- `tags`: Optional, array of 0-10 strings, each 1-20 characters
- `createdAt`: Required, auto-generated on creation
- `updatedAt`: Required, auto-generated/updated on any change
- `dueDate`: Optional, must be a valid date if provided
- `completedAt`: Optional, set when status changes to 'completed'
- `recurrencePattern`: Optional, follows RecurrencePattern interface if present

### Enums

#### TaskStatus
```typescript
enum TaskStatus {
  PENDING = 'pending',
  COMPLETED = 'completed'
}
```

#### TaskPriority
```typescript
enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}
```

## Recurrence Pattern

### RecurrencePattern Entity
Configuration for recurring tasks with configurable end conditions.

```typescript
interface RecurrencePattern {
  type: RecurrenceType;    // Type of recurrence ('daily' | 'weekly' | 'monthly' | 'yearly')
  interval: number;        // Interval multiplier (e.g., every 2 days/weeks/months)
  endDate?: Date;          // Optional end date for recurrence
  occurrenceLimit?: number; // Optional limit on number of occurrences
  daysOfWeek?: DayOfWeek[]; // Days of week for weekly recurrence (1-7, where 1 is Monday)
  dayOfMonth?: number;     // Day of month for monthly recurrence (1-31)
}
```

#### Validation Rules for RecurrencePattern
- `type`: Required, enum value from RecurrenceType
- `interval`: Required, positive integer (1 or higher)
- `endDate`: Optional, but if present must be after the task's creation date
- `occurrenceLimit`: Optional, positive integer if present
- `daysOfWeek`: Required only for 'weekly' type, array of 1-7 (Monday-Sunday)
- `dayOfMonth`: Required only for 'monthly' type, value 1-31 (validated against month)

#### RecurrenceType
```typescript
enum RecurrenceType {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly'
}
```

#### DayOfWeek
```typescript
enum DayOfWeek {
  MONDAY = 1,
  TUESDAY = 2,
  WEDNESDAY = 3,
  THURSDAY = 4,
  FRIDAY = 5,
  SATURDAY = 6,
  SUNDAY = 7
}
```

## Storage Model

### TaskStorage Model
The structure used for file-based storage in JSON format.

```typescript
interface TaskStorage {
  tasks: Task[];           // Array of all tasks
  nextId: string;          // Next ID to use for auto-generation
  metadata: {
    version: string;       // Schema version for future compatibility
    createdAt: Date;       // When storage was first created
    updatedAt: Date;       // When storage was last modified
  };
}
```

## Relationships

### Task Relationships
- A Task can have 0 or more tags
- A Task has 0 or 1 recurrence pattern
- A Task has a direct relationship with its status and priority

## State Transitions

### Task Status Transitions
- `pending` → `completed`: When user marks task as complete
- `completed` → `pending`: When user unmarks task as complete

### Task Creation
- `id` is auto-generated
- `status` defaults to `pending`
- `priority` defaults to `medium`
- `createdAt` and `updatedAt` are set to current timestamp

### Task Update
- `updatedAt` is updated to current timestamp
- All other fields can be modified based on user input

## Data Integrity Rules

1. **Uniqueness**: Each task must have a unique ID
2. **Consistency**: Completed tasks must have a completedAt timestamp
3. **Validation**: All input values must pass validation before storage
4. **Immutability**: createdAt timestamp cannot be modified after creation
5. **Recurrence**: Recurring tasks generate new instances while preserving original pattern

## Indexing Strategy

For efficient searching, filtering, and sorting:

- Primary index on `id` for direct access
- Secondary index on `status` for completion filtering
- Secondary index on `priority` for priority sorting
- Secondary index on `dueDate` for due date sorting and overdue detection
- Full-text index on `title` and `description` for search functionality
- Tag index for tag-based filtering