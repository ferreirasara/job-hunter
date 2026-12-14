import { appendFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { stripVTControlCharacters } from 'node:util';

// Importing this file copies everything the process prints to a new log file.
// It must be the first import, so that errors while loading the others are kept.
const LOGS_FOLDER = resolve(__dirname, '../../logs');

const getFileName = (date: Date): string => {
  const pad = (value: number) => String(value).padStart(2, '0');
  const day = [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-');
  const time = [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map(pad)
    .join('-');
  // the pid tells apart runs started in the same second
  return `scrapers_${day}_${time}_${process.pid}.log`;
};

const filePath = join(LOGS_FOLDER, getFileName(new Date()));

const append = (text: string) => {
  try {
    appendFileSync(filePath, stripVTControlCharacters(text));
  } catch {
    // a log that can't be written must not stop the scrapers
  }
};

const copyToFile = (stream: NodeJS.WriteStream) => {
  const write = stream.write.bind(stream) as (...args: unknown[]) => boolean;
  stream.write = ((chunk: string | Uint8Array, ...args: unknown[]) => {
    append(typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString());
    return write(chunk, ...args);
  }) as typeof stream.write;
};

try {
  mkdirSync(LOGS_FOLDER, { recursive: true });
} catch (e) {
  console.log('Could not create the logs folder', e);
}
copyToFile(process.stdout);
copyToFile(process.stderr);
