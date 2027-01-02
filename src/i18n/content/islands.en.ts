export interface IslandSpotTranslation {
  name: string;
  description: string;
}

export interface IslandTranslation {
  name: string;
  subtitle: string;
  description: string;
  landmarkName: string;
  prefecture: string;
  spots: Record<string, IslandSpotTranslation>;
}

export const islandEn: Record<string, IslandTranslation> = {
  'kana-island': {
    name: 'Kana Foundations Island',
    subtitle: 'The first island for kana and pronunciation',
    description: 'Climb the stone slopes of Ninenzaka and Sannenzaka, past layered townhouses, up into the Higashiyama hills.',
    landmarkName: 'Kyoto · Ninenzaka / Sannenzaka',
    prefecture: 'Kyoto · Higashiyama',
    spots: {
      'kana-spot-1': { name: 'Fushimi Inari Taisha (Senbon Torii)', description: 'Vermilion torii line the mountain path — Kyoto’s most iconic starting point for faith and travel.' },
      'kana-spot-2': { name: 'Ninenzaka & Sannenzaka (Sanneizaka)', description: 'Stone lanes and wooden townhouses overlap in Kyoto’s best-known walking district.' },
      'kana-spot-3': { name: 'Yasaka Pagoda (Hokan-ji)', description: 'A five-storey pagoda on the Higashiyama slope, at its most dramatic when seen from Sannenzaka.' },
    },
  },
  'particle-island': {
    name: 'Particle Passage Island',
    subtitle: 'From case particles to compound particles',
    description: 'Start with case particles and follow the passage all the way to advanced compound particles.',
    landmarkName: 'Miyajima · Great Torii in the Sea',
    prefecture: 'Hiroshima · Miyajima',
    spots: {
      'particle-spot-1': { name: 'Itsukushima Shrine (Great Torii)', description: 'A vermilion shrine and great torii standing in the Seto Inland Sea at high tide.' },
      'particle-spot-2': { name: 'Mount Misen Summit Observatory', description: 'A sweeping view over the Seto Inland Sea islands and the shipping lanes below.' },
      'particle-spot-3': { name: 'Omotesando Shopping Street (Giant Rice Scoop)', description: 'A giant wooden rice scoop, maple-leaf manju and grilled oysters fill the street.' },
    },
  },
  'verb-island': {
    name: 'Verb Forge Island',
    subtitle: 'Verb conjugation and sentence patterns',
    description: 'Forge verb forms and sentence patterns, from the basics to advanced usage.',
    landmarkName: 'Himeji Castle · White Heron Keep',
    prefecture: 'Hyogo · Himeji',
    spots: {
      'verb-spot-1': { name: 'Himeji Castle (White Main Keep)', description: 'A World Heritage castle like a white heron in flight, with intricate wooden construction.' },
      'verb-spot-2': { name: 'Koko-en (Circuit Garden)', description: 'Nine elegant Edo-period gardens beside the former west residence of Himeji Castle.' },
      'verb-spot-3': { name: 'Mount Shosha Engyo-ji', description: 'A thousand-year temple hidden in the forest, known as the Hieizan of the west.' },
    },
  },
  'adjective-island': {
    name: 'Adjective Garden Island',
    subtitle: 'Adjective conjugation and expression',
    description: 'Grow adjective forms and expressions, from the basics to advanced usage.',
    landmarkName: 'Furano · Patchwork Road Rainbow Fields',
    prefecture: 'Hokkaido · Furano',
    spots: {
      'adj-spot-1': { name: 'Tomita Farm (Rolling Rainbow Fields)', description: 'Seven ribbons of colour roll down the hillside past a white-walled Dutch windmill, with the snow-capped Tokachi range right behind.' },
      'adj-spot-2': { name: 'Forest Elf Terrace (Conifer Cabins)', description: 'A raised wooden boardwalk threads the conifers and four steep-roofed fairy-tale cabins lit by warm lanterns.' },
      'adj-spot-3': { name: 'Furano Scenic Farm (Red Silo)', description: 'A red cylindrical silo, a timber barn, golden hay bales across the pasture and black-and-white cows grazing.' },
    },
  },
  'reason-island': {
    name: 'Cause & Reason Island',
    subtitle: 'Compare the nuance of causal expressions',
    description: 'Compare causal expressions, from the basics to advanced usage.',
    landmarkName: 'Fukui Prefectural Dinosaur Museum · Silver Dome',
    prefecture: 'Fukui · Katsuyama Dinosaur Kingdom',
    spots: {
      'reason-spot-1': { name: 'Fukui Prefectural Dinosaur Museum', description: 'A silver dome and life-size T. rex guard a dinosaur kingdom of complete fossils and reconstructions.' },
      'reason-spot-2': { name: 'Tojinbo (Sea Cliffs)', description: 'Five- and six-sided columnar joints pounded by the rough Sea of Japan.' },
      'reason-spot-3': { name: 'Eihei-ji (Cedar Temple)', description: 'The head temple of Soto Zen, wrapped in deep snow-laden cedars, with quiet halls and corridors.' },
    },
  },
  'contrast-island': {
    name: 'Contrast & Concession Island',
    subtitle: 'From spoken turns to written concession',
    description: 'Move from spoken contrast to written concession, from the basics to advanced usage.',
    landmarkName: 'Nara · Five-Storey Pagoda & Autumn Garden',
    prefecture: 'Nara · Nara City',
    spots: {
      'contrast-spot-1': { name: 'Kofuku-ji (Five-Storey Pagoda)', description: 'Nara’s symbolic wooden five-storey pagoda beside Sarusawa Pond.' },
      'contrast-spot-2': { name: 'Nara Park (Deer & Lawns)', description: 'Wild sika deer roam freely across green lawns.' },
      'contrast-spot-3': { name: 'Todai-ji (Great Buddha Hall)', description: 'The world’s largest wooden building and the great Vairocana Buddha.' },
    },
  },
  'time-island': {
    name: 'Time & Timing Island',
    subtitle: 'Sequence and split-second timing',
    description: 'Practise sequence and split-second timing, from the basics to advanced usage.',
    landmarkName: 'Kawagoe · Bell Tower of Time',
    prefecture: 'Saitama · Kawagoe',
    spots: {
      'time-spot-1': { name: 'Kawagoe Bell Tower', description: 'A wooden bell tower that has marked the hours since the Edo period.' },
      'time-spot-2': { name: 'Kurazukuri Black-Tile Street', description: 'Heavy black-tiled merchant warehouses preserve the look of Little Edo.' },
      'time-spot-3': { name: 'Kawagoe Hikawa Shrine (Wind Chime Corridor)', description: 'A matchmaking shrine whose summer corridor holds two thousand Edo wind chimes.' },
    },
  },
  'condition-island': {
    name: 'Condition & Hypothesis Island',
    subtitle: 'Conditional and hypothetical expressions',
    description: 'Build conditional and hypothetical sentences, from the basics to advanced usage.',
    landmarkName: 'Shirakawa-go · Gassho Village',
    prefecture: 'Gifu · Shirakawa-go',
    spots: {
      'condition-spot-1': { name: 'Shirakawa-go Gassho Village', description: 'A winter fairytale village of steep thatched roofs under deep snow.' },
      'condition-spot-2': { name: 'Shiroyama Castle Keep Observatory', description: 'A high viewpoint over the whole Gassho village and the snowy mountains.' },
      'condition-spot-3': { name: 'Deai Bridge (Suspension Bridge)', description: 'A wooden suspension bridge over the clear Sho River, linking the village and the car park.' },
    },
  },
  'conjecture-island': {
    name: 'Conjecture & Hearsay Island',
    subtitle: 'Inference, appearance and hearsay',
    description: 'Explore inference, appearance and hearsay, from the basics to advanced usage.',
    landmarkName: 'Odaiba · Fuji TV',
    prefecture: 'Tokyo · Odaiba',
    spots: {
      'conjecture-spot-1': { name: 'Fuji TV (Sphere Observatory)', description: 'The iconic sphere suspended in the middle of the silver-grey building.' },
      'conjecture-spot-2': { name: 'Odaiba Seaside Park (Statue of Liberty)', description: 'A breezy bayfront park with a replica Statue of Liberty and Tokyo Bay views.' },
      'conjecture-spot-3': { name: 'Rainbow Bridge Observatory', description: 'A superb view of the Rainbow Bridge and Tokyo Harbour at night.' },
    },
  },
  'extent-island': {
    name: 'Extent & Emphasis Island',
    subtitle: 'Degree and emphasis expressions',
    description: 'Push degree and emphasis to the limit, from the basics to advanced usage.',
    landmarkName: 'Tateyama Kurobe · Snow Corridor',
    prefecture: 'Toyama · Tateyama Kurobe',
    spots: {
      'extent-spot-1': { name: 'Snow Corridor (Giant Snow Walls)', description: 'Walls of pure snow more than ten metres high — a visual limit case.' },
      'extent-spot-2': { name: 'Kurobe Dam (Sightseeing Release)', description: 'Japan’s tallest arch dam and a powerful rainbow-lit water release.' },
      'extent-spot-3': { name: 'Murodo Plain (Mikurigaike Crater Lake)', description: 'A blue crater lake at 2,400 m reflecting the Tateyama peaks.' },
    },
  },
  'voice-island': {
    name: 'Giving-Receiving & Voice Island',
    subtitle: 'Perspective, favour and the agent',
    description: 'Work with perspective, favour and the agent, from the basics to advanced usage.',
    landmarkName: 'Beppu · Umi Jigoku Hot Spring',
    prefecture: 'Oita · Beppu Jigoku',
    spots: {
      'voice-spot-1': { name: 'Beppu Umi Jigoku (Cobalt Spring)', description: 'A cobalt-blue spring steaming all year, the signature stop of the Beppu hell tour.' },
      'voice-spot-2': { name: 'Yufuin · Lake Kinrin', description: 'Morning mist, a lakeside torii and the reflection of Mount Yufu.' },
      'voice-spot-3': { name: 'Kokonoe Yume Suspension Bridge', description: 'Japan’s highest pedestrian suspension bridge, spanning the Naruko river gorge.' },
    },
  },
  'onomatopoeia-island': {
    name: 'Onomatopoeia Island',
    subtitle: 'Sounds, states and feelings',
    description: 'Hear sounds, states and feelings, from the basics to advanced usage.',
    landmarkName: 'Hakone · Open-Air Onsen',
    prefecture: 'Kanagawa · Hakone',
    spots: {
      'onoma-spot-1': { name: 'Hakone Yumoto (Open-Air Bath)', description: 'A healing hot spring where steam rises over the sound of a mountain stream.' },
      'onoma-spot-2': { name: 'Lake Ashi (Torii & Pirate Ship)', description: 'Hakone Shrine’s Peace Torii stands at the lakeside, with pirate ships sailing past.' },
      'onoma-spot-3': { name: 'Owakudani (Steam & Black Eggs)', description: 'A volcanic valley of white steam and its famous black eggs.' },
    },
  },
  'keigo-island': {
    name: 'Keigo & Formal Writing Island',
    subtitle: 'Kanazawa · Drum Gate and tea-house seasons',
    description: 'Pass through Kanazawa Station’s vermilion drum gate into samurai etiquette and tea culture: Kenroku-en’s Kasumigaike pavilion, Kotoji lantern and yukitsuri pines on the left, Higashi Chaya’s wooden lattices on the right, and the pure-white 21st Century Museum with its coloured glass ring behind. Wide snowy paths connect the four areas for practising sonkeigo, kenjogo and formal written Japanese.',
    landmarkName: 'Kanazawa · Drum Gate / Kenroku-en / Higashi Chaya / 21st Century Museum',
    prefecture: 'Ishikawa · Kanazawa',
    spots: {
      'keigo-spot-1': { name: 'Kenroku-en · Kotoji Lantern & Yukitsuri', description: 'The two-legged Kotoji lantern on Kasumigaike Pond looks like a koto bridge; Karasaki pines are protected by radial snow ropes.' },
      'keigo-spot-2': { name: 'Higashi Chaya · Wooden Lattice Street', description: 'Two-storey wooden lattice townhouses line the stone street, with weeping cherries and red-and-white lanterns.' },
      'keigo-spot-3': { name: '21st Century Museum · Colour Activity House', description: 'A pure-white geometric museum fronted by Colour Activity House, a maze of yellow, cyan and magenta glass arcs.' },
    },
  },
  'n1-challenge-island': {
    name: 'N1–N5 Grand Trial Temple',
    subtitle: 'Cross-island discrimination and advanced challenge',
    description: 'A mixed N5–N1 sentence-pattern trial and advanced challenge across the whole archipelago.',
    landmarkName: 'Snowy Mount Fuji · Cloud Shrine',
    prefecture: 'Shizuoka · Mount Fuji Sacred Site',
    spots: {
      'challenge-spot-1': { name: 'Mount Fuji Summit (Sengen Shrine Okumiya)', description: 'Japan’s highest peak and a cloud-top sanctuary symbolising mastery of Japanese.' },
      'challenge-spot-2': { name: 'Fuji Hongu Sengen Shrine (Wakutama Pond)', description: 'The head shrine, surrounded by thousand-year cherries and clear snowmelt.' },
      'challenge-spot-3': { name: 'Shiraito Falls', description: 'Hundreds of silk-like snowmelt falls dropping from black volcanic rock.' },
    },
  },
  'photogenic-canal-island': {
    name: 'Four Seasons Canal Island',
    subtitle: 'Spring, summer, autumn and winter on one river',
    description: 'A bridgeless secret island overseas. A long canal runs through the island, with spring cherry blossoms, summer lanterns, autumn maples and winter snow along its grassy banks — plus Japanese fireworks and photo poses.',
    landmarkName: 'Kawagoe-style · Four Seasons Canal',
    prefecture: 'Saitama · Kawagoe',
    spots: {
      'canal-spot-1': { name: 'Spring · Cherry-Blossom Blizzard Bank', description: 'Somei Yoshino cherries droop over the water while yatai stalls scent the air with three-colour dango.' },
      'canal-spot-2': { name: 'Summer · Lantern River Bed', description: 'Summer lanterns float downstream, with riverbed platforms and weeping willows reflected in the water.' },
      'canal-spot-3': { name: 'Winter · Snow Lantern Shrine', description: 'Snow lanterns and a small shrine quietly light the winter canal on a silver bank.' },
    },
  },
  'karaoke-island': {
    name: 'Enka & J-POP Diva Island',
    subtitle: 'A red-and-white song stage inside a high-altitude energy dome',
    description: 'An energy-shield dome floating eighteen storeys above Shibuya, Tokyo, with a glittering indoor disco: mirror ball, laser beams, a red-and-white song battle stage and a giant golden microphone. No bridge — reach it through the harbour portal, open by default.',
    landmarkName: 'Shibuya Sky Dome · Energy Shield',
    prefecture: 'Tokyo · Shibuya',
    spots: {
      'karaoke-spot-1': { name: 'Red & White Song Battle Main Stage', description: 'A giant golden microphone sculpture and DJ tower; approach to start karaoke practice.' },
      'karaoke-spot-2': { name: 'Mirror-Ball LED Dance Floor', description: 'A multicoloured glowing grid floor, a spinning silver mirror ball and lasers across the room.' },
      'karaoke-spot-3': { name: 'Shibuya Sky DJ Bar', description: 'A neon bar and speaker tower playing a mix from Showa enka to Reiwa J-POP.' },
    },
  },
  'japan-geography': {
    name: 'Japan Geography Island',
    subtitle: 'Eight regions and 47 prefectures in miniature',
    description: 'A large museum hologram base sits in the centre, with a translucent miniature Japan floating overhead. Eight regions are colour-coded and 47 prefecture markers are easy to identify. Learn geography from travel wishes and directional clues, then try the silhouette quiz. The map is a study illustration.',
    landmarkName: 'Museum Hologram · Floating Japan',
    prefecture: 'Japan · Study illustration map',
    spots: {
      'geo-spot-1': { name: 'Museum Hologram Base', description: 'A glowing ring and Japanese lantern pillars surround the floating colour-coded archipelago overhead.' },
      'geo-spot-2': { name: '47 Prefecture Marker Ring', description: 'Click any marker to see its Japanese name, reading, region, food and famous places.' },
      'geo-spot-3': { name: 'Silhouette Dojo', description: 'Guess prefectures from shape alone; hard mode rotates the silhouette at random.' },
    },
  },
  'shrine-goshuin': {
    name: 'Shrine & Goshuin Island',
    subtitle: 'Approach etiquette and a goshuin passport for eight famous shrines',
    description: 'Pass through a great vermilion torii into a stone-lantern approach between deep green forests, then climb to the summit worship hall. Practise temizu, offering, bell rope and two bows, two claps and one bow. Collect original SVG goshuin for eight famous shrines; the rituals and seals are study illustrations.',
    landmarkName: 'Forest Approach · Summit Worship Hall',
    prefecture: 'Japan · Eight famous shrines',
    spots: {
      'shrine-spot-1': { name: 'Great Entrance Torii & Forest Approach', description: 'Bow once before the vermilion torii, then walk the approach lined with stone lanterns and forest.' },
      'shrine-spot-2': { name: 'Temizu Pavilion', description: 'Cleanse the left hand, then the right, rinse the mouth and finally stand the ladle upright.' },
      'shrine-spot-3': { name: 'Worship Hall & Shrine Office', description: 'Offer, ring the bell, bow twice, clap twice and bow once, then collect a goshuin at the office.' },
    },
  },
  'temple-joya': {
    name: 'Temple & Joya Bell Island',
    subtitle: 'The Furai gate, the Benzaiten bell tower and the 108 New Year bells',
    description: 'A temple island of its own, separate from the shrine island. Pass the vermilion Furai gate, fan the white incense smoke, ring the 108 New Year bells at the Benzaiten tower, then press your palms together at the main hall (no clapping) and receive a goshuin from the monk at the seal office. Four great temples and five original brush seals join the eight famous shrines in your adventurer passport.',
    landmarkName: 'Furai Gate · Black-tiled Main Hall · Benzaiten Bell Tower',
    prefecture: 'Japan · Four great temples',
    spots: {
      'temple-spot-1': { name: 'Furai Gate & Giant Red Lantern', description: 'Vermilion pillars under smoked black tiles; bow softly before stepping over the threshold.' },
      'temple-spot-2': { name: 'Benzaiten Bell Tower & the 108 Bells', description: 'Swing the striker log into the bronze bell and let each stroke clear one of the 108 worldly worries.' },
      'temple-spot-3': { name: 'Main Hall & Seal Office', description: 'Press your palms together in one silent bow, then receive an original goshuin from the monk.' },
    },
  },
  'traditional-crafts': {
    name: 'Traditional Crafts Island',
    subtitle: 'Matcha, indigo dyeing and nerikiri sweets workshops',
    description: 'Three low-poly workshops line a stone path: a bamboo tea house, a wooden dye works and a townhouse sweets shop. Complete matcha whisking, indigo dyeing and nerikiri sweets to unlock matching accessories in the existing wardrobe for free. The process is a study illustration; real methods vary by school.',
    landmarkName: 'Bamboo Tea House · Indigo Works · Sweets Shop',
    prefecture: 'Japan · Traditional artisans',
    spots: {
      'craft-spot-1': { name: 'Bamboo Tea House', description: 'A sukiya-style tea house in swaying bamboo where you whisk a bowl of matcha.' },
      'craft-spot-2': { name: 'Wooden Dye Works', description: 'Indigo vats and drying racks stand side by side; fold and bind cloth before dyeing a symmetrical pattern.' },
      'craft-spot-3': { name: 'Townhouse Sweets Shop', description: 'Behind lattice doors and a noren curtain, a glass case displays seasonal nerikiri sweets.' },
    },
  },
  'okinawa-island': {
    name: 'Okinawa Travel Island',
    subtitle: 'Red tiles, shisa and hibiscus on a southern street',
    description: 'A floating travel island in the south. Coral-stone walls, red-tile houses, roof shisa and hibiscus line a gentle slope, and villagers greet you in Okinawan-flavoured Japanese. Clear all eight follow-along levels — customs, Yui Rail, guesthouse, restaurant, shopping, directions, sightseeing and return — to add souvenirs to your travel handbook.',
    landmarkName: 'Okinawa Red-Tile Street · Shisa & Hibiscus',
    prefecture: 'Okinawa · Naha',
    spots: {
      'okinawa-spot-1': { name: 'Naha Airport · Customs', description: 'An immigration counter before a red-tile terminal; practise your passport and sightseeing purpose.' },
      'okinawa-spot-2': { name: 'Yui Rail · Elevated Platform', description: 'A white monorail glides past the elevated platform while the attendant explains tickets and directions.' },
      'okinawa-spot-3': { name: 'Red-Tile Guesthouse', description: 'A red-tile old house ringed by coral-stone walls, where the guesthouse grandma greets travellers under the eaves.' },
      'okinawa-spot-4': { name: 'Shuri · Okinawa Soba Shop', description: 'Bonito broth drifts under the red-tile eaves as the owner asks how many bowls of Okinawa soba you would like.' },
      'okinawa-spot-5': { name: 'Kokusai Street · Souvenir Shop', description: 'Bingata cloth, shisa and boxed sweets fill the stall; practise asking for quantities and paying.' },
      'okinawa-spot-6': { name: 'Tsuboya Street · Shisa Workshop', description: 'An artisan shapes terracotta shisa at a workbench and points you toward the station.' },
      'okinawa-spot-7': { name: 'Taketomi · Star-Sand Beach', description: 'Golden star sand glitters between pale blue water and white beach; the guide shows you how to frame a good photo.' },
      'okinawa-spot-8': { name: 'Farewell Corner', description: 'Under a blue “Come again” sign, the guesthouse grandma sees you off before you leave the island.' },
    },
  },
  'knowledge-island': {
    name: 'Knowledge Island · God of Learning',
    subtitle: 'Tenmangu’s wisteria drum bridge and a Japanese-learning bookshelf',
    description: 'An island of the god of learning, alone on the sea with no wooden bridge — arrive by boat or portal. Pass the vermilion two-storey gate and follow the wisteria trellis and vermilion drum bridge over the pond to the Tenmangu main hall, where the sacred ox and red-and-white plums guard the ema rack. Islanders share Japanese learning materials in front of the gate.',
    landmarkName: 'Tenmangu · Wisteria Drum Bridge',
    prefecture: 'Fukuoka · Dazaifu',
    spots: {
      'knowledge-spot-1': { name: 'Vermilion Two-Storey Gate & Wisteria Trellis', description: 'Vermilion columns, golden brackets and a two-storey irimoya roof, with wisteria hanging before the gate.' },
      'knowledge-spot-2': { name: 'Tenmangu Main Hall & Ema Rack', description: 'A copper-green karahafu roof, shimenawa and golden bell, with wish plaques on both sides.' },
      'knowledge-spot-3': { name: 'Vermilion Drum Bridge & Sacred Ox', description: 'A vermilion drum bridge crosses the pond, with a reclining ox and red-and-white plums beside it.' },
    },
  },
  'vocab-rpg-island': {
    name: 'Word Adventure Island',
    subtitle: 'Spirit-word purification trials · Japanese yokai RPG',
    description: 'A spirit-word trial island in the left secret bay: a vermilion torii and a three-tier Word-Spirit Keep stand on an octagonal blue-stone ley-line base, ringed by a glowing cyan rune circle. Choose meanings, readings and example blanks, then face the boss in reverse word battles to purify the yokai haunting the island.',
    landmarkName: 'Word-Spirit Keep · Cyan Rune Circle',
    prefecture: 'Spirit-Word Island · Trial Bay',
    spots: {
      'vocab-spot-1': { name: 'Vermilion Torii Stone Steps', description: 'Climb the blue-stone steps through the vermilion torii and begin the spirit-word trials.' },
      'vocab-spot-2': { name: 'Cyan Spirit-Word Rune Circle', description: 'A rotating rune circle on the octagonal base turns vocabulary into spirit power against the yokai.' },
      'vocab-spot-3': { name: 'Word-Spirit Keep', description: 'A three-tier Japanese keep with a golden spirit crystal floating above its roof.' },
    },
  },
  'love-island': {
    name: 'Love Island',
    subtitle: 'Tokimeki Koi no Shima · large ring diorama',
    description: 'A heart-fluttering ring sandbox where milk-tea daylight meets night-sea lanterns: the landing dock, sea-breeze café, Matchmaking Shrine, canal festival street and Starlight Stage line a 5 m main path.',
    landmarkName: 'Tokimeki Koi no Shima · Heartbeat Bay',
    prefecture: 'Koi Island · Heartbeat Bay',
    spots: {
      'love-spot-dock': { name: 'Landing Dock & Heartbeat Plaza', description: 'The boardwalk pier, two-tier fountain and love notice board mark the start of the island.' },
      'love-spot-coast': { name: 'Sea-breeze Boardwalk & Open-air Café', description: 'A milk-tea vintage coffee truck, striped parasols and a heart-shaped shell arch frame the photo coast.' },
      'love-spot-shrine': { name: 'Sakura Steps & Matchmaking Shrine', description: 'Eighteen stone steps with red railings lead to three torii, an ema wall and a tea seat beneath the great sakura.' },
      'love-spot-market': { name: 'Canal Shopping Street & Festival Lantern Square', description: 'A winding canal, two red taiko bridges, four stalls and a canopy of red-and-white lanterns.' },
      'love-spot-stage': { name: 'Night-sea Starlight Stage', description: 'A semicircular wooden stage facing the bay, with a string-light backdrop and three tiers of audience benches.' },
    },
  },
};
