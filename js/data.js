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
    // did: contributions to the semifinal, from the proposal's Table 4.
    { name: 'Steven Widinata', role: 'Team lead, hub and security', photo: 'assets/team/steven-studio.jpg', did: 'Hub hardening: passcode lockout, connection limits, role locks; hub tests' },
    { name: 'Jonathan Jeheskiel', role: 'App and interface', photo: 'assets/team/jonathan-studio.jpg', did: 'Student screen, Lab Chart, queue and projector view; finding the hub' },
    { name: 'Elxinvy Caitlyn Gunawan', role: 'User research and design', photo: 'assets/team/elxinvy-studio.jpg', did: 'Survey, assistant interviews, observation; personas and wireframes' },
    { name: 'Moses Joshua Lesmana', role: 'Validation and testing', photo: 'assets/team/moses-studio.jpg', did: 'Test scenarios with simulated students; trial plan and measures' },
  ],

  // Classroom observation. Source: Team jonathanfurry (2026d); proposal claims log.
  observation: {
    ratio: '3 in 4',
    share: 0.75,
    classes: 'Two practicum classes at BINUS University',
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
      { id: 'Q1', hl: '<b>Stuck</b> without knowing how to solve it', short: 'Stuck without knowing how to solve it', text: 'I have been stuck on a lab task without knowing how to solve it', r1: 44, r2: 74, all: 69 },
      { id: 'Q2', hl: 'Sometimes <b>choose not to ask</b> when stuck', short: 'Sometimes choose not to ask when stuck', text: 'I sometimes choose not to ask the lab assistant even when I am stuck', r1: 36, r2: 71, all: 64 },
      { id: 'Q3', hl: '<b>Embarrassed</b> to ask in front of classmates', short: 'Embarrassed to ask in front of classmates', text: 'I feel embarrassed or uncomfortable asking the assistant in front of classmates', r1: 22, r2: 67, all: 59 },
      { id: 'Q4', short: 'Rather ask if only the assistant can see', text: 'I would rather ask if only the assistant, not other students, can see my request', r1: 38, r2: 73, all: 67 },
      { id: 'Q5', short: 'Hard to get help when many need it', text: "It is hard to get the assistant's help when many students also need it", r1: 31, r2: 75, all: 67 },
      { id: 'Q6', hl: 'Have <b>waited a long time</b> for help', short: 'Have waited a long time for help', text: 'I have waited a long time for help during a lab session', r1: 24, r2: 74, all: 65 },
      { id: 'Q7', short: 'Asking from my PC would help', text: 'Asking for help from my computer, without raising my hand, would help me', r1: 58, r2: 80, all: 76 },
      { id: 'Q8', short: 'Need to know my place in the queue', text: 'I need to know my place in the queue to estimate how long I will wait', r1: 49, r2: 74, all: 69 },
      { id: 'Q9', short: 'Consented screen sharing would help', text: 'Sharing my screen, with my consent, would help the assistant understand my problem', r1: 60, r2: 77, all: 74 },
      { id: 'Q10', short: 'Interested in using Mercusoar', text: 'I am interested in using an app like Mercusoar in lab sessions', r1: 47, r2: 76, all: 70 },
    ],
  },

  lab: { seats: 40, assistants: 2, frontPc: 1, backPc: 40 },

  // Automated tests on GitHub main (v0.5.0, 17 Dec 2026): count of #[test] / #[tokio::test] per file.
  tests: {
    // The submitted semifinal proposal says "All 31 automated tests pass"; main at 28 Nov has hub 20 + discovery 9 + config 2.
    semifinal: { count: 31, date: '28 Nov', source: 'semifinal proposal, section 4; main at commit d8a42c6' },
    final: { count: 95, date: '17 Dec', source: 'cargo test on main, v0.5.0' },
    byModule: [
      { id: 'hub', label: 'Hub: queue, roles, passcode, limits', count: 49 },
      { id: 'discovery', label: 'Finding the hub', count: 9 },
      { id: 'logbook', label: 'Logbook', count: 8 },
      { id: 'secure', label: 'TLS and SPAKE2 login', count: 7 },
      { id: 'client', label: 'Encrypted client', count: 3 },
      { id: 'beam', label: 'Beam capture', count: 7 },
      // control.rs (4) and keylock.rs (5)
      { id: 'control', label: 'Beam control', count: 9 },
      { id: 'lib', label: 'Lab config', count: 2 },
      { id: 'demo', label: 'Simulated students', count: 1 },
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

  // rel: the release each pull request first shipped in.
  pullRequests: [
    { n: 2, rel: 'v0.1.0', title: 'Build and publish Windows installers', add: 128, del: 2 },
    { n: 3, rel: 'v0.2.0', title: 'Encrypt hub connections and refuse fake hubs', add: 1871, del: 151 },
    { n: 4, rel: 'v0.2.0', title: 'Logbook v0', add: 935, del: 94 },
    { n: 5, rel: 'v0.3.0', title: 'Beam (view only) with consent', add: 2137, del: 66 },
    { n: 6, title: 'Bump version to 0.3.0', add: 6, del: 6 },
  ],
  releases: [
    { tag: 'v0.1.0', date: '11 Dec', what: 'First Windows installer' },
    { tag: 'v0.2.0', date: '11 Dec', what: 'Encryption and Logbook' },
    { tag: 'v0.3.0', date: '11 Dec', what: 'Beam (view only)' },
  ],

  // Persona pain points, each tied to its evidence.
  personas: {
    nadia: [
      { text: "Gets <b>stuck on errors</b> she can't solve alone", q: 'Q1' },
      { text: 'Sometimes <b>stays silent</b> instead of asking', q: 'Q2' },
      { text: '<b>Does not know</b> when it will be her turn', q: 'Q8' },
    ],
    bima: [
      // Proposal: "both assistants we interviewed are called many times per session, often for a
      // question they have just answered at another PC". The other two are from the interviews, no count.
      { text: 'Called many times, often for <b>a question just answered</b> at another PC', interviews: 2 },
      { text: '<b>Cannot tell</b> who raised a hand first', interviews: null },
      { text: '<b>Must walk over</b> before knowing the problem', interviews: null },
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
  // Every picture is a screenshot of the built app (v0.3.0). Steps 5-6: Beam on one laptop, 12 Dec; the shared screen is a sample task page. mock: true would mark a design mockup.
  demo: [
    { lane: 's', title: 'Sends a Flare', sub: 'Task tag and a short question', img: 'assets/screens/student-form-crop.png', amber: true },
    { lane: 'a', title: 'It lights up', sub: 'On the Lab Chart and in the queue', img: 'assets/screens/console-crop.png', amber: true },
    { lane: 'a', title: '"I\'ll take it"', sub: 'The other assistant sees it is taken', img: 'assets/screens/assistant-queue-crop.png' },
    { lane: 's', title: 'Help is on the way', sub: 'She knows who is coming', img: 'assets/screens/student-helped-crop.png' },
    { lane: 's', title: 'Allows a Beam', sub: 'Nothing shows until she says yes', img: 'assets/screens/beam-consent-crop.png' },
    { lane: 'a', title: 'Sees the screen', sub: 'And sends a private hint', img: 'assets/screens/beam-view-crop.png' },
    { lane: 'a', title: 'Resolved', sub: 'A repeated question goes on the projector', img: 'assets/screens/projector-crop.png' },
  ],

  // Tech stack, from the README on main. why = the reason, in one line.
  stack: [
    { name: 'Tauri 2 (Rust)', why: 'One small native Windows app on every PC' },
    { name: 'React 19 + TypeScript', why: 'Student, assistant and projector screens' },
    { name: 'tokio + tungstenite', why: 'The hub: a WebSocket server inside PC 1' },
    { name: 'rustls + ring', why: 'TLS 1.3 on every connection' },
    { name: 'spake2', why: 'Assistant login that never sends the passcode' },
    { name: 'rusqlite', why: 'Logbook: one SQLite file on the hub PC' },
    { name: 'xcap + jpeg-encoder', why: 'Beam: capture and JPEG, kept in memory only' },
  ],

  // Threat -> defence -> the automated test that proves it (test names from main, 11 Dec).
  security: [
    { threat: 'A classmate sees who asked', defence: 'The hub sends each student only their own Flare', short: "Each student gets only their own Flare", test: 'only_assistants_see_the_queue_and_pc_numbers', file: 'hub' },
    { threat: 'A student opens the assistant view', defence: 'New passcode every session; 5 wrong tries lock that PC out for 10 min', short: "New passcode every session; 5 wrong tries lock the PC", test: 'guessing_passcodes_locks_the_pc_out', file: 'hub' },
    { threat: 'Someone on the Wi-Fi reads Flares', defence: 'TLS 1.3 on every link; the passcode is never sent (SPAKE2)', short: "TLS 1.3 on every link", test: 'nothing_readable_on_the_network', file: 'hub' },
    { threat: 'A fake hub on the network', defence: 'The hub proves the passcode first; pinned PCs check its fingerprint', short: "PCs check the hub's fingerprint", test: 'a_fake_hub_in_the_middle_cannot_log_in_or_fool_the_assistant', file: 'hub' },
    { threat: 'A laptop poses as PC 14', defence: 'One computer can be only one online PC', short: "One computer, one online PC", test: 'another_computer_cannot_pose_as_an_online_pc', file: 'hub' },
    { threat: 'A screen is seen without consent', defence: 'No frame passes before Allow, and only to the assistant who took the Flare', short: "No frame until the student presses Allow", test: 'no_frames_are_passed_on_before_the_student_says_yes', file: 'hub' },
    { threat: 'Two assistants walk to one student', defence: 'A Flare can be claimed once; only its claimer resolves it', short: "A Flare can be claimed only once", test: 'two_assistants_cannot_claim_the_same_flare', file: 'hub' },
  ],
  flareHolds: ['PC number', 'Task number (optional)', 'Question, up to 200 characters (required)', 'When it was sent, claimed and closed', 'Which seat claimed it: Front or Back'],
  flareNever: ['Names or accounts', 'Student IDs', 'Screens: Beam frames stay in memory'],
  securityLimits: [
    'A PC without the hub fingerprint in its config accepts any hub, so an active attacker on the network could read that student\'s own Flare.',
    'The installer is not code-signed yet, so Windows SmartScreen warns on first run.',
  ],

  // Checks run by hand, from the README "Tested" note on main.
  manualRuns: [
    { what: 'Flare to claim, resolve and projector', how: 'Team laptop, simulated students', done: true },
    { what: 'Logbook: CSV holds the right times and outcomes', how: 'Simulated Flares with task numbers', done: true },
    { what: 'Beam: refuse, allow, read code at 100%, hint, Stop', how: 'One laptop, two windows', done: true },
    { what: 'Finding the hub automatically', how: 'One laptop', done: true },
    { what: 'Finding the hub across two laptops', how: 'Phone hotspot', done: false },
    { what: 'Real students in a lab session', how: 'Mini-lab trial, 12 to 15 Dec', done: false },
  ],

  // Test counts per module at the semifinal proposal (main at 28 Nov, commit d8a42c6).
  testsThen: { hub: 20, discovery: 9, lib: 2 },

  milestones: [
    { date: '2026-11-28', label: 'Semifinal proposal' },
    { date: '2026-12-07', label: 'Top 10' },
  ],

  roadmap: {
    built: ['Flare, fair queue, Lab Chart, projector view', 'TLS 1.3, SPAKE2 login, hub fingerprint', 'Windows installer from GitHub Actions', 'Logbook v0 with CSV export', 'Beam (view only) with consent and Stop'],
    finalDay: [
      { id: 'FD1', what: 'Beam control', detail: 'Shipped, only after a second Allow (v0.5.0)' },
      { id: 'FD2', what: 'Session summary', detail: 'Flares per task, wait times, top questions' },
      { id: 'FD3', what: 'Trial fixes', detail: 'The most serious problems found in the mini-lab trial' },
    ],
    after: ['Room layouts for every BINUS lab', 'Reconnect automatically after a restart', 'Code-signed installer', 'A pilot in a real BINUS lab session'],
  },
  // Dates to Final Day. Submission date from the competition's final requirements.
  rail: { from: '2026-12-10', to: '2026-12-20', events: [
    { date: '2026-12-11', label: 'v0.3.0 released', kind: 'done' },
    { from: '2026-12-12', to: '2026-12-15', label: 'Mini-lab trial', kind: 'band' },
    { date: '2026-12-18', label: 'Final submission', kind: 'due' },
    { date: '2026-12-19', label: 'Final Day', kind: 'due' },
  ] },
  notProven: [
    { what: 'That more stuck students ask', why: 'Survey answers are intentions. The trial is the first behaviour test.' },
    { what: 'That it works in a full lab', why: 'Tested on team laptops with simulated students, not 40 PCs on lab Wi-Fi.' },
    { what: 'That it fits every BINUS lab', why: 'Observed in one programme at BINUS University so far.' },
  ],

  // ================= Appendix =================
  // Every automated test on main (v0.5.0), read from the #[test] attributes in each file.
  testInventory: {"hub": ["passcode_looks_like_abc_def", "guessing_passcodes_locks_the_pc_out", "a_login_that_is_never_confirmed_counts_as_a_wrong_guess", "a_confirmation_without_a_login_is_ignored", "lockout_lasts_from_the_last_wrong_guess", "wrong_passcode_is_rejected_and_closes", "right_passcode_works_even_lowercase", "only_the_app_window_and_non_browsers_may_connect", "a_window_that_stops_reading_is_disconnected", "connection_limits_per_computer_and_total", "end_to_end_over_the_network", "a_beam_frame_reaches_the_assistant_over_the_network", "a_beam_stays_live_on_a_slow_network", "nothing_readable_on_the_network", "a_fake_hub_in_the_middle_cannot_log_in_or_fool_the_assistant", "a_pinned_pc_only_talks_to_its_own_hub", "only_the_claiming_assistant_can_release_or_resolve", "claims_are_released_when_the_assistant_leaves", "every_change_to_a_flare_is_written_to_the_logbook", "claims_released_by_a_leaving_assistant_are_logged", "a_flare_without_a_task_from_an_older_app_is_accepted", "a_flare_without_a_question_is_ignored", "the_hub_works_without_a_logbook", "passcode_without_dash_works", "unknown_seat_name_is_rejected", "admin_and_out_of_range_pc_numbers_are_rejected", "another_computer_cannot_pose_as_an_online_pc", "one_computer_cannot_be_two_pcs_at_once", "hub_pc_itself_can_simulate_many_students", "student_cannot_become_assistant_later", "students_cannot_claim_or_resolve", "only_assistants_see_the_queue_and_pc_numbers", "two_assistants_cannot_claim_the_same_flare", "only_the_assistant_who_took_the_flare_can_beam_it", "no_frames_are_passed_on_before_the_student_says_yes", "frames_from_anyone_else_are_dropped", "frames_beyond_the_rate_limit_are_dropped", "only_the_viewer_can_confirm_frames", "a_student_who_says_no_is_not_shown", "every_way_a_beam_ends_tells_both_sides", "hints_go_only_to_the_student_being_viewed", "one_beam_per_pc_and_per_assistant", "control_needs_its_own_yes_after_viewing", "a_student_who_says_no_to_control_is_still_only_viewed", "only_the_assistant_in_control_reaches_the_student", "either_side_can_give_back_control_and_the_screen_stays_shared", "control_on_the_assistants_own_computer_is_flagged", "control_ends_with_the_beam", "an_offline_pc_cannot_be_beamed"], "discovery": ["hub_ids_are_six_hex_characters_and_differ", "answer_is_not_bigger_than_question", "same_hub_twice_counts_once_and_prefers_loopback", "different_hubs_are_all_reported_and_junk_is_ignored", "targets_include_the_wifi_network", "finds_a_running_hub", "finds_nothing_when_no_hub_runs", "reports_two_hubs_when_two_answer", "ignores_anything_but_the_question"], "logbook": ["a_resolved_flare_has_every_time_filled_in", "release_and_cancel_are_recorded", "editing_a_question_keeps_the_time_it_was_sent", "each_hub_session_keeps_its_own_flares", "the_csv_has_the_header_and_one_line_per_flare", "a_logbook_from_v0_2_0_is_exported_and_updated", "exporting_without_a_logbook_says_where_it_lives", "csv_fields_are_escaped"], "secure": ["fingerprints_read_back_however_they_are_written", "the_certificate_carries_the_key_fingerprint", "the_hub_key_is_kept_and_a_damaged_one_is_not_replaced", "right_passcode_logs_in_however_it_is_typed", "wrong_passcode_fails_on_both_sides", "a_login_passed_on_through_another_session_fails", "nothing_sent_contains_the_passcode_and_junk_is_refused"], "beam": ["the_assistant_ends_up_with_the_same_sharp_picture", "a_small_change_sends_a_small_part", "nothing_new_is_sent_until_the_assistant_has_drawn_it", "an_assistant_that_missed_a_frame_gets_a_full_one", "quality_follows_the_network", "a_wide_screen_is_scaled_to_1920_without_gaps", "a_very_busy_screen_still_gets_across"], "control": ["events_read_the_way_the_page_writes_them", "only_sensible_events_are_valid", "keys_map_to_windows_virtual_keys", "input_is_applied_only_on_the_allowed_connection"], "keylock": ["locked_keys_go_to_the_student_only", "tapping_alt_leaves_and_enters", "alt_with_another_key_is_a_shortcut", "nothing_stays_pressed_on_either_pc", "every_key_goes_there_and_back"], "client": ["hub_address_accepts_ipv4_and_localhost_only", "a_reloaded_window_closes_only_its_own_connections", "reports_closed_when_no_hub_runs"], "lib": ["accepts_student_and_both_assistant_seats", "rejects_bad_configs"], "demo": ["every_demo_flare_has_a_question_and_a_lab_task"]},

  // Proposal Table 2: each study and the design decision it changed.
  research: [
    { who: 'Ryan, Pintrich & Midgley (2001)', found: 'Why students avoid help they need: how they judge their own competence, their goals and the classroom', took: 'Asking must not expose the student: Flares are invisible to classmates' },
    { who: 'Kitsantas & Chow (2007)', found: 'College students preferred electronic ways of seeking help and found them more effective', took: 'The request starts on the student\'s own PC' },
    { who: 'Price et al. (2017)', found: 'Interviews with 15 novice programmers on seeking or avoiding help from human and computer tutors', took: 'The computer carries the request; the help stays human' },
    { who: 'Gao, Heckman & Lynch (2022)', found: 'Students with low confidence in computing were more active in virtual than in-person office hours', took: 'A lower barrier reaches the students who stay silent' },
    { who: 'Doebling & Kazerouni (2021)', found: 'Students try easy-to-reach but less useful help first (peers, the web) before office hours (n = 138)', took: 'Make the assistant in the room one step away' },
    { who: 'Smith et al. (2017)', found: 'My Digital Hand logged one-to-one help at three universities and exposed the logistics of help at scale', took: 'Log every Flare: now the Logbook' },
    { who: 'Ren, Krishnamurthi & Fisler (2019)', found: 'A light survey of what students ask in TA hours summarised their questions over a semester', took: 'Task tags show which tasks cause trouble' },
    { who: 'Williams (2021), CDT', found: 'Real-time monitoring software risks student privacy without adequate safeguards', took: 'No screen access without approval and an indicator' },
  ],

  // Full comparison (old deck Appendix A3, same sources as slide 6).
  compareFull: [
    { label: 'Student asks from their own PC', v: ['n', 'q', 'y', 'y', 'y', 'y'] },
    { label: 'Request hidden from classmates', v: ['n', 'q', 'y', 'y', 'y', 'y'] },
    { label: 'Student sees their place in line', v: ['n', 'q', 'q', 'q', 'q', 'y'] },
    { label: 'Two assistants split requests', v: ['n', 'q', 'q', 'q', 'q', 'y'] },
    { label: 'Screen opens only with consent', v: ['na', 'n', 'n', 'n', 'na', 'y'] },
    { label: 'Question shown without its PC', v: ['n', 'q', 'q', 'q', 'n', 'y'] },
    { label: 'Help logged by task', v: ['n', 'q', 'q', 'q', 'y', 'y'] },
    { label: 'Made for', v: ['Any class', 'Supervision', 'Supervision', 'Supervision', 'Office hours', 'Lab sessions'] },
    { label: 'Cost to a lab', v: ['Free', 'Free core', 'Licence', 'Licence', 'Free', 'Free'] },
  ],

  // Proposal Table 5, with where each risk stands on main today.
  risks: [
    { risk: 'Lab firewall blocks the hub', then: 'Test in our own mini lab first; students can type the hub address', now: 'Only PC 1 listens, so student PCs need no firewall change; the address can still be typed', state: 'open' },
    { risk: 'A classmate runs a fake hub', then: 'Never join when two hubs answer; the lab config fixes the hub', now: 'Built: TLS, SPAKE2 for assistants, hub fingerprint in the config (v0.2.0)', state: 'done' },
    { risk: 'Screen view feels like surveillance', then: 'Approval first, indicator and Stop; control needs a second approval', now: 'Built: Beam view with Allow and a Stop bar (v0.3.0); control after a second Allow (v0.4.0)', state: 'done' },
    { risk: 'Students spam or prank Flares', then: 'One open Flare per PC, PC numbers fixed by the config, rate limits', now: 'Built: one computer is one PC, message and connection limits, all tested', state: 'done' },
    { risk: 'Beam takes longer than planned', then: 'View-only first; the core flow never depends on hints or control', now: 'View-only and hints shipped 11 Dec; control shipped 17 Dec (v0.4.0), slow networks handled the same day (v0.5.0)', state: 'done' },
    { risk: 'Logbook export shared too widely', then: 'Not in the proposal', now: 'Only the hub PC can export; the README says to drop the question column before sharing outside the teaching team', state: 'open' },
  ],

  // Logbook CSV columns, in order (logbook.rs CSV_HEADER), with what each holds.
  logbookFields: [
    ['session start', 'When this hub session began'], ['flare id', 'Restarts at 1 every session'], ['pc', 'PC number, 2 to 39'],
    ['task', 'Task number, 1 to 30, optional'], ['question', 'Up to 200 characters, required'], ['sent', 'Local time'],
    ['claimed', 'When an assistant said "I\'ll take it"'], ['claimed by', 'Front or Back'], ['times released', 'Handed back to the queue'],
    ['closed', 'Resolved or cancelled'], ['outcome', 'open, resolved or cancelled'], ['seconds to claim', 'sent to claimed'],
    ['seconds to resolve', 'sent to closed, if resolved'], ['times shown at the front', 'Projector view'], ['times screen viewed', 'Beam'],
  ],
  // Simulated rows in the export's exact format. Not trial data.
  logbookSample: [
    ['2026-12-12 13:00:05', '1', '14', '3', 'my CSS file is not loading', '2026-12-12 13:04:11', '2026-12-12 13:04:40', 'Front', '0', '2026-12-12 13:06:02', 'resolved', '29', '111', '0', '1'],
    ['2026-12-12 13:00:05', '2', '17', '3', 'my CSS file is not loading', '2026-12-12 13:05:30', '2026-12-12 13:06:10', 'Back', '0', '2026-12-12 13:07:15', 'resolved', '40', '105', '1', '0'],
    ['2026-12-12 13:00:05', '3', '35', '5', 'Why does my flexbox not center the div?', '2026-12-12 13:06:48', '', '', '0', '2026-12-12 13:07:30', 'cancelled', '', '', '0', '0'],
  ],

  // Wireframes: status at the semifinal and on main now.
  wireframes: [
    ['W1', 'Setup', 'Built', 'Built'], ['W2', 'Send a Flare', 'Built', 'Built'], ['W3', 'Waiting in line', 'Built', 'Built'],
    ['W4', 'Help is coming, private hint', 'Built, hint planned', 'Built, hint in v0.3.0'], ['W5', 'Consent to screen view', 'Planned', 'Built in v0.3.0'],
    ['W6', 'Assistant console', 'Built', 'Built'], ['W7', 'Projector view', 'Built', 'Built'], ['W8', 'Session summary', 'Planned', 'Next: FD2'],
  ],

  // App palette from the proposal's design system; contrast is computed on the page.
  appPalette: [
    { name: 'Deep sea', hex: '#071A33', use: 'Window background' },
    { name: 'Night card', hex: '#0F2D52', use: 'Cards, Lab Chart seats' },
    { name: 'Lighthouse amber', hex: '#FFC857', use: 'Flares, the main action' },
    { name: 'Sea teal', hex: '#13A89E', use: 'Being helped, success' },
    { name: 'Mist', hex: '#A9BAD0', use: 'Hints, labels, timers' },
    { name: 'Foam', hex: '#F7F9FB', use: 'Body text' },
    { name: 'Signal red', hex: '#FF9A8A', use: 'Stop, a live Beam, a lost connection: only what needs action now', alert: true },
  ],
  contrastPairs: [['Foam', 'Deep sea'], ['Foam', 'Night card'], ['Mist', 'Deep sea'], ['Mist', 'Night card'], ['Lighthouse amber', 'Night card'], ['Deep sea', 'Lighthouse amber'], ['Deep sea', 'Sea teal'], ['Signal red', 'Night card'], ['Deep sea', 'Signal red']],

  references: [
    'CDW. (n.d.). LanSchool subscription license, 1 year [Product listing]. Retrieved November 27, 2026, from https://www.cdw.com/product/lanschool-subscription-license-1-year-technical-support-1-device/6096966',
    'Doebling, A., & Kazerouni, A. (2021). Patterns of academic help-seeking in undergraduate computing students. In Proceedings of the 21st Koli Calling International Conference on Computing Education Research (pp. 1–10). ACM. https://doi.org/10.1145/3488042.3488052',
    'Gao, Z., Heckman, S., & Lynch, C. (2022). Who uses office hours? A comparison of in-person and virtual office hours utilization. In Proceedings of the 53rd ACM Technical Symposium on Computer Science Education (pp. 300–306). ACM. https://doi.org/10.1145/3478431.3499334',
    'Kitsantas, A., & Chow, A. (2007). College students’ perceived threat and preference for seeking help in traditional, distributed, and distance learning environments. Computers & Education, 48(3), 383–395. https://doi.org/10.1016/j.compedu.2005.01.008',
    'Lenovo. (n.d.). Viewing student screens. LanSchool Help Center. Retrieved November 27, 2026, from https://helpdesk.lanschool.com/portal/en/kb/articles/viewing-student-screens-19-1-2023',
    'NetSupport. (n.d.). Raising a help request. NetSupport School for Windows help. Retrieved November 27, 2026, from https://help.netsupportschool.com/en-windows/Content/Windows/Using-tutor/raising_a_help_request_.html',
    'Price, T. W., Liu, Z., Catet, V., & Barnes, T. (2017). Factors influencing students’ help-seeking behavior while programming with human and computer tutors. In Proceedings of the 2017 ACM Conference on International Computing Education Research (pp. 127–135). ACM. https://doi.org/10.1145/3105726.3106179',
    'Ren, Y., Krishnamurthi, S., & Fisler, K. (2019). What help do students seek in TA office hours? In Proceedings of the 2019 ACM Conference on International Computing Education Research (pp. 41–49). ACM. https://doi.org/10.1145/3291279.3339418',
    'Ryan, A. M., Pintrich, P. R., & Midgley, C. (2001). Avoiding seeking help in the classroom: Who and why? Educational Psychology Review, 13(2), 93–114. https://doi.org/10.1023/A:1009013420053',
    'Smith, A. J., Boyer, K. E., Forbes, J., Heckman, S., & Mayer-Patel, K. (2017). My Digital Hand: A tool for scaling up one-to-one peer teaching in support of computer science learning. In Proceedings of the 2017 ACM SIGCSE Technical Symposium on Computer Science Education (pp. 549–554). ACM. https://doi.org/10.1145/3017680.3017800',
    'Team jonathanfurry. (2026a). [Interviews with two BINUS University lab assistants, November 9, 2026] [Unpublished recordings and transcripts]. BINUS University.',
    'Team jonathanfurry. (2026b). Kuesioner pengalaman mahasiswa selama sesi praktikum di laboratorium komputer [Questionnaire on student experience during computer lab practicum sessions] [Unpublished raw data]. BINUS University.',
    'Team jonathanfurry. (2026c). Mercusoar [Computer software]. GitHub. https://github.com/Jonathanjeheskiel/Mercusoar',
    'Team jonathanfurry. (2026d). [Observation of two computer lab practicum classes, September 27 to November 9, 2026] [Unpublished raw data]. BINUS University.',
    'Veyon. (n.d.). Veyon: Open classroom management. Retrieved November 27, 2026, from https://veyon.io/',
    'Williams, L. H. (2021, October 6). Student activity monitoring software and the risks to privacy. Center for Democracy & Technology. https://cdt.org/insights/student-activity-monitoring-software-and-the-risks-to-privacy/',
  ],

  // Mini-lab trial, 12-15 Dec. null until the team sends the results.
  trial: {
    volunteers: null,
    raisedHand: { askedShare: null, medianWaitMin: null, repeats: null },
    mercusoar: { askedShare: null, medianWaitMin: null, repeats: null },
  },
};
