import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const quizDir = path.join(root, 'src/data/quizzes');
const files = fs.readdirSync(quizDir).filter((name) => name.endsWith('.ts')).sort();
const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
const explanationWords = /表示|語氣|常用於|常見於|依語境|前項|後項|句意|接續限制|比較正式|書面感|用法|搭配|描述|強調/u;
const findings = [];
let total = 0;

function readQuizzes(filename) {
  const source = fs.readFileSync(path.join(quizDir, filename), 'utf8');
  const match = source.match(/export const quizzes:\s*QuizItem\[\]\s*=\s*\[([\s\S]*?)\n\];/);
  if (!match) throw new Error(`Could not parse quiz array in ${filename}`);
  return JSON.parse(`[${match[1].trim().replace(/,\s*$/, '')}]`);
}

function optionKind(option) {
  if (/^[a-z][a-z0-9ōū-]*$/iu.test(option)) return 'romaji';
  if (/^[\u3040-\u30ffー〜～・]+$/u.test(option)) return 'kana';
  if (/^[\u3400-\u9fff々ー〜～・]+$/u.test(option)) return 'kanji-or-CJK';
  if (/[\u3040-\u30ff]/u.test(option)) return 'Japanese-expression';
  return 'other';
}

for (const filename of files) {
  const islandId = filename.replace(/\.ts$/, '');
  const quizzes = readQuizzes(filename);
  const choices = quizzes.filter((quiz) => quiz.type === 'multiple-choice');
  total += choices.length;
  if (choices.length < 20 || choices.length > 25) {
    findings.push(`${islandId}: expected 20–25 multiple-choice questions, found ${choices.length}`);
  }
  for (const level of levels) {
    const count = choices.filter((quiz) => quiz.jlptLevel === level).length;
    if (count < 4) findings.push(`${islandId}: expected at least 4 ${level} questions, found ${count}`);
  }
  for (const quiz of choices) {
    const options = quiz.options;
    if (!/[ぁ-ゖァ-ヺ]/u.test(quiz.question) || !/[。！？]/u.test(quiz.question)) {
      findings.push(`${quiz.id}: question needs a Japanese example or prompt with sentence punctuation`);
    }
    if (!Array.isArray(options) || options.length !== 4) {
      findings.push(`${quiz.id}: expected exactly four options`);
      continue;
    }
    if (options.some((option) => typeof option !== 'string' || !option.trim())) findings.push(`${quiz.id}: options must be non-empty strings`);
    if (new Set(options).size !== 4) findings.push(`${quiz.id}: options must be distinct`);
    if (!quiz.correctAnswers?.length || !options.includes(quiz.correctAnswers[0])) {
      findings.push(`${quiz.id}: first correct answer is missing from options`);
    }
    for (const option of options) {
      if (option.length > 32 || /[，；。]/u.test(option) || explanationWords.test(option)) {
        findings.push(`${quiz.id}: option looks like explanatory prose: ${option}`);
      }
    }
    if (islandId === 'onomatopoeia-island' && options.some((option) => !/^[ぁ-ゖァ-ヺー]+$/u.test(option))) {
      findings.push(`${quiz.id}: onomatopoeia options must all be Japanese mimetic words`);
    }
    if (islandId === 'kana-island' && new Set(options.map(optionKind)).size !== 1) {
      findings.push(`${quiz.id}: kana options mix answer categories`);
    }
  }
}

console.log(`Checked ${total} multiple-choice questions across ${files.length} islands.`);
if (findings.length) {
  console.error(`${findings.length} quiz quality issue(s):`);
  for (const finding of findings) console.error(`- ${finding}`);
  process.exitCode = 1;
} else {
  console.log('All checks passed: four distinct options, answer included, clean choice text, five levels represented per island.');
}
