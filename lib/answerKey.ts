import { TAG } from "@/data/const";

/**
 * Answer-key format check for MCQs, shared by the upload screens, the answer
 * editor and the question APIs.
 *
 * Online tests are marked in the student app (crack-it, utils/test-utils.ts
 * normalizeAnswer there): it takes the answer's first line, keeps only its
 * first two characters, drops brackets, and expects a, b, c, d or 1-4. So
 * "(a)", "a)", "(1)" and "a" mark correctly, while an empty "()", "**(a)**"
 * or "Option A" become an empty key - and then every student who answers is
 * marked wrong. This mirrors that rule exactly (it is stricter than this
 * app's own normalizeAnswer), so a key that passes here marks correctly there.
 */
const OPTIONS: Record<string, string> = { a: "a", b: "b", c: "c", d: "d", "1": "a", "2": "b", "3": "c", "4": "d" };

const firstLine = (ans?: string) => (ans ?? "").split("\n")[0].trim();

/** The option marking would read from this answer, or null if none. */
export const mcqKeyOption = (ans?: string): string | null => {
  const head = firstLine(ans).toLowerCase().slice(0, 2).replace(/[()[\]{}]/g, "").trim();
  return OPTIONS[head] ?? null;
};

export const isNumericalTags = (tags?: string[]) => !!tags?.includes(TAG.NUMERICAL);

/**
 * Why this MCQ answer would mark everyone wrong, in words for a teacher, or
 * null when it is fine. A missing answer is not reported here: the screens
 * already show "No answer", and a question can be saved before its answer.
 */
export const mcqKeyProblem = (ans?: string): string | null => {
  if (!ans?.trim() || mcqKeyOption(ans)) return null;
  const line = firstLine(ans);
  if (/^[(\[{]\s*[)\]}]/.test(line)) return "The answer's bracket is empty. Put the option inside it, like (a).";
  if (!line) return "The answer's first line is blank. Start it with the option, like (a).";
  const shown = line.length > 24 ? `${line.slice(0, 24)}…` : line;
  return `The answer must start with the option, like (a). It starts with "${shown}".`;
};

/** The same check for a question as saved: skipped for Numerical questions. */
export const questionKeyProblem = (q: { ans?: string; tags?: string[] }) =>
  isNumericalTags(q.tags) ? null : mcqKeyProblem(q.ans);
