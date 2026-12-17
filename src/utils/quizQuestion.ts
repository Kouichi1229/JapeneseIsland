export interface QuizQuestionParts {
  titleTag: string;
  zhHint: string;
  contextHint: string;
  jaSentence: string;
  instruction: string;
}

const EMPTY_PARTS: QuizQuestionParts = {
  titleTag: '',
  zhHint: '',
  contextHint: '',
  jaSentence: '',
  instruction: '',
};

/** 把題庫的單一字串欄位拆成標題、中文提示、情境、日文例句與作答指示。 */
export function parseQuizQuestion(raw: string): QuizQuestionParts {
  const lines = raw.split('\n').map((line) => line.trim()).filter(Boolean);
  const parts: QuizQuestionParts = { ...EMPTY_PARTS };
  const jaLines: string[] = [];
  let expectJaNext = false;

  for (const line of lines) {
    if (line.startsWith('【') && line.endsWith('】')) {
      parts.titleTag = line;
    } else if (line.startsWith('中文句意：') || line.startsWith('中文提示：')) {
      parts.zhHint = line.replace(/^中文(句意|提示)：/, '');
    } else if (line.startsWith('情境：') || line.startsWith('日文語境：')) {
      parts.contextHint = line.replace(/^(情境|日文語境)：/, '');
    } else if (line === '日文克漏句：') {
      expectJaNext = true;
    } else if (line.startsWith('請選出') || line.startsWith('請填入') || line.startsWith('請注意') || line.startsWith('請輸入')) {
      parts.instruction = line;
    } else if (expectJaNext) {
      jaLines.push(line);
      expectJaNext = false;
    } else {
      jaLines.push(line);
    }
  }

  parts.jaSentence = jaLines.join('\n');
  return parts;
}

export interface ExplanationParts {
  /** 「正解是…」等開頭說明。 */
  lead: string;
  /** ① 破題線索／關鍵文法。 */
  keyPoint: string;
  /** ② 干擾項比較。 */
  comparison: string;
  /** 沒有編號標記時保留全文。 */
  raw: string;
}

/** 拆解題庫 explanation 的 ①／② 段落，供字卡正面與背面複習面共用。 */
export function splitExplanation(raw: string): ExplanationParts {
  const keyIndex = raw.indexOf('①');
  const compareIndex = raw.indexOf('②');
  const lead = (keyIndex >= 0 ? raw.slice(0, keyIndex) : raw).trim();
  const keyPoint = keyIndex >= 0
    ? raw.slice(keyIndex + 1, compareIndex >= 0 ? compareIndex : undefined).trim()
    : '';
  const comparison = compareIndex >= 0 ? raw.slice(compareIndex + 1).trim() : '';
  return { lead, keyPoint, comparison, raw };
}

/** 從干擾項段落抓出「・「選項」說明」形式的比較條目。 */
export function extractOptionComparisons(comparison: string): { option: string; reason: string }[] {
  return comparison
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('・'))
    .map((line) => {
      const body = line.replace(/^・\s*/, '');
      const match = body.match(/^「(.+?)」(.+)$/);
      return match
        ? { option: match[1], reason: match[2].replace(/^[：:，,、\s]+/, '').trim() }
        : { option: '', reason: body };
    });
}
