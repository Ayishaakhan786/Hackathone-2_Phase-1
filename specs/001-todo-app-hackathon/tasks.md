# Tasks: Todo App – Hackathon 2 (Phase 1)

**Input**: Design documents from `/specs/001-todo-app-hackathon/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not explicitly requested in specification. Manual testing via quickstart.md checklist.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root (as per plan.md)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and TypeScript configuration

- [X] T001 Initialize Node.js project with package.json at repository root
- [X] T002 Configure TypeScript with tsconfig.json (strict mode, ES2020 target)
- [X] T003 [P] Create project directory structure per plan.md (src/models, src/services, src/cli, src/utils)
- [X] T004 [P] Install dependencies: typescript, @types/node, uuid, @types/uuid

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 [P] Create TaskStatus enum in src/models/task.model.ts
- [X] T006 [P] Create TaskPriority enum in src/models/task.model.ts
- [X] T007 [P] Create Task interface in src/models/task.model.ts
- [X] T008 Create models index export in src/models/index.ts
- [X] T009 [P] Implement ID generator utility in src/utils/id-generator.ts (UUID format)
- [X] T010 [P] Implement input validators in src/utils/validators.ts (title, description, tags)
- [X] T011 [P] Implement date helpers in src/utils/date-helpers.ts
- [X] T012 Implement StorageService in src/services/storage.service.ts (JSON file read/write)
- [X] T013 Create services index export in src/services/index.ts
- [X] T014 Implement console display utilities in src/cli/display.ts (task formatting, menus)
- [X] T015 Implement user input handler in src/cli/user-input.ts (readline interface)

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Basic Todo Management (Priority: P1) 🎯 MVP

**Goal**: Users can add, view, update, delete, and mark tasks as complete through a console interface

**Independent Test**: Add a task → View all tasks → Update the task → Mark as complete → Delete the task. Verify each operation displays correct feedback and task list reflects changes.

### Implementation for User Story 1

- [X] T016 [US1] Implement addTask method in src/services/task-manager.service.ts
- [X] T017 [US1] Implement getAllTasks method in src/services/task-manager.service.ts
- [X] T018 [US1] Implement updateTask method in src/services/task-manager.service.ts
- [X] T019 [US1] Implement deleteTask method in src/services/task-manager.service.ts
- [X] T020 [US1] Implement toggleTaskComplete method in src/services/task-manager.service.ts
- [X] T021 [US1] Implement getTaskById method in src/services/task-manager.service.ts
- [X] T022 [US1] Add Add Task menu handler in src/cli/cli-app.ts
- [X] T023 [US1] Add View Tasks menu handler in src/cli/cli-app.ts
- [X] T024 [US1] Add Update Task menu handler in src/cli/cli-app.ts
- [X] T025 [US1] Add Delete Task menu handler in src/cli/cli-app.ts
- [X] T026 [US1] Add Mark Complete/Incomplete menu handler in src/cli/cli-app.ts
- [X] T027 [US1] Implement main menu loop and exit in src/cli/cli-app.ts
- [X] T028 [US1] Create application entry point in src/app.ts
- [X] T029 [US1] Add npm scripts for build and run in package.json
- [X] T030 [US1] Add error handling for invalid task ID operations in src/services/task-manager.service.ts
- [X] T031 [US1] Add input validation error messages in src/cli/cli-app.ts

**Checkpoint**: At this point, User Story 1 should be fully functional - basic CRUD operations work

---

## Phase 4: User Story 2 - Task Organization Features (Priority: P2)

**Goal**: Users can organize tasks with priorities, tags, and use search, filter, and sort functionality

**Independent Test**: Add tasks with different priorities and tags → Search by keyword → Filter by priority/tag → Sort by different criteria. Verify each operation returns correct filtered/sorted results.

### Implementation for User Story 2

- [X] T032 [US2] Implement searchTasks method (keyword search in title/description) in src/services/task-manager.service.ts
- [X] T033 [US2] Implement filterTasks method (by status, priority, tag) in src/services/task-manager.service.ts
- [X] T034 [US2] Implement sortTasks method (by priority, title, createdAt, dueDate) in src/services/task-manager.service.ts
- [X] T035 [US2] Add Search Tasks menu handler in src/cli/cli-app.ts
- [X] T036 [US2] Add Filter Tasks menu handler with submenu in src/cli/cli-app.ts
- [X] T037 [US2] Add Sort Tasks menu handler with options in src/cli/cli-app.ts
- [X] T038 [US2] Update Add Task handler to accept priority input in src/cli/cli-app.ts
- [X] T039 [US2] Update Add Task handler to accept tags input in src/cli/cli-app.ts
- [X] T040 [US2] Update Update Task handler to modify priority in src/cli/cli-app.ts
- [X] T041 [US2] Update Update Task handler to modify tags in src/cli/cli-app.ts
- [X] T042 [US2] Add tag validation in src/utils/validators.ts (max 10 tags, 20 chars each)
- [X] T043 [US2] Update display.ts to show priority and tags in task list in src/cli/display.ts

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Advanced Task Features (Priority: P3)

**Goal**: Users can create recurring tasks and set due dates with time reminders

**Independent Test**: Create a recurring task → Set due date on a task → Verify overdue indication displays correctly → Mark recurring task complete and verify pattern maintained.

### Implementation for User Story 3

- [X] T044 [P] [US3] Create RecurrenceType enum in src/models/task.model.ts
- [X] T045 [P] [US3] Create DayOfWeek enum in src/models/task.model.ts
- [X] T046 [P] [US3] Create RecurrencePattern interface in src/models/task.model.ts
- [X] T047 [US3] Implement RecurringTaskService in src/services/recurring-task.service.ts
- [X] T048 [US3] Implement setRecurrencePattern method in src/services/recurring-task.service.ts
- [X] T049 [US3] Implement calculateNextOccurrence method in src/services/recurring-task.service.ts
- [X] T050 [US3] Implement generateRecurringInstances method in src/services/recurring-task.service.ts
- [X] T051 [US3] Implement setDueDate method in src/services/task-manager.service.ts
- [X] T052 [US3] Implement getOverdueTasks method in src/services/task-manager.service.ts
- [X] T053 [US3] Implement checkReminders method (time-based) in src/services/task-manager.service.ts
- [X] T054 [US3] Add Set Recurring Task menu handler in src/cli/cli-app.ts
- [X] T055 [US3] Add Set Due Date menu handler in src/cli/cli-app.ts
- [X] T056 [US3] Add reminder notification display on app startup in src/cli/cli-app.ts
- [X] T057 [US3] Update display.ts to show due dates and overdue status in src/cli/display.ts
- [X] T058 [US3] Update display.ts to show recurrence pattern in src/cli/display.ts
- [X] T059 [US3] Add date format validation (YYYY-MM-DD) in src/utils/validators.ts
- [X] T060 [US3] Add recurrence pattern validation in src/utils/validators.ts
- [X] T061 [US3] Handle recurring task completion (maintain pattern) in src/services/recurring-task.service.ts
- [X] T062 [US3] Implement end condition handling (date/occurrence limit) in src/services/recurring-task.service.ts

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final improvements and validation

- [X] T063 [P] Add comprehensive error handling for file I/O in src/services/storage.service.ts
- [X] T064 [P] Add graceful shutdown handling in src/app.ts (save data on exit)
- [X] T065 Run quickstart.md validation checklist
- [X] T066 Update README.md with final usage instructions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - Can proceed sequentially in priority order (P1 → P2 → P3)
  - Or in parallel if multiple developers available
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Independent of US1
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Independent of US1/US2

### Within Each User Story

- Services before CLI handlers
- Core methods before menu handlers
- Validation before user-facing features
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (T005-T011)
- Once Foundational phase completes:
  - All user stories CAN start in parallel (if team capacity allows)
  - Recommended: Complete P1 first for MVP, then P2, then P3
- Tasks marked [P] within each story can run in parallel
- T044, T045, T046 (US3 enums) can run in parallel

---

## Parallel Example: Phase 2 Foundational

```bash
# These tasks can all run in parallel:
Task: T005 "Create TaskStatus enum in src/models/task.model.ts"
Task: T006 "Create TaskPriority enum in src/models/task.model.ts"
Task: T007 "Create Task interface in src/models/task.model.ts"
Task: T009 "Implement ID generator utility in src/utils/id-generator.ts"
Task: T010 "Implement input validators in src/utils/validators.ts"
Task: T011 "Implement date helpers in src/utils/date-helpers.ts"
```

## Parallel Example: User Story 3 Models

```bash
# These tasks can all run in parallel:
Task: T044 "Create RecurrenceType enum in src/models/task.model.ts"
Task: T045 "Create DayOfWeek enum in src/models/task.model.ts"
Task: T046 "Create RecurrencePattern interface in src/models/task.model.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test basic CRUD operations
5. Deploy/demo if ready - this is a complete todo app!

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Demo (MVP!)
3. Add User Story 2 → Test search/filter/sort → Demo
4. Add User Story 3 → Test recurring/due dates → Demo
5. Each story adds value without breaking previous stories

