import type { ActiveLocale } from '../../../../i18n/types';

/** 古民家住宿劇情的介面文案；英文值不得殘留中文（守門測試會逐字檢查）。 */
export interface OkinawaInnCopy {
  doorPrompt: string;
  doorHint: string;
  actLabel: (index: number, total: number) => string;
  chooseHint: string;
  replyLabel: string;
  learningTitle: string;
  rewardTitle: string;
  recoveredLabel: string;
  next: string;
  finish: string;
  collapse: string;
  expand: string;
  exitHint: string;
  voiceCredit: string;
  dialogLabel: string;
  keepsakeTitle: string;
  keepsakeSubtitle: string;
  keepsakeBag: string;
}

const ZH: OkinawaInnCopy = {
  doorPrompt: '入住古民家',
  doorHint: '點擊赤瓦古民家的格柵拉門',
  actLabel: (index, total) => `第 ${index} / ${total} 幕`,
  chooseHint: '選一句話回應老闆娘',
  replyLabel: '老闆娘的回應',
  learningTitle: '旅遊小知識',
  rewardTitle: '紀念獎勵',
  recoveredLabel: '元氣恢復',
  next: '繼續',
  finish: '走出民宿',
  collapse: '收合劇情卡',
  expand: '展開民宿劇情',
  exitHint: '點擊屋內拉門，或按「走出民宿」回到島上',
  voiceCredit: '語音：AivisSpeech AI 声優-金苗',
  dialogLabel: '首里古民家住宿劇情',
  keepsakeTitle: '獲得三味線書籤',
  keepsakeSubtitle: 'Get sanshin bookmark',
  keepsakeBag: '收進口袋',
};

const EN: OkinawaInnCopy = {
  doorPrompt: 'Stay the night',
  doorHint: 'Click the lattice sliding door of the red-tile inn',
  actLabel: (index, total) => `Act ${index} / ${total}`,
  chooseHint: 'Choose how you reply to the innkeeper',
  replyLabel: 'The innkeeper replies',
  learningTitle: 'Travel note',
  rewardTitle: 'Keepsake',
  recoveredLabel: 'Energy restored',
  next: 'Continue',
  finish: 'Step outside',
  collapse: 'Collapse story card',
  expand: 'Open inn story',
  exitHint: 'Click the sliding door inside, or press “Step outside” to return to the island',
  voiceCredit: 'Voice: AivisSpeech AI · Kanae',
  dialogLabel: 'Shuri kominka inn stay story',
  keepsakeTitle: 'Get sanshin bookmark',
  keepsakeSubtitle: 'Sanshin bookmark',
  keepsakeBag: 'Into your pocket',
};

export function getOkinawaInnCopy(locale: ActiveLocale): OkinawaInnCopy {
  return locale === 'en' ? EN : ZH;
}
