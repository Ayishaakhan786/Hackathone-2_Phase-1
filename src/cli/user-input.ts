import * as readline from 'readline';

let rl: readline.Interface | null = null;

/**
 * Initializes the readline interface
 */
export function initializeInput(): void {
  if (rl) {
    return;
  }

  rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
}

/**
 * Closes the readline interface
 */
export function closeInput(): void {
  if (rl) {
    rl.close();
    rl = null;
  }
}

/**
 * Prompts the user for input and returns the response
 */
export function prompt(question: string): Promise<string> {
  return new Promise((resolve) => {
    if (!rl) {
      initializeInput();
    }

    rl!.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

/**
 * Prompts for a number within a range
 */
export async function promptNumber(question: string, min: number, max: number): Promise<number | null> {
  const input = await prompt(question);
  const num = parseInt(input, 10);

  if (isNaN(num) || num < min || num > max) {
    return null;
  }

  return num;
}

/**
 * Prompts for confirmation (yes/no)
 */
export async function promptConfirm(question: string): Promise<boolean> {
  const input = await prompt(`${question} (y/n): `);
  return input.toLowerCase() === 'y' || input.toLowerCase() === 'yes';
}

/**
 * Prompts for a required string (non-empty)
 */
export async function promptRequired(question: string, maxAttempts: number = 3): Promise<string | null> {
  for (let i = 0; i < maxAttempts; i++) {
    const input = await prompt(question);
    if (input.length > 0) {
      return input;
    }
    console.log('This field is required. Please enter a value.');
  }
  return null;
}

/**
 * Prompts for an optional string (can be empty)
 */
export async function promptOptional(question: string): Promise<string | undefined> {
  const input = await prompt(question);
  return input.length > 0 ? input : undefined;
}

/**
 * Prompts for a date in YYYY-MM-DD format
 */
export async function promptDate(question: string): Promise<Date | null> {
  const input = await prompt(`${question} (YYYY-MM-DD): `);

  if (!input) {
    return null;
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(input)) {
    console.log('Invalid date format. Please use YYYY-MM-DD.');
    return null;
  }

  const date = new Date(input);
  if (isNaN(date.getTime())) {
    console.log('Invalid date.');
    return null;
  }

  return date;
}

/**
 * Prompts for tags (comma-separated)
 */
export async function promptTags(question: string): Promise<string[]> {
  const input = await prompt(`${question} (comma-separated, or leave empty): `);

  if (!input) {
    return [];
  }

  return input.split(',')
    .map(tag => tag.trim())
    .filter(tag => tag.length > 0);
}

/**
 * Prompts user to select from a list of options
 */
export async function promptSelect<T>(
  question: string,
  options: Array<{ label: string; value: T }>
): Promise<T | null> {
  console.log(`\n${question}`);
  options.forEach((opt, index) => {
    console.log(`  ${index + 1}. ${opt.label}`);
  });

  const choice = await promptNumber('Enter your choice: ', 1, options.length);

  if (choice === null) {
    return null;
  }

  return options[choice - 1].value;
}

/**
 * Waits for user to press Enter
 */
export async function pressEnterToContinue(): Promise<void> {
  await prompt('\nPress Enter to continue...');
}
