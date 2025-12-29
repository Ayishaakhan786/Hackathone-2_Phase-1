# API Contracts: Todo App – Hackathon 2 (Phase 1)

## Overview
This document defines the contract for the console-based Todo application. Since this is a CLI application, the "API" refers to the functional operations available to users through the command-line interface.

## Core Operations

### 1. Add Task
- **Command**: `add`
- **Description**: Creates a new task with specified properties
- **Input**:
  - title (string, required, 1-200 chars)
  - description (string, optional, 0-1000 chars)
  - priority (enum: low/medium/high, default: medium)
  - tags (array of strings, optional, 0-10 tags)
- **Output**: Task object with generated ID and timestamps
- **Error cases**:
  - Empty title
  - Invalid priority value
  - Too many tags

### 2. View Tasks
- **Command**: `view`
- **Description**: Retrieves and displays all tasks
- **Input**: None
- **Output**: Array of Task objects
- **Error cases**: None (returns empty array if no tasks)

### 3. Update Task
- **Command**: `update`
- **Description**: Modifies an existing task
- **Input**:
  - id (string, required)
  - title (string, optional)
  - description (string, optional)
  - priority (enum, optional)
  - tags (array, optional)
  - dueDate (date, optional)
- **Output**: Updated Task object
- **Error cases**:
  - Task ID not found
  - Invalid input values

### 4. Delete Task
- **Command**: `delete`
- **Description**: Removes a task permanently
- **Input**: id (string, required)
- **Output**: Success confirmation
- **Error cases**:
  - Task ID not found

### 5. Mark Task Complete/Incomplete
- **Command**: `complete` or `incomplete`
- **Description**: Changes the status of a task
- **Input**: id (string, required)
- **Output**: Updated Task object
- **Error cases**:
  - Task ID not found

### 6. Search Tasks
- **Command**: `search`
- **Description**: Finds tasks containing a keyword
- **Input**: keyword (string, required)
- **Output**: Array of matching Task objects
- **Error cases**: None (returns empty array if no matches)

### 7. Filter Tasks
- **Command**: `filter`
- **Description**: Filters tasks by specified criteria
- **Input**:
  - status (enum: pending/completed, optional)
  - priority (enum: low/medium/high, optional)
  - tag (string, optional)
- **Output**: Array of filtered Task objects
- **Error cases**: Invalid filter values

### 8. Sort Tasks
- **Command**: `sort`
- **Description**: Orders tasks by specified criteria
- **Input**:
  - sortBy (enum: priority/title/createdAt/dueDate, required)
  - order (enum: asc/desc, default: asc)
- **Output**: Array of sorted Task objects
- **Error cases**: Invalid sort parameters

### 9. Set Recurring Task
- **Command**: `recurring`
- **Description**: Configures recurrence pattern for a task
- **Input**:
  - id (string, required)
  - type (enum: daily/weekly/monthly/yearly, required)
  - interval (number, required)
  - endDate (date, optional)
  - occurrenceLimit (number, optional)
- **Output**: Updated Task object with recurrence pattern
- **Error cases**:
  - Task ID not found
  - Invalid recurrence parameters

### 10. Set Due Date/Reminder
- **Command**: `due-date`
- **Description**: Sets a due date for a task
- **Input**:
  - id (string, required)
  - dueDate (date, required)
- **Output**: Updated Task object
- **Error cases**:
  - Task ID not found
  - Invalid date format

## Data Validation Contracts

### Input Validation
All inputs will be validated against the following contracts:

- Strings: Trimmed of leading/trailing whitespace
- Dates: Valid date format (YYYY-MM-DD)
- Numbers: Positive integers where required
- Enums: Valid values from defined set only

### Error Handling Contract
- All operations will return meaningful error messages
- Invalid inputs will be rejected with specific error descriptions
- System errors will be handled gracefully without application crash

## Storage Contracts

### File Storage Format
- Tasks saved in JSON format
- Atomic write operations to prevent data corruption
- Backup of previous state before major operations (optional)

### Data Integrity
- Unique ID validation for all tasks
- Timestamp validation for creation/modification
- Relationship validation for recurrence patterns