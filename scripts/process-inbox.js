import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

const INBOX_DIR = join(import.meta.dirname, '..', 'threads', 'inbox');
const THREADS_FILE = join(import.meta.dirname, '..', 'src', 'data', 'threads.json');
const VALID_SECTIONS = ['behavioral', 'practical', 'regional', 'insight', 'general'];

function loadThreads() {
  try {
    return JSON.parse(readFileSync(THREADS_FILE, 'utf-8'));
  } catch {
    return {};
  }
}

function nextId(entries, date, section) {
  const existing = entries.map(e => {
    const match = e.id?.match(/-(\d+)$/);
    return match ? parseInt(match[1], 10) : 0;
  });
  const max = existing.length > 0 ? Math.max(...existing) : 0;
  return `${date}-${section}-${String(max + 1).padStart(3, '0')}`;
}

function processArtifact(threads, artifact, filename) {
  const { date, section, entries } = artifact;

  if (!date || !section || !Array.isArray(entries) || entries.length === 0) {
    console.error(`Skipping ${filename}: missing date, section, or entries`);
    return false;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    console.error(`Skipping ${filename}: invalid date format "${date}"`);
    return false;
  }

  if (!VALID_SECTIONS.includes(section)) {
    console.error(`Skipping ${filename}: invalid section "${section}"`);
    return false;
  }

  if (!threads[date]) threads[date] = {};
  if (!threads[date][section]) threads[date][section] = [];

  const existing = threads[date][section];
  const now = new Date().toISOString();

  for (const entry of entries) {
    if (!entry.author || !entry.content) {
      console.error(`Skipping entry in ${filename}: missing author or content`);
      continue;
    }
    existing.push({
      id: nextId(existing, date, section),
      author: entry.author,
      content: entry.content,
      timestamp: entry.timestamp || now,
    });
  }

  return true;
}

// Main
const threads = loadThreads();
const files = readdirSync(INBOX_DIR).filter(f => f.endsWith('.json'));

if (files.length === 0) {
  console.log('No inbox artifacts to process.');
  process.exit(0);
}

let processed = 0;

for (const file of files) {
  const filepath = join(INBOX_DIR, file);
  try {
    const artifact = JSON.parse(readFileSync(filepath, 'utf-8'));
    if (processArtifact(threads, artifact, file)) {
      unlinkSync(filepath);
      processed++;
      console.log(`Processed: ${file}`);
    }
  } catch (err) {
    console.error(`Error processing ${file}: ${err.message}`);
  }
}

if (processed > 0) {
  writeFileSync(THREADS_FILE, JSON.stringify(threads, null, 2) + '\n');
  console.log(`Done. Processed ${processed} artifact(s).`);
} else {
  console.log('No artifacts were successfully processed.');
}
