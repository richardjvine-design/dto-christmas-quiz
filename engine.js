// DTO Big Christmas Quiz — questions and scoring (pure, no browser APIs)
export const ROUNDS = [
  { name: 'A little festive spirit', tag: 'THE WARM-UP' },
  { name: 'Hits through the decades', tag: 'THE PLAYLIST' },
  { name: 'Christmas on screen', tag: 'THE BIG SCREEN' },
  { name: 'Reindeer games', tag: 'THE PLAYGROUND' },
  { name: 'The grand finale', tag: 'THE FINAL STRETCH' },
];

export const QUESTIONS = [
  { round: 0, type: 'choice', seconds: 30, title: 'Under which plant is a Christmas kiss traditionally shared?', options: ['Holly', 'Mistletoe', 'Ivy', 'Poinsettia'], correct: 1, answerLabel: 'Mistletoe', explanation: 'Mistletoe is the plant associated with the Christmas kissing tradition.' },
  { round: 0, type: 'choice', seconds: 30, title: 'Which of these is traditionally set alight before being served in the UK?', options: ['Mince pie', 'Christmas pudding', 'Yule log cake', 'Stollen'], correct: 1, answerLabel: 'Christmas pudding', explanation: 'Brandy is traditionally poured over the Christmas pudding and lit before serving.' },
  { round: 0, type: 'choice', seconds: 20, title: 'Quick fire! What colour is Rudolph’s famous nose?', options: ['Gold', 'Green', 'Blue', 'Red'], correct: 3, answerLabel: 'Red', explanation: 'Rudolph is the red-nosed reindeer.' },
  { round: 0, type: 'choice', seconds: 30, title: 'In the song “The Twelve Days of Christmas”, what is given on the fifth day?', options: ['Five gold rings', 'Five calling birds', 'Five turtle doves', 'Five French hens'], correct: 0, answerLabel: 'Five gold rings', explanation: 'The fifth-day gift is five gold rings. Save your counting skills for the finale.' },
  { round: 1, type: 'choice', seconds: 25, title: 'Which crooner sang the classic 1942 recording of “White Christmas”?', options: ['Frank Sinatra', 'Bing Crosby', 'Dean Martin', 'Nat King Cole'], correct: 1, answerLabel: 'Bing Crosby', explanation: 'Bing Crosby recorded the Irving Berlin song in 1942.' },
  { round: 1, type: 'choice', seconds: 25, title: 'Which glam-rock band gave us “Merry Xmas Everybody” in 1973?', options: ['Wizzard', 'Queen', 'Slade', 'Sweet'], correct: 2, answerLabel: 'Slade', explanation: 'Slade’s 1973 festive anthem features Noddy Holder on lead vocals.' },
  { round: 1, type: 'choice', seconds: 20, title: 'Quick fire! Who originally released “Last Christmas” in 1984?', options: ['Wham!', 'Duran Duran', 'Pet Shop Boys', 'Culture Club'], correct: 0, answerLabel: 'Wham!', explanation: 'George Michael wrote and produced the Wham! classic.' },
  { round: 1, type: 'choice', seconds: 25, title: 'Which singer released “All I Want for Christmas Is You” in 1994?', options: ['Whitney Houston', 'Céline Dion', 'Madonna', 'Mariah Carey'], correct: 3, answerLabel: 'Mariah Carey', explanation: 'The song appeared on Mariah Carey’s 1994 album Merry Christmas.' },
  { round: 2, type: 'choice', seconds: 30, title: 'In Home Alone (1990), what is the first name of the boy left behind?', options: ['Charlie', 'Kevin', 'Billy', 'Alex'], correct: 1, answerLabel: 'Kevin', explanation: 'Macaulay Culkin plays Kevin McCallister, whose family accidentally leave him at home.' },
  { round: 2, type: 'choice', seconds: 30, title: 'Who plays Ebenezer Scrooge in The Muppet Christmas Carol (1992)?', options: ['Michael Caine', 'Patrick Stewart', 'Ian McKellen', 'Anthony Hopkins'], correct: 0, answerLabel: 'Michael Caine', explanation: 'Michael Caine plays Scrooge, while Kermit the Frog plays Bob Cratchit.' },
  { round: 2, type: 'choice', seconds: 25, title: 'What is Will Ferrell’s character called in Elf (2003)?', options: ['Jolly', 'Bobby', 'Buddy', 'Buster'], correct: 2, answerLabel: 'Buddy', explanation: 'Buddy is a human raised by elves at the North Pole.' },
  { round: 2, type: 'choice', seconds: 35, title: 'Who voices the title character in the 2018 animated film The Grinch?', options: ['Jim Carrey', 'Tom Hanks', 'Benedict Cumberbatch', 'Steve Carell'], correct: 2, answerLabel: 'Benedict Cumberbatch', explanation: 'Benedict Cumberbatch voices the Grinch in the 2018 film. Jim Carrey played him in the 2000 live-action version.' },
  { round: 3, type: 'choice', seconds: 45, visual: '🏠  👦  ✈️  😱', title: 'Emoji cinema: which Christmas film is hiding here?', options: ['The Polar Express', 'Home Alone', 'Love Actually', 'Arthur Christmas'], correct: 1, answerLabel: 'Home Alone', explanation: 'A house, a child, a plane and a shock: Kevin is home alone while his family fly away.' },
  { round: 3, type: 'text', seconds: 45, visual: 'W O N S A M N', title: 'Snow scramble! Rearrange these seven letters into a wintry character.', placeholder: 'Type the seven-letter word', correct: ['snowman'], answerLabel: 'SNOWMAN', explanation: 'W O N S A M N rearranges to SNOWMAN.' },
  { round: 3, type: 'order', seconds: 60, title: 'Put these festive songs in order of release, oldest first.', options: ['Last Christmas — Wham!', 'White Christmas — Bing Crosby', 'All I Want for Christmas Is You — Mariah Carey', 'Merry Xmas Everybody — Slade'], correct: [1, 3, 0, 2], answerLabel: 'White Christmas → Merry Xmas Everybody → Last Christmas → All I Want for Christmas Is You', explanation: '1942, 1973, 1984 and 1994. 250 points for each song in the right place.' },
  { round: 3, type: 'memory', seconds: 45, study: 8, memory: ['🧸 Teddy bear', '🚂 Toy train', '🥁 Drum', '🧦 Stocking', '⭐ Star', '🔔 Bell'], title: 'Memory test: which item was NOT on Santa’s tray?', options: ['Toy train', 'Drum', 'Candy cane', 'Bell'], correct: 2, answerLabel: 'Candy cane', explanation: 'The tray held a teddy bear, toy train, drum, stocking, star and bell. No candy cane!' },
  { round: 4, type: 'choice', seconds: 40, title: 'Christmas Island, an Australian external territory, is in which ocean?', options: ['Atlantic', 'Pacific', 'Indian', 'Arctic'], correct: 2, answerLabel: 'Indian Ocean', explanation: 'Christmas Island lies in the Indian Ocean, south of Java.' },
  { round: 4, type: 'multi', seconds: 45, title: 'Select ALL THREE spirits named after times of Christmas in Dickens’s A Christmas Carol.', options: ['Christmas Past', 'Christmas Present', 'Christmas Forever', 'Christmas Yet to Come'], correct: [0, 1, 3], answerLabel: 'Christmas Past, Christmas Present and Christmas Yet to Come', explanation: 'Those three spirits visit Scrooge after Jacob Marley’s ghost.' },
  { round: 4, type: 'number', seconds: 60, title: 'Counting every repeated gift in “The Twelve Days of Christmas”, how many gifts are given in total?', placeholder: 'Your best whole-number estimate', correct: 364, answerLabel: '364 gifts', explanation: '12×1 + 11×2 + 10×3 + … + 1×12 = 364. Exact: 1,000 points; within 10: 500; within 25: 250.' },
  { round: 4, type: 'choice', seconds: 35, title: 'Final question! Which song became the UK Christmas Number 1 for the first time in 2023, 39 years after its release?', options: ['Fairytale of New York', 'Last Christmas', 'Merry Xmas Everybody', 'Do They Know It’s Christmas?'], correct: 1, answerLabel: 'Last Christmas — Wham!', explanation: 'Wham! finally took the UK Christmas Number 1 in 2023, 39 years after its 1984 release.' },
];

