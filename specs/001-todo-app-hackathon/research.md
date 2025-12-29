# Research: Todo App – Hackathon 2 (Phase 1)

## Overview
This research document captures the key decisions, technical investigations, and architectural choices made for the console-based Todo application.

## Decisions Made

### 1. Language Choice: TypeScript vs JavaScript
- **Decision**: TypeScript
- **Rationale**: Provides strong type safety, better IDE support, and improved maintainability. Critical for a hackathon project that needs to be clean and understandable for evaluation. Also supports the requirement for code to be "easy to extend for Phase 2 (web version)".
- **Alternatives considered**:
  - JavaScript: Simpler setup but lacks type safety and maintainability benefits
- **Tradeoffs**: Slight initial setup overhead vs long-term maintainability and error prevention

### 2. Task Identification System
- **Decision**: Auto-generated unique IDs
- **Rationale**: Provides robust, collision-free identification that works well even when tasks are added, deleted, and reordered. Essential for a reliable todo application where operations like update and delete need to reference specific tasks reliably.
- **Alternatives considered**:
  - Array/index-based: Simple but breaks when items are removed
  - Title-based: Prone to conflicts and doesn't allow duplicate titles
- **Tradeoffs**: More robustness vs minimal simplicity

### 3. Data Persistence Strategy
- **Decision**: File-based JSON storage with in-memory during session
- **Rationale**: Balances simplicity with the need for data persistence across application restarts. Meets the constraint of "no external databases" while still providing data persistence. JSON format is human-readable and easy to debug.
- **Alternatives considered**:
  - In-memory only: Simpler but data is lost on application close
  - Database integration: More robust but adds complexity that violates constraints
- **Tradeoffs**: Simplicity with persistence vs added complexity

### 4. Recurring Tasks Implementation
- **Decision**: Configurable end conditions (end date or occurrence limit)
- **Rationale**: Provides flexibility for users while avoiding infinite loops and uncontrolled data growth. Allows users to set recurring tasks that have a natural end point.
- **Alternatives considered**:
  - Infinite recurrence: Simpler but could lead to unbounded data growth
  - User confirmation required: More control but interruptive to user experience
- **Tradeoffs**: Flexibility vs implementation complexity

### 5. Overdue Task Handling
- **Decision**: Visual indication with optional notification
- **Rationale**: Provides clear UX feedback for overdue tasks while maintaining system stability and user control. Satisfies the requirement for "time-based reminders" without being overly intrusive.
- **Alternatives considered**:
  - Automatic status change: Could interfere with user intentions
  - Separate overdue view: Good but doesn't address the notification aspect
- **Tradeoffs**: Clear UX vs added logic complexity

## Architecture Research

### Console Application Patterns
- **Readline Interface**: Node.js readline module provides synchronous-like interface for console applications
- **Command Pattern**: Commands can be structured as discrete operations for add, view, update, delete, complete
- **Menu System**: Hierarchical menu structure for navigating different functionality levels

### Data Modeling Considerations
- **Task Entity**: Requires id, title, description, status, priority, tags, dueDate, recurrencePattern
- **Priority Enum**: Low, Medium, High values for priority levels
- **Status Enum**: Pending, Completed values for task status
- **Recurrence Pattern**: Type (daily, weekly, monthly), interval, end condition (count or date)

### Storage Implementation
- **JSON File Format**: Simple object structure mapping to in-memory data structures
- **Atomic Writes**: File write operations should be atomic to prevent data corruption
- **Error Handling**: Graceful degradation when file operations fail

## Technology Stack Analysis

### TypeScript Configuration
- **Strict Mode**: Enabled for maximum type safety
- **Target**: ES2020 for broad Node.js compatibility
- **Module Resolution**: Node.js style module resolution
- **Source Maps**: Enabled for easier debugging

### Testing Strategy
- **Unit Tests**: Individual functions and methods
- **Integration Tests**: CLI flow and storage operations
- **Manual Testing**: Primary validation method for console application
- **Jest Framework**: Potential testing framework if needed

## Risk Assessment

### Technical Risks
1. **File I/O Performance**: Large task lists might impact performance - mitigate with efficient JSON operations
2. **Date/Time Handling**: Complex timezone and locale considerations - use standard libraries
3. **Memory Management**: Large datasets in memory - implement pagination if needed

### Schedule Risks
1. **Feature Complexity**: Advanced features might take longer than expected - implement incrementally
2. **Testing Time**: Manual testing of all features requires time - plan testing early

## Recommendations

1. **Implement incrementally**: Start with basic CRUD, then add intermediate features, then advanced features
2. **Focus on CLI UX**: Console applications need clear, intuitive prompts and feedback
3. **Plan for extensibility**: Structure code to support web version in Phase 2
4. **Validate early and often**: Test each feature as it's implemented