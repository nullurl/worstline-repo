// worstline — deliver the entry text to the grader.
//
// The entry lives in entry.txt next to this file. The grader runs this
// program with MAKEFUN_OUTPUT_DIR pointing at its output directory; when
// the variable is absent we fall back to /output, the harness default.
// Local check: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program reads the text, validates it against the competition's
// character limit, then writes it out to the grader's directory.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ENTRY_NAME = 'entry.txt';
const FALLBACK_OUTPUT_DIR = '/output';
// The competition caps this entry at 140 characters.
const ENTRY_CHAR_LIMIT = 140;

function sourceDir(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim() !== '') {
    return fromEnv;
  }
  return FALLBACK_OUTPUT_DIR;
}

function checkEntryLength(text: string): void {
  if (text.length > ENTRY_CHAR_LIMIT) {
    throw new Error(
      `${ENTRY_NAME} is ${text.length} characters, over the ${ENTRY_CHAR_LIMIT} limit.`,
    );
  }
}

function loadEntryText(): string {
  const text = readFileSync(join(sourceDir(), ENTRY_NAME), 'utf8');
  if (text.trim() === '') {
    throw new Error(`${ENTRY_NAME} is empty; nothing to deliver.`);
  }
  checkEntryLength(text);
  return text;
}

function deliverEntry(): void {
  const text = loadEntryText();
  const outputDir = resolveOutputDir();
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, ENTRY_NAME);
  writeFileSync(target, text, 'utf8');
  // Read the copy back: a silent short write would hand the judge a
  // truncated entry, so fail loudly instead of exiting 0.
  if (readFileSync(target, 'utf8') !== text) {
    throw new Error(`Wrote ${target} but the copy does not match ${ENTRY_NAME}.`);
  }
}

deliverEntry();