// ---------- Fleet edition (crew quiz for P&O Cruises and Cunard ships) ----------
export const FLEET_ROUNDS = [
  { name: 'Christmas Crackers', tag: 'CHRISTMAS CRACKERS' },
  { name: 'Christmas Around the World', tag: 'AROUND THE WORLD' },
  { name: 'The P&O Cruises Fleet', tag: 'THE P&O FLEET' },
  { name: 'The Cunard Queens', tag: 'THE CUNARD QUEENS' },
  { name: 'For the Seafarers', tag: 'FOR THE SEAFARERS' },
];
export const FLEET_QUESTIONS = [
  { round: 0, type: 'choice', seconds: 20, title: 'What colour is Santa Claus’s belt?', options: ['Red', 'White', 'Black', 'Green'], correct: 2, answerLabel: 'Black', explanation: 'Santa’s famous red suit is finished off with a big black belt.' },
  { round: 0, type: 'choice', seconds: 25, title: 'Which red Christmas flower originally comes from Mexico?', options: ['Rose', 'Tulip', 'Poinsettia', 'Lotus'], correct: 2, answerLabel: 'Poinsettia', explanation: 'The poinsettia originates from Mexico and has become one of the world’s most recognisable Christmas plants.' },
  { round: 0, type: 'choice', seconds: 20, title: 'How many wheels does Santa’s sleigh have?', options: ['Zero', 'Two', 'Four', 'Six'], correct: 0, answerLabel: 'Zero', explanation: 'Santa’s sleigh travels on runners, not wheels. Although the reindeer probably do most of the hard work!' },
  { round: 0, type: 'choice', seconds: 20, title: 'Which reindeer has a glowing red nose?', options: ['Dasher', 'Comet', 'Rudolph', 'Blitzen'], correct: 2, answerLabel: 'Rudolph', explanation: 'Rudolph the red-nosed reindeer lights the way for Santa’s sleigh.' },
  { round: 0, type: 'choice', seconds: 25, title: 'Which ocean is Christmas Island located in?', options: ['Atlantic Ocean', 'Arctic Ocean', 'Indian Ocean', 'Pacific Ocean'], correct: 2, answerLabel: 'Indian Ocean', explanation: 'Christmas Island was named after being sighted on Christmas Day in 1643.' },
  { round: 1, type: 'choice', seconds: 25, title: 'In which country do Christmas celebrations famously start in September, during the “Ber” months?', options: ['Sweden', 'Philippines', 'Mexico', 'South Africa'], correct: 1, answerLabel: 'Philippines', explanation: 'In the Philippines, Christmas music and decorations can start appearing as early as September!' },
  { round: 1, type: 'choice', seconds: 25, title: 'In Hindi, Christmas is often called “Bada Din”. What does Bada Din mean?', options: ['The Big Day', 'The Holy Night', 'The Day of Lights', 'The Winter Feast'], correct: 0, answerLabel: 'The Big Day', explanation: 'Bada Din means “the Big Day”, a name used for Christmas across India.' },
  { round: 1, type: 'choice', seconds: 25, title: 'In South Africa, which cute tuxedo-wearing bird can you see on the beach on Christmas Day?', options: ['A flamingo', 'A penguin', 'An ostrich', 'A pelican'], correct: 1, answerLabel: 'A penguin', explanation: 'African penguins live along the South African coast, including Boulders Beach near Cape Town, enjoying sand and sunshine!' },
  { round: 1, type: 'choice', seconds: 25, title: 'How do you say “Merry Christmas” in Spanish?', options: ['Bonjour', 'God Jul', 'Feliz Navidad', 'Maligayang Pasko'], correct: 2, answerLabel: 'Feliz Navidad', explanation: 'Feliz Navidad! (God Jul is Swedish, and Maligayang Pasko is Filipino.)' },
  { round: 1, type: 'choice', seconds: 25, title: 'In Sweden, what giant straw animal is traditionally built at Christmas?', options: ['A horse', 'A goat', 'A moose', 'A bear'], correct: 1, answerLabel: 'A goat', explanation: 'Sweden’s famous Gävle Goat is a giant straw Christmas decoration that has become internationally famous.' },
  { round: 2, type: 'choice', seconds: 30, title: 'Which P&O Cruises ship carries the world’s largest Union Flag on her bow, measuring 94 metres long?', options: ['Azura', 'Britannia', 'Ventura', 'Aurora'], correct: 1, answerLabel: 'Britannia', explanation: 'Britannia’s 94-metre Union Flag is the longest version of the flag anywhere in the world.' },
  { round: 2, type: 'choice', seconds: 30, title: 'Which P&O Cruises ship is home to the world’s first gin distillery at sea?', options: ['Iona', 'Arcadia', 'Aurora', 'Azura'], correct: 0, answerLabel: 'Iona', explanation: 'Iona’s still is called Columba and produces Marabelle Gin.' },
  { round: 2, type: 'choice', seconds: 30, title: 'From December 2026, which two P&O Cruises ships will welcome families on selected cruises for the first time?', options: ['Iona and Arvia', 'Britannia and Azura', 'Arcadia and Aurora', 'Ventura and Britannia'], correct: 2, answerLabel: 'Arcadia and Aurora', explanation: 'Both ships will continue offering adults-only cruises alongside selected family-friendly sailings.' },
  { round: 2, type: 'choice', seconds: 30, title: 'Arvia was officially named in 2023 at a beachside ceremony on which Caribbean island?', options: ['Jamaica', 'Antigua', 'St Lucia', 'Barbados'], correct: 3, answerLabel: 'Barbados', explanation: 'Arvia’s godmother is singer Nicole Scherzinger.' },
  { round: 2, type: 'text', seconds: 45, visual: 'N A I T R A B I N', title: 'Ship scramble! Rearrange these nine letters into the name of a P&O Cruises ship.', placeholder: 'Type the ship’s name', correct: ['britannia'], answerLabel: 'BRITANNIA', explanation: 'N A I T R A B I N rearranges to BRITANNIA. Fast fingers needed!' },
  { round: 3, type: 'order', seconds: 60, title: 'Put the four Cunard Queens in the order they entered service, oldest first.', options: ['Queen Anne', 'Queen Mary 2', 'Queen Elizabeth', 'Queen Victoria'], correct: [1, 3, 2, 0], answerLabel: 'Queen Mary 2 → Queen Victoria → Queen Elizabeth → Queen Anne', explanation: '2004, 2007, 2010 and 2024. 250 points for each ship in the right place.' },
  { round: 3, type: 'choice', seconds: 25, title: 'What colour are the funnels on Cunard’s famous Queens?', options: ['Blue', 'Red with a black top', 'Yellow', 'White'], correct: 1, answerLabel: 'Red with a black top', explanation: 'Cunard’s red and black funnels are recognised in ports all over the world.' },
  { round: 3, type: 'choice', seconds: 30, title: 'Which Cunard ship is the largest in the fleet?', options: ['Queen Anne', 'Queen Victoria', 'Queen Mary 2', 'Queen Elizabeth'], correct: 2, answerLabel: 'Queen Mary 2', explanation: 'Queen Mary 2 remains Cunard’s largest ship by gross tonnage.' },
  { round: 3, type: 'choice', seconds: 25, title: 'Which colour is traditionally associated with Cunard’s ship hulls?', options: ['White', 'Navy blue', 'Black', 'Green'], correct: 2, answerLabel: 'Black', explanation: 'A black hull and red funnels: classic Cunard.' },
  { round: 3, type: 'choice', seconds: 35, title: 'Which Cunard ship offers the only regular transatlantic service between Southampton and New York?', options: ['Queen Anne', 'Queen Victoria', 'Queen Mary 2', 'Queen Elizabeth'], correct: 2, answerLabel: 'Queen Mary 2', explanation: 'Queen Mary 2 is the world’s only ocean liner still operating regular scheduled transatlantic crossings.' },
  { round: 4, type: 'choice', seconds: 20, title: 'What is the nautical term for the left-hand side of a ship when facing forward?', options: ['Starboard', 'Port', 'Aft', 'Bow'], correct: 1, answerLabel: 'Port', explanation: 'Port is left and starboard is right when facing the bow.' },
  { round: 4, type: 'choice', seconds: 25, title: 'The UN-recognised Day of the Seafarer is celebrated every year on which date?', options: ['1 May', '25 December', '25 June', '8 March'], correct: 2, answerLabel: '25 June', explanation: 'Every 25 June, the world says thank you to seafarers.' },
  { round: 4, type: 'choice', seconds: 20, title: 'If Santa’s sleigh broke down in the middle of the ocean, which distress signal should he use?', options: ['Ho Ho Help!', 'SOS', 'LOL', 'ETA'], correct: 1, answerLabel: 'SOS', explanation: 'SOS is the internationally recognised Morse code distress signal. Even Santa might need a little help occasionally!' },
  { round: 4, type: 'number', seconds: 60, title: 'P&O Cruises is the world’s oldest cruise line. In what year was P&O founded?', placeholder: 'Your best guess at the year', correct: 1837, answerLabel: '1837', explanation: 'Exact: 1,000 points; within 10 years: 500; within 25 years: 250.' },
  { round: 4, type: 'memory', seconds: 45, study: 8, memory: ['🎁 Present', '🎄 Christmas tree', '🔔 Bell', '⭐ Star', '🍬 Candy cane', '🎅 Santa hat'], title: 'The grand finale! Which item was NOT on Santa’s tray?', options: ['Christmas tree', 'Candy cane', 'Snowman', 'Bell'], correct: 2, answerLabel: 'Snowman', explanation: 'The tray held a present, Christmas tree, bell, star, candy cane and Santa hat. No snowman!' },
];

