import type { ParticleSceneId } from '../../components/islands/particle-game/ParticleGameScenes';
import type { ParticleGroup } from '../../data/particleGameQuestions';

/** English sentence translations for the particle game, keyed by question id. */
export const PARTICLE_SENTENCE_EN: Record<string, string> = {
  q1: 'I am a student.',
  q2: 'Who came? The main character came.',
  q3: 'The elephant has a long trunk.',
  q4: 'The whale swims in the sea.',
  q5: 'The cat plays on the roof.',
  q6: 'The book is on the table.',
  q7: 'I met a friend at the station.',
  q8: 'I can hear a sound.',
  q9: 'I can see the mountain.',
  q10: 'I ate a meal.',
  q11: 'I am going to school.',
  q12: 'The train arrived at the station.',
};

/** Stage explanations shown after each answer, keyed by scene id. */
export const PARTICLE_SCENE_EXPLANATIONS_EN: Partial<Record<ParticleSceneId, string>> = {
  'q1-ok': 'With は, the wide light opens evenly: “As for me, I am a student.” You are just introducing yourself — no standing ovation needed.',
  'q1-ng': 'With が, the spotlight slams on! が loves pushing people on stage, so a simple introduction becomes a hero’s entrance and everyone turns to look.',
  'q2-ok': 'When you ask “Who came?”, が pushes the answer out — curtain up, spotlight ready, the star makes a grand entrance!',
  'q2-ng': 'With は, the star is left on stage unintroduced while the flat wide light shines on. The audience yawns: so who actually came?',
  'q3-ok': 'は first invites the elephant on stage as the topic, then slowly explains how long its trunk is — like introducing an old friend.',
  'q3-ng': 'With が, the spotlight pushes the elephant out to compare trunks with the rabbit! が loves a contest, but here you are only describing a feature.',
  'q4-ok': 'で is the stage for an action. Once the sea becomes the stage, the whale swims at once and is so happy it blows bubbly water.',
  'q4-ng': 'に pins things to a single point. Pick it and the whale is pinned to the shore, unable to swim — just stranded and struggling.',
  'q5-ok': 'で turns the roof into a playground. The cat takes the stage and chases a yarn ball, tail wagging nonstop.',
  'q5-ng': 'The に nail goes in and the cat freezes on the roof, only blinking: I just wanted to play…',
  'q6-ok': 'に is the point where something exists. The book stays quietly on that spot on the table — that is what あります means.',
  'q6-ng': 'Choosing で turns the table into a stage, so the book grows arms and legs and starts dancing — but books do not move on their own!',
  'q7-ok': 'で is the stage where something happens. The station scene opens and the two friends meet happily, hearts floating out.',
  'q7-ng': 'One に nail and your friend is pinned to the station pillar waiting for you — the meeting becomes a specimen. Who can hug that?',
  'q8-ok': 'With が, the sound drifts into your ears by itself. No grabbing, no chasing — close your eyes and you hear it.',
  'q8-ng': 'を means reaching out to grab something, so your ears stretch way out to scoop up the sound, and the sound keeps hiding in fright.',
  'q9-ok': 'が lets the mountain appear on its own, like scenery popping up to greet you. Being visible really is this natural.',
  'q9-ng': 'Choose を and you have to reach out and grab the mountain! It is huge — can you hold it? It just backs away.',
  'q10-ok': 'を means you grab the object yourself: chopsticks lift the rice to your mouth, and you eat this bite with your own hands.',
  'q10-ng': 'Choose が and the rice thinks it is the star, jumping out of the bowl straight at your mouth — eating does not need to be that aggressive!',
  'q11-he': 'へ is an arrow that only points the direction: “Head toward the school!” You are still on the way, walking slowly.',
  'q11-ni': 'に is the destination point. You are already standing at the school gate, check mark done: I have arrived at school!',
  'q12-ok': 'に is the arrival point. The train glides into the station and stops firmly on that point — that is what 着きました means.',
  'q12-ng': 'へ gives direction but no brakes. The train flies toward the station and cannot stop — it overshoots the stop!',
};

export const PARTICLE_GROUP_LABEL_EN: Record<ParticleGroup, string> = {
  'wa-ga': 'Spotlight · は／が',
  'ni-de': 'Place · に／で',
  'wo-ga': 'Object · を／が',
  'he-ni': 'Direction · へ／に',
};
