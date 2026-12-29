/**
 * English titles for Japanese grammar terminology.
 *
 * These are metalinguistic labels (conjugation forms, tone categories) rather
 * than target forms, so English mode shows the English title as the primary
 * line and keeps the Japanese term as a small subtitle. Actual patterns such
 * as 〜ざるを得ない stay Japanese on purpose.
 */
export const grammarPatternTitlesEn: Record<string, string> = {
  // Kana island categories
  'あ行・か行': 'A-row & ka-row',
  '濁音・半濁音': 'Voiced & semi-voiced sounds',
  '拗音': 'Contracted sounds (yōon)',
  '長音': 'Long vowels',
  '促音': 'Geminate consonants',
  '片假名外來語': 'Katakana loanwords',
  '送り仮名': 'Okurigana',
  '振り仮名': 'Furigana',

  // Verb island conjugation terms
  '五段動詞': 'Godan verbs (u-verbs)',
  '一段動詞': 'Ichidan verbs (ru-verbs)',
  'する／来る': 'Suru & kuru verbs',
  '〜て形': 'Te-form',
  '〜ない形': 'Nai-form (negative)',
  '可能形': 'Potential form',
  '意向形／命令形': 'Volitional & imperative',

  // Adjective island forms
  'い形容詞現在／否定': 'I-adjectives: present & negative',
  'な形容詞現在／否定': 'Na-adjectives: present & negative',
  'い形容詞過去': 'I-adjectives: past',
  '副詞化〜く／〜に': 'Adverbial form: -ku / -ni',
  '〜さ': 'Nominalizer: -sa',
  '〜み': 'Nominalizer: -mi',
  '〜にたえない': 'Cannot bear 〜',
  '〜極まりない': 'Extremely 〜',

  // Conjecture island
  '〜そうだ（樣態／傳聞）': 'Appearance / hearsay',

  // Voice island forms
  '使役形': 'Causative form',
  '受身形': 'Passive form',
  '使役受身': 'Causative-passive',
  'あげる／くれる': 'Giving verbs: ageru / kureru',
  'もらう': 'Receiving verb: morau',
  'いただく／くださる': 'Humble & respectful giving',

  // Keigo island registers
  '尊敬語：お／ご〜になる': 'Respectful form (sonkeigo)',
  '謙讓語：お／ご〜する': 'Humble form (kenjōgo)',
  '丁重語：参る／申す': 'Polite form (teichōgo)',
};