### Hackathon Strategy

For a hackathon Phase 1 submission:
1. **Must Have**: Phases 1-3 (Setup + Foundational + User Story 1) = Basic CRUD
2. **Should Have**: Phase 4 (User Story 2) = Organization features
3. **Nice to Have**: Phase 5 (User Story 3) = Advanced features
4. **Polish**: Phase 6 = Final validation

---

## Summary

| Phase | Story | Task Count | Parallel Tasks |
|-------|-------|------------|----------------|
| Phase 1: Setup | - | 4 | 2 |
| Phase 2: Foundational | - | 11 | 7 |
| Phase 3: US1 Basic | P1 | 16 | 0 |
| Phase 4: US2 Organization | P2 | 12 | 0 |
| Phase 5: US3 Advanced | P3 | 19 | 3 |
| Phase 6: Polish | - | 4 | 2 |
| **Total** | | **66** | **14** |

### Independent Test Criteria

- **US1**: Add → View → Update → Complete → Delete cycle works
- **US2**: Search, filter, sort return correct results based on criteria
- **US3**: Recurring tasks regenerate, due dates display, overdue indicated

### Suggested MVP Scope

Complete Phases 1-3 (Setup + Foundational + User Story 1) for a minimal viable product that demonstrates core todo functionality with all 5 basic operations working correctly.

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- File storage location: `./data/tasks.json` (created automatically)
