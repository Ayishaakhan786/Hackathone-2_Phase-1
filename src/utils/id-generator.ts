import { v4 as uuidv4 } from 'uuid';

/**
 * Generates a unique ID for tasks using UUID v4
 */
export function generateId(): string {
  return uuidv4();
}

/**
 * Validates if a string is a valid UUID format
 */
export function isValidId(id: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}
