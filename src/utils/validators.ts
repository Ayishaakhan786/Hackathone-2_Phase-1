import { TaskPriority, TaskStatus, RecurrenceType, RecurrencePattern } from '../models';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 1000;
const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 20;

/**
 * Validates task title
 */
export function validateTitle(title: string): ValidationResult {
  const trimmed = title.trim();

  if (!trimmed) {
    return { valid: false, error: 'Title is required' };
  }

  if (trimmed.length > MAX_TITLE_LENGTH) {
    return { valid: false, error: `Title must be ${MAX_TITLE_LENGTH} characters or less` };
  }

  return { valid: true };
}

/**
 * Validates task description
 */
export function validateDescription(description: string | undefined): ValidationResult {
  if (!description) {
    return { valid: true };
  }

  const trimmed = description.trim();

  if (trimmed.length > MAX_DESCRIPTION_LENGTH) {
    return { valid: false, error: `Description must be ${MAX_DESCRIPTION_LENGTH} characters or less` };
  }

  return { valid: true };
}

/**
 * Validates task tags array
 */
export function validateTags(tags: string[] | undefined): ValidationResult {
  if (!tags || tags.length === 0) {
    return { valid: true };
  }

  if (tags.length > MAX_TAGS) {
    return { valid: false, error: `Maximum ${MAX_TAGS} tags allowed` };
  }

  for (const tag of tags) {
    const trimmed = tag.trim();
    if (!trimmed) {
      return { valid: false, error: 'Tags cannot be empty' };
    }
    if (trimmed.length > MAX_TAG_LENGTH) {
      return { valid: false, error: `Each tag must be ${MAX_TAG_LENGTH} characters or less` };
    }
  }

  return { valid: true };
}

/**
 * Validates task priority
 */
export function validatePriority(priority: string): ValidationResult {
  const validPriorities = Object.values(TaskPriority);

  if (!validPriorities.includes(priority as TaskPriority)) {
    return { valid: false, error: `Invalid priority. Must be one of: ${validPriorities.join(', ')}` };
  }

  return { valid: true };
}

/**
 * Validates task status
 */
export function validateStatus(status: string): ValidationResult {
  const validStatuses = Object.values(TaskStatus);

  if (!validStatuses.includes(status as TaskStatus)) {
    return { valid: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` };
  }

  return { valid: true };
}

/**
 * Validates date format (YYYY-MM-DD)
 */
export function validateDateFormat(dateStr: string): ValidationResult {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

  if (!dateRegex.test(dateStr)) {
    return { valid: false, error: 'Date must be in YYYY-MM-DD format' };
  }

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    return { valid: false, error: 'Invalid date' };
  }

  return { valid: true };
}

/**
 * Validates recurrence pattern
 */
export function validateRecurrencePattern(pattern: RecurrencePattern): ValidationResult {
  const validTypes = Object.values(RecurrenceType);

  if (!validTypes.includes(pattern.type)) {
    return { valid: false, error: `Invalid recurrence type. Must be one of: ${validTypes.join(', ')}` };
  }

  if (!pattern.interval || pattern.interval < 1) {
    return { valid: false, error: 'Interval must be a positive number' };
  }

  if (pattern.occurrenceLimit !== undefined && pattern.occurrenceLimit < 1) {
    return { valid: false, error: 'Occurrence limit must be a positive number' };
  }

  if (pattern.type === RecurrenceType.WEEKLY && (!pattern.daysOfWeek || pattern.daysOfWeek.length === 0)) {
    return { valid: false, error: 'Weekly recurrence requires at least one day of the week' };
  }

  if (pattern.type === RecurrenceType.MONTHLY) {
    if (pattern.dayOfMonth === undefined || pattern.dayOfMonth < 1 || pattern.dayOfMonth > 31) {
      return { valid: false, error: 'Monthly recurrence requires a day of month (1-31)' };
    }
  }

  return { valid: true };
}

/**
 * Parses and validates a number input
 */
export function parseMenuChoice(input: string, min: number, max: number): ValidationResult & { value?: number } {
  const num = parseInt(input.trim(), 10);

  if (isNaN(num)) {
    return { valid: false, error: 'Please enter a valid number' };
  }

  if (num < min || num > max) {
    return { valid: false, error: `Please enter a number between ${min} and ${max}` };
  }

  return { valid: true, value: num };
}
