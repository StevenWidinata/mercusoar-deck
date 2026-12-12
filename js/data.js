// Every number in the deck lives here, with where it came from.
// Slides read from window.DATA; nothing on a slide is typed by hand.
window.DATA = {
  meta: {
    team: 'jonathanfurry',
    university: 'BINUS University',
    caseName: 'Case 1: Smarter Campus and Learning',
    event: 'STACK 2026 Final Day',
    date: '19 December 2026',
  },

  links: {
    website: { url: 'https://mercusoar-web.vercel.app', label: 'mercusoar-web.vercel.app', name: 'Website', qr: 'assets/qr/website.svg' },
    github: { url: 'https://github.com/Jonathanjeheskiel/Mercusoar', label: 'github.com/Jonathanjeheskiel/Mercusoar', name: 'Code on GitHub', qr: 'assets/qr/github.svg' },
    prototype: { url: 'https://mercusoar-prototype.vercel.app', label: 'mercusoar-prototype.vercel.app', name: 'Clickable prototype', qr: 'assets/qr/prototype.svg' },
    download: { url: 'https://github.com/Jonathanjeheskiel/Mercusoar/releases/latest', label: 'Releases: Mercusoar-Setup-x64.exe', name: 'Download for Windows', qr: 'assets/qr/download.svg' },
  },

  team: [
    { name: 'Steven Widinata', role: 'Team lead, hub and security', photo: 'assets/team/steven.png' },
    { name: 'Jonathan Jeheskiel', role: 'App and interface', photo: 'assets/team/jonathan.png' },
    { name: 'Elxinvy Caitlyn Gunawan', role: 'User research and design', photo: 'assets/team/elxinvy.png' },
    { name: 'Moses Joshua Lesmana', role: 'Validation and testing', photo: 'assets/team/moses-crop.png' },
  ],

  // Classroom observation. Source: Team jonathanfurry (2026d); proposal claims log.
  observation: {
    ratio: '3 in 4',
    share: 0.75,
    classes: 'LA08 and LB08',
    students: 60,
    period: '27 Sep to 9 Nov 2026',
    note: 'Approximate and preliminary',
  },

  // Interviews. Source: Team jonathanfurry (2026a).
  interviews: { n: 2, date: '9 Nov 2026', who: 'BINUS lab assistants' },

  // Survey of BINUS CS students. Source: Team jonathanfurry (2026b).
  // % agree = 4 or 5. Round 1 used a 1-5 scale; round 2 had no neutral option.
  survey: {
    n: 250,
    rounds: [
      { id: 'r1', label: 'Round 1', n: 45, dates: '27 Nov', scale: '1 to 5' },
      { id: 'r2', label: 'Round 2', n: 205, dates: '28 Nov to 10 Dec', scale: 'no neutral option' },
    ],
    items: [
      { id: 'Q1', short: 'Stuck without knowing how to solve it', text: 'I have been stuck on a lab task without knowing how to solve it', r1: 44, r2: 74, all: 69 },
      { id: 'Q2', short: 'Sometimes choose not to ask when stuck', text: 'I sometimes choose not to ask the lab assistant even when I am stuck', r1: 36, r2: 71, all: 64 },
      { id: 'Q3', short: 'Embarrassed to ask in front of classmates', text: 'I feel embarrassed or uncomfortable asking the assistant in front of classmates', r1: 22, r2: 67, all: 59 },
      { id: 'Q4', short: 'Rather ask if only the assistant can see', text: 'I would rather ask if only the assistant, not other students, can see my request', r1: 38, r2: 73, all: 67 },
      { id: 'Q5', short: 'Hard to get help when many need it', text: "It is hard to get the assistant's help when many students also need it", r1: 31, r2: 75, all: 67 },
      { id: 'Q6', short: 'Have waited a long time for help', text: 'I have waited a long time for help during a lab session', r1: 24, r2: 74, all: 65 },
      { id: 'Q7', short: 'Asking from my PC would help', text: 'Asking for help from my computer, without raising my hand, would help me', r1: 58, r2: 80, all: 76 },
      { id: 'Q8', short: 'Need to know my place in the queue', text: 'I need to know my place in the queue to estimate how long I will wait', r1: 49, r2: 74, all: 69 },
      { id: 'Q9', short: 'Consented screen sharing would help', text: 'Sharing my screen, with my consent, would help the assistant understand my problem', r1: 60, r2: 77, all: 74 },
      { id: 'Q10', short: 'Interested in using Mercusoar', text: 'I am interested in using an app like Mercusoar in lab sessions', r1: 47, r2: 76, all: 70 },
    ],
  },

  lab: { seats: 40, assistants: 2, frontPc: 1, backPc: 40 },

  // Automated tests on GitHub main (v0.3.0, 11 Dec 2026): count of #[test] / #[tokio::test] per file.
  tests: {
    semifinal: { count: 22, date: '27 Nov', source: 'cargo test, proposal claims log' },
    final: { count: 72, date: '11 Dec', source: 'npm test on main, README' },
    byModule: [
      { id: 'hub', label: 'Hub: queue, roles, passcode, limits', count: 40 },
      { id: 'discovery', label: 'Finding the hub', count: 9 },
      { id: 'logbook', label: 'Logbook', count: 8 },
      { id: 'secure', label: 'TLS and SPAKE2 login', count: 7 },
      { id: 'client', label: 'Encrypted client', count: 3 },
      { id: 'beam', label: 'Beam capture', count: 3 },
      { id: 'lib', label: 'Lab config', count: 2 },
    ],
  },

  // Commits on main per day (UTC), from the GitHub API.
  commits: [
    { date: '2026-11-16', n: 2 },
    { date: '2026-11-17', n: 2 },
    { date: '2026-11-26', n: 17 },
    { date: '2026-11-27', n: 4 },
    { date: '2026-11-28', n: 5 },
    { date: '2026-12-11', n: 30 },
  ],
  semifinalDate: '2026-11-28',

  pullRequests: [
    { n: 2, title: 'Build and publish Windows installers', add: 128, del: 2 },
    { n: 3, title: 'Encrypt hub connections and refuse fake hubs', add: 1871, del: 151 },
    { n: 4, title: 'Logbook v0', add: 935, del: 94 },
    { n: 5, title: 'Beam (view only) with consent', add: 2137, del: 66 },
  ],
  releases: [
    { tag: 'v0.1.0', date: '11 Dec', what: 'First Windows installer' },
    { tag: 'v0.2.0', date: '11 Dec', what: 'Encryption and Logbook' },
    { tag: 'v0.3.0', date: '11 Dec', what: 'Beam (view only)' },
  ],

  // Persona pain points, each tied to its evidence.
  personas: {
    nadia: [
      { text: 'Gets stuck on errors she cannot solve alone', q: 'Q1' },
      { text: 'Sometimes stays silent instead of asking', q: 'Q2' },
      { text: 'Does not know when it will be her turn', q: 'Q8' },
    ],
    bima: [
      // Proposal: "both assistants we interviewed are called many times per session, often for a
      // question they have just answered at another PC". The other two are from the interviews, no count.
      { text: 'Called many times, often for a question just answered at another PC', interviews: 2 },
      { text: 'Cannot tell who raised a hand first', interviews: null },
      { text: 'Must walk over before knowing the problem', interviews: null },
    ],
  },

  // Comparison. y = documented, n = not possible or not done, q = not described in the docs we reviewed.
  // Sources: CDW (n.d.), Lenovo (n.d.), NetSupport (n.d.), Veyon (n.d.), Smith et al. (2017); proposal claims log.
  compare: {
    cols: ['Raise a hand', 'Veyon', 'NetSupport School', 'LanSchool', 'My Digital Hand', 'Mercusoar'],
    rows: [
      { label: 'Request hidden from classmates', v: ['n', 'q', 'y', 'y', 'y', 'y'] },
      { label: 'Student sees their place in line', v: ['n', 'q', 'q', 'q', 'q', 'y'] },
      { label: 'Two assistants split requests', v: ['n', 'q', 'q', 'q', 'q', 'y'] },
      { label: 'Screen opens only with consent', v: ['na', 'n', 'n', 'n', 'na', 'y'] },
      { label: 'Made for', v: ['Any class', 'Supervision', 'Supervision', 'Supervision', 'Office hours', 'Lab sessions'] },
      { label: 'Cost to a lab', v: ['Free', 'Free core', 'Licence', 'Licence', 'Free', 'Free'] },
    ],
  },

  // Live demo, in order. lane: s = student laptop, a = assistant laptop.
  // mock: true marks design mockups from the semifinal; the built v0.3 is shown live.
  demo: [
    { lane: 's', title: 'Sends a Flare', sub: 'Task tag and an optional question', img: 'assets/screens/student-form-crop.png', amber: true },
    { lane: 'a', title: 'It lights up', sub: 'On the Lab Chart and in the queue', img: 'assets/screens/console-crop.png', amber: true },
    { lane: 'a', title: '"I\'ll take it"', sub: 'The other assistant sees it is taken', img: 'assets/screens/assistant-queue-crop.png' },
    { lane: 's', title: 'Help is on the way', sub: 'She knows who is coming', img: 'assets/screens/student-helped-crop.png' },
    { lane: 's', title: 'Allows a Beam', sub: 'Nothing shows until she says yes', img: 'assets/screens/mock-consent.png', mock: true },
    { lane: 'a', title: 'Sees the screen', sub: 'And sends a private hint', img: 'assets/screens/mock-beam-crop.png', mock: true },
    { lane: 'a', title: 'Resolved', sub: 'A repeated question goes on the projector', img: 'assets/screens/projector-crop.png' },
  ],

  // Mini-lab trial, 12-15 Dec. null until the team sends the results.
  trial: {
    volunteers: null,
    raisedHand: { askedShare: null, medianWaitMin: null, repeats: null },
    mercusoar: { askedShare: null, medianWaitMin: null, repeats: null },
  },
};
