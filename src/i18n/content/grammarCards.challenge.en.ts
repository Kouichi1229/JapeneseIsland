import type { GrammarCardEnglish } from './grammarCards.types';

/** English edition of the hand-written grammar cards on the Mt. Fuji line. */
export const grammarCardsChallengeEn: Record<string, GrammarCardEnglish> = {
  'n1-challenge-1': {
    connection: 'Noun + o yoso ni',
    explanation: 'Acts despite other people’s worry or expectations, often with a critical tone.',
    comparisonNote: 'Disregard for surroundings: the action ignores what others think.',
    tags: ['Disregard for surroundings'],
    examples: [{ en: 'Ignoring the worry around him, he kept taking on the challenge.', context: 'Daily conversation or formal context' }],
  },
  'n1-challenge-2': {
    connection: 'Noun + o towazu',
    explanation: 'Applies regardless of a category, condition or difference; it does not carry a dismissive attitude.',
    comparisonNote: 'No conditions: o towazu says every case is included.',
    tags: ['No conditions'],
    examples: [{ en: 'Anyone can join regardless of age.', context: 'Daily conversation or formal context' }],
  },
  'n1-challenge-3': {
    connection: 'Noun + yue ni / plain form + ga yue ni',
    explanation: 'States a cause or reason in formal written style; it can introduce positive or negative results.',
    comparisonNote: 'Formal causation: yue ni presents a reason in a literary register.',
    tags: ['Formal causation'],
    examples: [{ en: 'Because of his youth, he did not fear failure.', context: 'Daily conversation or formal context' }],
  },
  'n1-challenge-4': {
    connection: 'Plain form + bakari ni',
    explanation: 'Means only because of one cause, producing an undesirable result, with regret or lament.',
    comparisonNote: 'Negative causation: bakari ni blames a single cause for a bad outcome.',
    tags: ['Negative causation'],
    examples: [{ en: 'Simply because I said one word too many, I was misunderstood.', context: 'Daily conversation or formal context' }],
  },
  'n1-challenge-5': {
    connection: 'Plain form + kara',
    explanation: 'States a subjective reason directly and can precede intent, requests or judgments.',
    comparisonNote: 'Spoken reason: kara is direct and subjective.',
    tags: ['Spoken reason'],
    examples: [{ en: 'There is no time, so let us take a taxi.', context: 'Cross-level nuance comparison' }],
  },
  'n1-challenge-6': {
    connection: 'Plain form + ippou de',
    explanation: 'Presents one side of a matter while placing another or opposite side alongside it.',
    comparisonNote: 'Two sides: ippou de balances contrasting aspects.',
    tags: ['Two sides'],
    examples: [{ en: 'It becomes more convenient, while some things are also lost.', context: 'Cross-level nuance comparison' }],
  },
  'n1-challenge-7': {
    connection: 'Plain form + noni',
    explanation: 'Shows that a result goes against expectation, often with regret or dissatisfaction.',
    comparisonNote: 'Expectation gap: noni contrasts what was expected with what happened.',
    tags: ['Expectation gap'],
    examples: [{ en: 'Even though I explained it many times, it did not get through.', context: 'Cross-level nuance comparison' }],
  },
  'n1-challenge-8': {
    connection: 'Noun + ni hoka naranai',
    explanation: 'Emphasizes that something is precisely its essence, cause or truth.',
    comparisonNote: 'Emphatic assertion: ni hoka naranai rules out other explanations.',
    tags: ['Emphatic assertion'],
    examples: [{ en: 'The key to success is nothing other than effort.', context: 'Daily conversation or formal context' }],
  },
  'n1-challenge-supplement-1': {
    connection: 'Noun + o mono tomo sezu',
    explanation: 'Keeps acting without treating difficulty, opposition or danger as an obstacle.',
    comparisonNote: 'The second clause usually describes action that overcomes an obstacle, often in written narrative.',
    tags: ['Overcoming obstacles', 'Written style'],
    examples: [{
      en: 'She continued her research despite the opposition around her.',
      context: 'Upper-intermediate reading, news or formal communication',
    }],
  },
  'n1-challenge-ocr-1': {
    connection: 'Dictionary form or nai form + ni koshita koto wa nai',
    explanation: 'Says a certain course is naturally better, often for a non-forcing suggestion or precaution.',
    comparisonNote: 'Beki da is stronger and carries obligation; ni koshita koto wa nai presents a more desirable option when conditions allow.',
    tags: ['Best option', 'Precautionary advice', 'Reserved tone'],
    examples: [{
      en: 'To be safe, it is best to confirm the reservation details before departure.',
      context: 'Offers careful but non-binding advice.',
    }],
    restriction: 'Common patterns include hayai, ooi or kakunin suru ni koshita koto wa nai.',
  },
  'n1-challenge-ocr-2': {
    connection: 'Noun + nakushite (wa)',
    explanation: 'Means that without the first item, the second cannot hold or be achieved.',
    comparisonNote: 'Nashi ni can mean doing something without X; nakushite wa more directly marks X as an indispensable condition.',
    tags: ['Indispensable condition', 'Formal assertion', 'Necessary premise'],
    examples: [{
      en: 'Without citizens’ cooperation, this region’s disaster response system cannot function.',
      context: 'Points out that collective cooperation is the necessary basis for the system.',
    }],
    restriction: 'Commonly used with abstract results such as success, progress or trust.',
  },
};