/** Every quiz the host can run. Branding is used on the main screen and phones. */
export const QUIZZES = {
  dto: { id: 'dto', questions: QUESTIONS, rounds: ROUNDS, mark: 'DTO', name: 'DTO Big Christmas Quiz', title: 'The DTO Big <span>Christmas</span> Quiz', tagline: 'CARNIVAL UK · END OF YEAR SPECIAL', from: 'from all of us at DTO', short: 'DTO quiz', file: 'DTO-Christmas-Quiz' },
  fleet: { id: 'fleet', questions: FLEET_QUESTIONS, rounds: FLEET_ROUNDS, mark: '⚓', name: 'Fleet Christmas Quiz', title: 'The Fleet <span>Christmas</span> Quiz', tagline: 'P&O CRUISES · CUNARD · CREW EDITION', from: 'from all of us', short: 'Fleet quiz', file: 'Fleet-Christmas-Quiz' },
};

export const BONUS = 250;
export const TOTAL = QUESTIONS.length;

const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

/** Validate the shape of an answer for a question (used before submitting and when scoring). */
export function validAnswer(q, a) {
  if (q.type === 'number') return Number.isInteger(a) && a >= 0 && a <= 100000;
  if (q.type === 'text') return typeof a === 'string' && a.trim().length > 0 && a.length <= 60;
  if (q.type === 'order') return Array.isArray(a) && a.length === q.options.length && new Set(a).size === a.length && a.every(x => Number.isInteger(x) && x >= 0 && x < q.options.length);
  if (q.type === 'multi') return Array.isArray(a) && a.length === 3 && new Set(a).size === 3 && a.every(x => Number.isInteger(x) && x >= 0 && x < q.options.length);
  return Number.isInteger(a) && a >= 0 && a < q.options.length;
}

