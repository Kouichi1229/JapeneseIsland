/**
 * 卡啦 OK 島的稱號與金幣規則（純函式）。
 */

/** 依準確度與年代頒發歌姬／歌王稱號。 */
export function karaokeTitle(accuracy: number, year: number, locale: 'zh-TW' | 'en' = 'zh-TW'): string {
  if (accuracy >= 92) {
    if (year >= 2020) return locale === 'en' ? 'Reiwa J-POP Star' : '令和 J-POP 歌姬／歌王';
    if (year >= 2000) return locale === 'en' ? 'Heisei Hit-Maker' : '平成國民金曲歌姬／歌王';
    return locale === 'en' ? 'Showa Enka Star' : '昭和演歌之星';
  }
  if (accuracy >= 78) return locale === 'en' ? 'Red & White Rookie Award' : '紅白歌合戰新人賞';
  if (accuracy >= 60) return locale === 'en' ? 'Karaoke Crowd-Pleaser' : '卡拉 OK 人氣歌手';
  if (accuracy >= 40) return locale === 'en' ? 'Tone-Deaf Trainee' : '音痴救星・練習生';
  return locale === 'en' ? 'Brave Off-Key Singer' : '勇敢開唱的音痴勇者';
}

export function karaokeCoins(accuracy: number): number {
  return Math.max(5, Math.min(30, Math.round(accuracy / 4)));
}
