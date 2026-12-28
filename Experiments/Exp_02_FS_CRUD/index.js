const fs = require("fs/promises");
const path = require("path");

const STORAGE_DIR = path.join(__dirname, "data");

async function ensureFolder(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function writeNote(filePath, text) {
  await ensureFolder(path.dirname(filePath));
  await fs.writeFile(filePath, text, "utf8");
  console.log(`[CREATE] Saved ${path.basename(filePath)}`);
}

async function readNote(filePath) {
  const content = await fs.readFile(filePath, "utf8");
  console.log(`[READ] ${path.basename(filePath)}:\n${content}`);
  return content;
}

async function appendNote(filePath, line) {
  await fs.appendFile(filePath, line, "utf8");
  console.log(`[UPDATE - APPEND] Added content to ${path.basename(filePath)}`);
}

async function overwriteNote(filePath, updatedText) {
  await fs.writeFile(filePath, updatedText, "utf8");
  console.log(`[UPDATE - OVERWRITE] Replaced content of ${path.basename(filePath)}`);
}

async function removeNote(filePath) {
  await fs.unlink(filePath);
  console.log(`[DELETE] Removed ${path.basename(filePath)}`);
}

async function runFileCrud() {
  const recordFile = path.join(STORAGE_DIR, "student_notes.txt");
  const tempFile = path.join(STORAGE_DIR, "scratch_note.txt");

  console.log("=== Experiment 2: File System CRUD (fs/promises) ===\n");

  // CREATE
  await writeNote(recordFile, "Student: Medha | Branch: CSE-21\nTopic: Node.js fs module\n");
  await writeNote(tempFile, "Temporary file created to test unlink/deletion.\n");

  // READ
  await readNote(recordFile);

  // UPDATE (append + overwrite)
  await appendNote(recordFile, "Entry: Appended using fs.appendFile.\n");
  await readNote(recordFile);

  await overwriteNote(
    recordFile,
    "Student: Medha | Branch: CSE-21\nStatus: Updated successfully via fs.writeFile.\n"
  );
  await readNote(recordFile);

  // LIST directory
  const filesBefore = await fs.readdir(STORAGE_DIR);
  console.log("[LIST] Before delete:", filesBefore);

  // DELETE
  await removeNote(tempFile);
  const filesAfter = await fs.readdir(STORAGE_DIR);
  console.log("[LIST] After delete:", filesAfter);
}

runFileCrud().catch((err) => {
  console.error("File CRUD error:", err.message);
  process.exitCode = 1;
});