/** Was this answer fully right? */
export function isRight(q, a) {
  if (!validAnswer(q, a)) return false;
  if (q.type === 'number') return a === q.correct;
  if (q.type === 'order') return q.correct.every((x, i) => x === a[i]);
  if (q.type === 'multi') return q.correct.every(x => a.includes(x));
  if (q.type === 'text') return q.correct.some(x => norm(x) === norm(a));
  return a === q.correct;
}

/**
 * Points for one answer, before any fastest-finger bonus.
 * elapsedMs counts from when answering opened; windowMs is the answer time allowed.
 * Speed scoring (700–1,000) applies to single-answer types. Order and estimate keep partial scoring.
 */
export function points(q, a, elapsedMs, windowMs) {
  if (!validAnswer(q, a)) return 0;
  if (q.type === 'order') return q.correct.reduce((s, x, i) => s + (x === a[i] ? 250 : 0), 0);
  if (q.type === 'number') { const d = Math.abs(a - q.correct); return d === 0 ? 1000 : d <= 10 ? 500 : d <= 25 ? 250 : 0; }
  if (!isRight(q, a)) return 0;
  const f = Math.min(1, Math.max(0, elapsedMs / Math.max(1, windowMs)));
  return 700 + Math.round(300 * (1 - f));
}

// A question's clock moves forward by each pause (timing.pz = [{f: from, t: to}] in server ms).
const pauseTotal = t => (t.pz || []).reduce((s, p) => s + Math.max(0, p.t - p.f), 0);
/** When answering originally opened, before any pause shifted the clock. */
export const openOf = t => t.open - pauseTotal(t);
/** Answer time in ms, not counting time spent paused before the answer arrived. */
export const elapsedOf = (t, at) => Math.max(0, at - openOf(t) - (t.pz || []).reduce((s, p) => s + (p.t <= at ? Math.max(0, p.t - p.f) : 0), 0));

