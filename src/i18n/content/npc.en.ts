export interface EasterEggEn {
  name: string;
  line: string;
  traits: string;
}

/** English names, lines and visual hints for the eight homage NPCs. */
export const easterEggEn: Record<string, EasterEggEn> = {
  'egg-cat': {
    name: 'Future blue-and-white cat traveller',
    line: 'ぼくもどら焼きが大好きだよ！ (I love dorayaki too!)',
    traits: 'Round blue-and-white body, red collar with a golden bell and a tiny bamboo copter',
  },
  'egg-tiger': {
    name: 'Cheerful yellow-and-red striped tiger',
    line: 'いっしょに日本語をがんばろう！ (Let’s work on Japanese together!)',
    traits: 'Orange tiger stripes, red-and-white shirt and a round belly',
  },
  'egg-detective': {
    name: 'Little detective in a blue suit and red bow tie',
    line: '真実はいつもひとつ！日本語のニュアンスも奥が深いね。 (The truth is always one — and Japanese nuance runs deep.)',
    traits: 'Black hair with an ahoge, round glasses, blue suit and red bow tie',
  },
  'egg-bread': {
    name: 'Round bread-headed hero in a red suit and golden cape',
    line: '元気100倍！新しい日本語を覚えよう！ (One hundred times the energy! Let’s learn new Japanese!)',
    traits: 'Round rosy cheeks, brown outfit and a flowing golden cape',
  },
  'egg-slayer': {
    name: 'Green-and-black checkered haori swordsman',
    line: '全集中！文法の呼吸・壱ノ型！ (Total concentration! Grammar breathing, first form!)',
    traits: 'Black-and-red hair, square earrings and a green-and-black checkered haori',
  },
  'egg-student': {
    name: 'Orange-haired student in a blue top and white apron',
    line: 'う〜ん、このN1の文法はちょっと難しいね〜 (Hmm, this N1 grammar is a little hard…)',
    traits: 'Sawtooth fringe, white shirt and a classic red pleated pinafore',
  },
  'egg-forest': {
    name: 'Grey-and-white forest spirit',
    line: 'トト…？ (Toto…? The forest spirit cheers you on with a warm gaze!)',
    traits: 'Round grey-and-white belly, pointed ears, a small green leaf and a soot-ball companion',
  },
  'egg-moon': {
    name: 'Moonlight warrior with red-and-white sailor ribbons',
    line: '月に代わって、N1合格よ！ (In the name of the moon, you will pass N1!)',
    traits: 'Blonde twin tails, red-and-white sailor collar and a golden crescent on the forehead',
  },
};
