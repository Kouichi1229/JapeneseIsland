/** English copy for the What's New changelog, keyed by entry version. */
export type ChangelogEnglishEntry = {
  title: string;
  highlights: string[];
  /** English link labels keyed by the link href. */
  links?: Record<string, string>;
};

export const changelogEn: Record<string, ChangelogEnglishEntry> = {
  'v2.11': {
    title: 'Shrine & Temple Culture Island Expansion Complete — the 108 New Year Bells and Four Temple Goshuin Are Now Open',
    highlights: [
      'Shrines on the left, temples on the right: the Shrine Culture Island now extends across a Japanese-style stone bridge into a full temple precinct. Walk through the Furai Gate, fan the incense at the censer, bow with palms together at the main hall (temples never clap) and collect your seal at the seal office — all in one visit, so the differences between Shinto and Buddhist worship finally click.',
      'Ring 108 New Year bells at the Benzaiten bell tower: pull the wooden striker yourself and hear a real bronze temple bell with golden sound rings spreading outward. Take the 108-worry purification quiz and strike the 108th bell by hand, or ring all 108 strokes manually to unlock the hidden New Year Ascetic title and its coin reward.',
      'Four-temple picture book with original brush goshuin: Asakusa Kinryu Temple, Kyoto Otowa Temple, Nara Daibutsu Temple, Kamakura Hase Temple and the Joya 108 Bells commemorative seal — five original washi goshuin, all registered in the goshuin room of your Adventurer Passport!',
    ],
    links: {
      '/island/shrine-goshuin': 'Shrine & Temple Island',
      '/shirakawa': 'Shirakawa-go Immersion',
    },
  },
  'v2.10': {
    title: 'Shirakawa-go Winter Immersion & JLPT N3–N1 Mock Exams Now Open',
    highlights: [
      'Shirakawa-go Winter Village Immersion: Explore 4 snow-lit zones on the Conditionals Island—from the Bus Terminal and Shiroyama Observatory (featuring interactive zoom & pan binoculars) to the Wada House irori hearth, Three Houses, Hachiman Shrine, and Deai Bridge. Meet 7 chibi villagers to master Japanese conditionals (-tara, -ba, -to, -nara, -sae...-ba, -mononara) and collect all 6 illumination stamps to light up the entire village!',
      'Village Chief\'s N2–N1 Sentence Scramble Challenge: Drag, drop, and insert Japanese phrase tiles into place with full grammar breakdowns and voice replay. Clear all 9 challenges to trigger a celebratory 3D showcase pose, earn travel coins, and unlock both the Shirakawa-go Illumination Goshuin and Conditional Master Gold Seal in your Adventurer Passport!',
      'Authentic JLPT N3–N1 Randomized Mock Exams on Word Adventure Island: Alongside the original 3 chapters, a new "JLPT Mock Exam (N3–N1)" tab delivers randomized exams strictly matching official JLPT sections (N3: 5 sections / 20 Qs, N2: 6 sections / 24 Qs including word formation, N1: 4 sections / 20 Qs). Practice untimed or with a 15-minute exam countdown timer to earn coins and auto-sync missed words to your purification list.',
    ],
    links: {
      '/shirakawa': 'Shirakawa-go Immersion',
      '/vocab-rpg': 'JLPT Mock Exam',
      '/island/keigo-island': 'Kanazawa Chaya Street',
    },
  },
  'v2.9': {
    title: 'Kanazawa Keigo Island: Chaya District Immersion Now Open',
    highlights: [
      'Kanazawa Keigo Island adds a 3D Chaya District street: stroll the Asano River embankment and the machiya teahouses while listening and choosing your way through real conversations.',
      'Station-by-station apprenticeship, keigo building-block formulas and the washi brush completion notice are all live, so every stop adds progress and learning keigo feels more fun. Come and try it.',
    ],
    links: {
      '/island/keigo-island': 'Kanazawa Keigo Island · Chaya District',
      '/shirakawa': 'Shirakawa-go Gassho Village',
      '/progress': 'Adventurer Passport',
    },
  },
  'v2.8': {
    title: 'Okinawa grand adventure official launch',
    highlights: [
      'Okinawa grand adventure is officially open: tap Okinawa on the archipelago map and press “Enter the Okinawa grand adventure” to land. All eight follow-along levels, the monorail, the souvenir guide and every district walk are open.',
      'Love Island crash fix: the heart-throb theatre no longer breaks when you switch tabs or open a modal, so the 3D stage and the dual BGM tracks stop fighting over resources; saves and keepsakes are fixed too.',
      'Situational practice rework: the Kanazawa tea street now runs station by station—a wrong answer only shows a hint, and apprentice progress builds up one stop at a time.',
    ],
    links: {
      '/island/okinawa-island': 'Okinawa Island',
      '/?island=love-island': 'Love Island',
      '/progress': 'Adventurer Passport',
    },
  },
  'v2.7': {
    title: 'Vocab Adventure Island official launch',
    highlights: [
      'Vocab Adventure Island is officially open: tap the island on the map or in the bottom navigation to enter—all three N5–N1 chapters, the item tea house and mistake drills welcome every player.',
    ],
    links: {
      '/vocab-rpg': 'Vocab Adventure Island',
      '/?tea=1': 'Kanazawa Tea Street',
      '/island/okinawa-island': 'Okinawa Island',
      '/progress': 'Adventurer Passport',
    },
  },
  'v2.6': {
    title: 'Compact archipelago relayout × three main islands Coming Soon × two-row navigation',
    highlights: [
      'The world map is now more compact: island spacing is tighter and sailing routes flow better, so you can take in the whole archipelago at a glance.',
      'Love Island, Vocab Adventure Island and Okinawa Travel Island now carry Coming Soon badges—stay tuned for their official openings.',
      'The bottom archipelago navigation now uses two rows: category capsules and the island row scroll independently, so both phone and desktop fit on one screen.',
    ],
    links: {
      '/?island=love-island': 'Love Island',
      '/vocab-rpg': 'Vocab Adventure Island',
    },
  },
  'v2.5': {
    title: 'Four Okinawa districts × Yui Rail observation seats and AivisSpeech announcements × hand-held shaved ice at Senagajima Plaza',
    highlights: [
      'Okinawa Travel Island now has four districts—Naha Airport, Kokusai Dori, Shuri old town and Senagajima—each with its own sightseeing route and landmarks.',
      'Yui Rail adds a front-row observation view and pre-recorded AivisSpeech onboard announcements, so you can enjoy the coast and streets along the way.',
      'Senagajima Plaza adds a shaved-ice stand; buy one and stroll with Okinawan shaved ice in hand while enjoying a taste of the tropics.',
    ],
    links: {
      '/island/okinawa-island': 'Okinawa Island',
    },
  },
  'v2.4': {
    title: 'Karaoke Island overhaul × particle mini-game launch × unified site-wide fonts',
    highlights: [
      "Karaoke Island's 16 songs are finalized: demo braking in Mode A, guide-melody volume, and per-song lyric breakpoints and timings corrected—sing correctly to light up the grammar.",
      'Particle mini-game (stage theatre) launch: pick the wrong particle and the hero flops—a beached whale, a flipped cat—so you remember は・が・に・で with a laugh.',
      'Recommended beginner routes and island panels are upgraded for phones, with unified fonts site-wide and no more missing Japanese glyphs.',
    ],
    links: {
      '/island/karaoke-island': 'Karaoke Island',
      '/island/particle-island': 'Particle Mini-game',
    },
  },
  'v2.3': {
    title: 'Shrine V2.0: immersive visits to eight real shrines × limited washi goshuin × site-wide handheld-phone upgrade',
    highlights: [
      "3D immersive worship and unique Easter eggs at eight famous shrines: Fushimi Inari's thousand torii and light/heavy stones, Shimogamo's Mitarashi River water fortune, Senso-ji's hexagonal omikuji box, Sakura Jingu's matchmaking flower bands, Tsurugaoka Hachimangu's great stone steps, Izumo Taisha's giant shimenawa and four-clap ritual, Ise Jingu's sacred pebbles and Shinmei style, and free photography of Itsukushima Shrine's floating torii.",
      "Limited washi watercolor goshuin collection book: all eight shrines' original illustrations and vertical calligraphy goshuin redrawn, with a two-column landscape phone layout that shows them all on one screen.",
      "Costume display stage and 3D motion polish: rebuilt 19 double-sided headwear models, fixed clipping and flicker in the 'banzai' motion, and added free 360-degree touch rotation on the display stage.",
      'Site-wide landscape handheld UI eye-comfort upgrade: the game menu uses a warm deep roasted-tea brown dark theme, and the review notebook, souvenir shop and island landmark labels all fit a phone screen without scrolling.',
    ],
    links: {
      '/island/shrine-goshuin': 'Shrine & Goshuin Island',
      '/?customizer=1': 'Dress-up Avatar & Collection',
      '/?island=photogenic-canal-island': 'Four Seasons Photo Canal Island',
    },
  },
  'v2.2': {
    title: '🎮 Three teaching-interaction upgrades × flip-and-stamp cards, tone mixer, micro-physics sandbox and causative-passive theatre',
    highlights: [
      "🃏 Knowledge-card flip-and-stamp challenge: keywords in example sentences stay masked until you reveal them, a 3D two-choice flip-card quiz plays Web Audio stamp sounds, and a correct answer instantly stamps an 'Acquired' seal and advances island progress.",
      '🎚️ Same-island tone-spectrum mixer: the comparison table becomes a draggable interactive slider with dynamic context bubbles, taking you from N5 everyday speech to N1 written keigo while the table row highlights in sync.',
      '🧪 Micro-physics sandboxes on three tricky islands: a spotlight stage for the particles は／が, a viewpoint tool for the direction of giving and receiving, and bouncy tactile buttons for onomatopoeia (with phone vibration feedback).',
      '🐈 Onomatopoeia Island tabby-cat comic: 16 hand-drawn SVG panels with idle line-art and full-color pressed states, plus animated comic symbols such as dilated pupils, Zzz, lightning and speed lines.',
      "🎭 Causative-passive theatre: switch between four acts—active, causative, passive and causative-passive—with golden command waves and red lightning matching character expressions, staging the two-step 'ordered, then made to suffer' nuance.",
      "🧠 Smarter quiz safeguards: concept cards that cannot be blanked out from examples automatically switch to 'core usage / key difference' matching questions, and cards marked disableQuiz can be stamped as acquired directly.",
    ],
    links: {
      '/island/particle-island': '🪐 Particle Route Island',
      '/island/reason-island': '🧠 Reason Island',
      '/island/onomatopoeia-island': '🎵 Onomatopoeia Island',
      '/island/voice-island': '🎭 Giving/Receiving & Causative-Passive Island',
    },
  },
  'v2.1': {
    title: '⛩️ Three Shrine Island upgrades × 3D bamboo-ladle purification, omamori granting and ema wishes',
    highlights: [
      '💧 Purification is now a 3D bamboo-ladle (hishaku) interaction: stone basin, bamboo spout and rippling water; drag or tap the ladle to pour over the left hand, right hand, rinse the mouth and stand the ladle upright, with blue water particles, splash rings and water sound effects.',
      '🧿 The hilltop shrine office opens: spend coins on five omamori—academic success, good matches, traffic safety, exam passing and wealth—each with an original SVG brocade pouch, Japanese reading and cultural notes; your collection is saved to the progress passport.',
      '🎋 A wooden ema rack now stands beside the worship hall: choose a torii, fox, cherry blossom or daruma design, write a wish in Japanese or Chinese (with common prayer templates), and your ema appears on the 3D rack where you can tap it to read again anytime.',
      '📖 Omamori and ema use the existing jli-progress local persistence, so they survive a refresh or your next visit; the culture-data verification script now checks the omamori and ema contracts too.',
      "✍️ Kana Island adds kana tracing practice: Canvas brush strokes that thicken with speed, rice-grid tracing guides and translucent underlay characters; switch between hiragana and katakana, hide the underlay for recall, and earn a 'Writing Complete' stamp saved to local progress.",
    ],
    links: {
      '/island/shrine-goshuin': '⛩️ Shrine & Goshuin Island',
      '/island/kana-island': '✍️ Kana Beginner Island',
      '/progress': '📖 Progress Passport',
    },
  },
  'v2.0': {
    title: '🏯 Three Japanese culture exploration islands now open × progress passport upgrade',
    highlights: [
      "🏯 Japan Geography Island (japan-geography): a 3D museum hologram of the Japanese archipelago, paged info cards for all 47 prefectures (capital, area, population, food and festivals), travel-direction challenges and a craftsman-level 'guess the prefecture from its silhouette' quiz.",
      '⛩️ Shrine & Goshuin Island (shrine-goshuin): a forest stone-step approach and hilltop worship hall, purification etiquette and a rhythmic 3D offering-box coin toss, plus original Reiwa goshuin for eight famous shrines including Fushimi Inari, Izumo Taisha and Ise Jingu.',
      '🎋 Traditional Crafts Island (traditional-crafts): a bamboo-grove tea room (3D chasen W-shape whisking), a wooden dye workshop (3D rubber-band tie-dye and timed dipping) and a machiya sweets shop (3D rounding and triangular-bar nerikiri carving); finish to unlock three limited chibi 3D outfit accessories for free!',
      "📖 Progress passport and interaction upgrade: the passport gains a 'culture goshuin stamp wall' with zoom-in viewing, and the cross-device backup screen gets Chinese font and detail refinements.",
    ],
    links: {
      '/island/japan-geography': '🏯 Japan Geography Island',
      '/island/shrine-goshuin': '⛩️ Shrine & Goshuin Island',
      '/island/traditional-crafts': '🎋 Traditional Crafts Island',
      '/progress': '📖 Progress Passport',
    },
  },
  'v1.9': {
    title: '🎤 Karaoke 60FPS sync engine × breath-break calibration across the whole song library',
    highlights: [
      "The playback engine now interpolates local time at 60FPS: using getCurrentTime() as the anchor and extrapolating frame by frame with performance.now(), it removes the half-beat lag caused by the YouTube API's 250–500ms update delay.",
      'Precise braking in reading mode: the original vocal pauses on the same animation frame 0.15 seconds before the line ends, so no song sneaks into the next line.',
      'In rhythm mode, word cards now align to the vocal start by word-start character index and arrive 0.2 seconds early, so they no longer wait for the singer to finish before hitting the judgment line.',
      "Breath breakpoints were reviewed line by line for six songs: the five chorus lines of 'Lemon' use measured timings, and the rest are tightened to 0.4 seconds before the next line (fast continuous lines keep a natural gap).",
    ],
  },
  'v1.8': {
    title: '🐾 Eight anime tribute Easter eggs across the islands × NPC bubble layout fix',
    highlights: [
      'When you roam any of the 16 islands (14 learning islands + Photo Canal Island + Diva Disco Island), 1–2 tribute characters from beloved anime are picked at random to stand by the paths or sights and stroll with you.',
      'Eight copyright-safe fan-inspired characters: a blue-and-white cat traveler, a yellow-and-red striped energetic tiger cub, a glasses-wearing junior detective, a golden-caped bread hero, a green-and-black checkered swordsman, an orange-haired schoolkid, a forest sprite and a moonlight warrior.',
      "Fixed NPC speech bubbles being squeezed into thin vertical strips that covered characters' faces: bubbles now keep a 220–280px horizontal width, wrap normally and open above and to the right of the head.",
      'Each re-entry or island switch brings a different character mix; walk up to see Japanese lines with Chinese translations.',
    ],
  },
  'v1.7': {
    title: '🎤 Sky Diva Island × global BGM and Four Seasons Canal night views',
    highlights: [
      'Added the 16th island, the floating Sky Diva Island of enka and J-POP: an energy-shield dome exterior that opens into a mirror-ball laser disco hall.',
      'A savior for the tone-deaf: Japanese-style karaoke with six original practice songs spanning 1985–2025, dynamic furigana lyrics and N5–N3 grammar capsules.',
      'Two play modes: 🎤 microphone reading scoring (SpeechRecognition ja-JP) and 🥁 silent rhythm word-tapping, with coins and diva/king titles awarded at the results screen.',
      'Added a global [ 🎵 BGM | 🔊 SFX ] control capsule and per-area BGM that cross-fades automatically across the archipelago, canal, Diva Island disco hall and karuta dojo.',
      'Night lights along the canal island embankment: ten vermilion spring lanterns in spring and retro Japanese street lamps in summer, autumn and winter, with a one-tap ☀️ day / 🌙 night toggle in the top-left.',
      '🎆 The fireworks button moved to the top-left control panel (onPointerDown); launching by day automatically switches to a romantic summer night, and four stalls now serve dango, takoyaki, candy apples and yakisoba.',
      'Photo-spot pose visuals upgraded, five random strolling NPCs, and three copyright-safe tribute visitors from beloved anime.',
    ],
  },
  'v1.6': {
    title: '🌸 Four Seasons Photo Canal Island × beginner guide notes',
    highlights: [
      'Added the 15th island, the bridge-less hidden Four Seasons Photo Canal Island: one canal links spring cherry blossoms, summer lanterns, autumn maples and winter snow.',
      'Meet any one goal—5 quiz questions, 3 check-ins or 1 souvenir—to open the hidden route at the harbor teleport circle.',
      "A four-step traveler's note guide opens automatically on your first visit, and the ❓ gameplay guide in the top-right can replay it anytime.",
      'Canal Island supports click-to-walk, Japanese fireworks, summer-night floating lanterns, a duck family and 📸 photo-spot mode with three poses.',
    ],
  },
  'v1.5': {
    title: '🧭 Archipelago map navigation refreshed',
    highlights: [
      "The top-right toolbar is now a single row of capsule buttons that folds into '⚙️ View settings' on narrow screens.",
      'The bottom-left island navigation is now a collapsible single-row horizontal scroller, freeing the full seascape with one tap.',
      'The WASD control hint is now subtle translucent text above the map and no longer covers the bottom navigation.',
    ],
  },
  'v1.4': {
    title: '🏪 Specialty shops from 14 prefectures now open',
    highlights: [
      'Every island now has its own specialty shop, with 42 Japanese regional souvenirs to collect.',
      'Spend coins on limited souvenirs and rare outfit accessories.',
    ],
  },
  'v1.3': {
    title: '🎭 360° dress-up stage and chibi character upgrade',
    highlights: [
      'A rotatable 360° character display stage makes picking accessories more intuitive.',
      "The chibi adventurer's look is fully renewed, with save-code export and import support.",
    ],
  },
  'v1.2': {
    title: '📓 Japanese-notebook hanamaru mistake review book',
    highlights: [
      'Mistakes are filed automatically in a planner-style review book, and correct answers earn a hanamaru stamp.',
      'Filter review by island, JLPT level and question type.',
    ],
  },
  'v1.1': {
    title: '📚 137 N5–N1 nuance questions fully rewritten',
    highlights: [
      'Every question now includes register and situation clues, and explanations compare similar patterns one by one.',
      'Added cross-level comparisons within each island, tracing beginner usage all the way to N1.',
    ],
  },
};