/**
 * Work out every player's standing from the stored answers.
 * players: [{pid, name, joinedAt}]
 * answers: [{pid, idx, answer, at}]   (at = server time in ms)
 * timing:  {[idx]: {open: ms answering opened (shifted by pauses), window: ms allowed, pz: pauses}}  for every revealed question
 * removed: [pid]
 * Returns {table: [{pid,name,score,rank,last,bonus,bonuses,prevRank,right}], fastest: {[idx]: {pid,name,ms}}, right: {[idx]: n}}
 */
export function standings(players, answers, timing, removed = [], questions = QUESTIONS) {
  const gone = new Set(removed);
  const live = players.filter(p => !gone.has(p.pid));
  const ids = new Set(live.map(p => p.pid));
  const byQ = {};
  for (const a of answers) {
    if (!ids.has(a.pid) || !timing[a.idx]) continue;
    const t = timing[a.idx];
    if (a.at < openOf(t) || a.at > t.open + t.window + 2500) continue;
    const key = a.idx;
    (byQ[key] ||= new Map());
    const prev = byQ[key].get(a.pid);
    if (!prev || a.at < prev.at) byQ[key].set(a.pid, a);
  }
  const revealed = Object.keys(timing).map(Number).sort((x, y) => x - y);
  const lastIdx = revealed.length ? revealed[revealed.length - 1] : -1;
  const tot = new Map(live.map(p => [p.pid, { score: 0, before: 0, last: 0, bonus: false, bonuses: 0, right: 0 }]));
  const fastest = {}, rightCount = {};
  for (const idx of revealed) {
    const q = questions[idx], t = timing[idx], m = byQ[idx] || new Map();
    let best = null, n = 0;
    for (const a of m.values()) {
      const el = elapsedOf(t, a.at);
      const pts = points(q, a.answer, el, t.window);
      const r = tot.get(a.pid);
      if (idx === lastIdx) r.before = r.score;
      r.score += pts;
      if (idx === lastIdx) r.last = pts;
      if (isRight(q, a.answer)) {
        n++; r.right++;
        if (!best || a.at < best.at || (a.at === best.at && a.pid < best.pid)) best = a;
      }
    }
    rightCount[idx] = n;
    if (best) {
      const r = tot.get(best.pid);
      r.score += BONUS; r.bonuses++;
      if (idx === lastIdx) { r.last += BONUS; r.bonus = true; }
      fastest[idx] = { pid: best.pid, name: live.find(p => p.pid === best.pid)?.name || '', ms: elapsedOf(t, best.at) };
    }
    if (idx === lastIdx) for (const [pid, r] of tot) if (!m.has(pid)) r.before = r.score;
  }
  const rankOf = key => {
    const arr = live.map(p => ({ p, s: tot.get(p.pid)[key] }))
      .sort((a, b) => b.s - a.s || a.p.joinedAt - b.p.joinedAt || (a.p.pid < b.p.pid ? -1 : 1));
    const out = new Map(); let rank = 0, prev = null;
    arr.forEach((x, i) => { if (x.s !== prev) rank = i + 1; prev = x.s; out.set(x.p.pid, rank); });
    return { arr, out };
  };
  const now = rankOf('score'), before = rankOf('before');
  const table = now.arr.map(({ p }) => {
    const r = tot.get(p.pid);
    return { pid: p.pid, name: p.name, score: r.score, rank: now.out.get(p.pid), prevRank: revealed.length > 1 ? before.out.get(p.pid) : now.out.get(p.pid), last: r.last, bonus: r.bonus, bonuses: r.bonuses, right: r.right };
  });
  return { table, fastest, right: rightCount };
}
