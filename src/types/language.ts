/**
 * 全站共用：日語能力等級。
 *
 * 文法教材（GrammarItem）、題庫（QuizItem）與動詞活用資料都以此分級，
 * 因此放在共用層，避免領域型別互相匯入。
 */
export type JLPTLevel = 'pre-jlpt' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
