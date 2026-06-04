import { createInterface } from 'node:readline';
import { stdin, stdout } from 'node:process';

const rl = createInterface({ input: stdin, output: stdout });

const pendingLines = [];
const waiters = [];
let closed = false;

rl.on('line', (line) => {
  if (waiters.length > 0) {
    waiters.shift()(line);
  } else {
    pendingLines.push(line);
  }
});

rl.on('close', () => {
  closed = true;
  while (waiters.length > 0) {
    waiters.shift()(null);
  }
});

function readLine() {
  return new Promise((resolve) => {
    if (pendingLines.length > 0) {
      resolve(pendingLines.shift());
    } else if (closed) {
      resolve(null);
    } else {
      waiters.push(resolve);
    }
  });
}

export function closePrompts() {
  rl.close();
}

export async function ask(question) {
  stdout.write(question);
  const line = await readLine();
  if (line === null) {
    throw new Error('Ввод неожиданно завершён');
  }
  return line.trim();
}

export async function askNumberInRange(question, min, max) {
  while (true) {
    const raw = await ask(question);
    const value = Number.parseInt(raw, 10);
    if (Number.isInteger(value) && value >= min && value <= max) {
      return value;
    }
    console.log(`Введите число от ${min} до ${max}.`);
  }
}

export async function askYesNo(question) {
  while (true) {
    const raw = (await ask(question)).toLowerCase();
    if (raw === 'y' || raw === 'yes' || raw === 'д' || raw === 'да') return true;
    if (raw === 'n' || raw === 'no' || raw === 'н' || raw === 'нет') return false;
    console.log('Введите y/n.');
  }
}

export async function askPositiveInt(question, defaultValue = 1) {
  while (true) {
    const raw = await ask(question);
    if (raw === '') return defaultValue;
    const value = Number.parseInt(raw, 10);
    if (Number.isInteger(value) && value > 0) return value;
    console.log('Введите положительное целое число.');
  }
}
