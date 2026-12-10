import { fileURLToPath } from 'node:url';
import { getDb } from './connection.js';
import { runMigrations } from './migrate.js';
import { config } from '../config.js';
import { hashPassword } from '../utils/crypto.js';

const SEED_EVENTS = [
  {
    slug: 'project-design-contest',
    title: 'Project Design Contest (PDC)',
    category: 'Project Expo',
    department: 'Central / All Departments',
    stage: 'DELIVER',
    tagline: 'Flagship national-level working prototype and hardware/software engineering showcase',
    description:
      'STEPCONE\'s flagship national project exhibition invites student teams across India to demonstrate working prototypes, scalable engineering systems, and sustainable solutions aligned with Genesis to Regenesis. Exact judging rubric and booth allocation are subject to the official GMRIT STEPCONE 2027 circular.',
    rules: [
      'Teams must present an original working prototype or live software/hardware demonstration.',
      'Valid college photo ID card is mandatory for all registered team members.',
      'Abstract and system architecture summary must be submitted prior to the presentation round.',
      'Judges\' evaluation on innovation, feasibility, and regenerative impact is final.'
    ],
    eligibility: 'B.E. / B.Tech / M.Tech / Diploma & Science students from recognized institutions',
    team_min: 1,
    team_max: 4,
    fee_inr: 0,
    event_date: '29–30 January 2027',
    event_time: '09:30 AM – 04:30 PM IST (Subject to official circular)',
    venue: 'GMRIT Central Auditorium & Expo Hall, Rajam (Block TBA)',
    rounds: [
      { no: '01', title: 'Abstract Screening', desc: 'Initial evaluation of problem statement, technical design, and regenerative alignment.' },
      { no: '02', title: 'Live Prototype Jury Expo', desc: 'On-campus hardware/software demonstration before academic and industry panelists.' }
    ],
    coordinators: [
      { role: 'Faculty SPOC', name: 'To be announced via GMRIT circular', dept: 'Central Organizing Committee', phone: '+91-8941-252944' },
      { role: 'Student Lead', name: 'To be announced via GMRIT circular', dept: 'STEPCONE 2027 Core Team', phone: 'stepcone@gmrit.org' }
    ],
    featured: 1
  },
  {
    slug: 'national-paper-presentation',
    title: 'National Technical Paper Contest',
    category: 'Paper Presentation',
    department: 'CSE / IT / AI&DS / ECE / EEE / MECH / CIVIL / CHEM',
    stage: 'DISCOVER',
    tagline: 'Present peer-reviewed research and emerging engineering concepts across tracks',
    description:
      'A multi-track national technical paper presentation forum spanning Computing, Electronics, Power & Decarbonization, Mechanical Design, Sustainable Civil Engineering, and Chemical Processes. Final paper format (IEEE template) and track schedule will be confirmed by the respective GMRIT academic departments.',
    rules: [
      'Maximum 2–3 authors per paper; plagiarism above institutional threshold leads to disqualification.',
      'Papers must be submitted in PDF format following standard IEEE two-column formatting.',
      'Each team gets 8 minutes for presentation followed by 2 minutes of Q&A.',
      'Final track timings and presentation rooms are subject to official GMRIT department confirmation.'
    ],
    eligibility: 'UG / PG engineering & technology students nationwide',
    team_min: 1,
    team_max: 3,
    fee_inr: 0,
    event_date: '29–30 January 2027',
    event_time: '10:00 AM – 03:30 PM IST (Subject to official circular)',
    venue: 'Departmental Seminar Halls, GMRIT Campus, Rajam',
    rounds: [
      { no: '01', title: 'Paper & Plagiarism Check', desc: 'Departmental faculty review of full manuscript and originality check.' },
      { no: '02', title: 'Oral Symposium Defense', desc: 'Live slide presentation and technical defense before track evaluators.' }
    ],
    coordinators: [
      { role: 'Faculty SPOC', name: 'Department Track Chairs (TBA)', dept: 'GMRIT Academic Departments', phone: '+91-8941-252944' }
    ],
    featured: 1
  },
  {
    slug: 'regenesis-hackathon',
    title: 'Regenesis 24-Hour Hackathon',
    category: 'Technical',
    department: 'CSE / IT / AI&DS',
    stage: 'DEVELOP',
    tagline: 'Build resilient software, AI, and climate-tech solutions under pressure',
    description:
      'An intensive coding and product-building marathon challenging developers, designers, and data engineers to architect working full-stack or AI/ML prototypes for real-world sustainability and digital transformation problem statements.',
    rules: [
      'All code and models must be authored during the event window; open-source libraries are permitted.',
      'Participants must bring their own laptops and chargers; campus Wi-Fi will be provided.',
      'Problem statements will be released at the opening briefing.',
      'Final demo duration, internet policy, and prize pool are subject to official GMRIT circular.'
    ],
    eligibility: 'Students from CSE, IT, AI&DS, ECE, or allied branches with coding experience',
    team_min: 2,
    team_max: 4,
    fee_inr: 0,
    event_date: '29–30 January 2027',
    event_time: 'Starts 29 Jan 2027, 10:00 AM IST (Subject to official circular)',
    venue: 'CSE & IT Innovation Labs, GMRIT Rajam (Lab TBA)',
    rounds: [
      { no: '01', title: 'Ideation & Architecture Pitch', desc: 'Select problem track and validate system design with mentors.' },
      { no: '02', title: 'Build Sprint & Checkpoint', desc: 'Mid-hackathon mentor review of repository progress and working MVP.' },
      { no: '03', title: 'Final Product Demo', desc: 'Live pitch and codebase walkthrough before the evaluation jury.' }
    ],
    coordinators: [
      { role: 'Chapter Support', name: 'ACM & CSI Student Chapters', dept: 'CSE & IT', phone: 'stepcone@gmrit.org' }
    ],
    featured: 1
  },
  {
    slug: 'decarbonize-smart-grid-challenge',
    title: 'Decarbonize: Clean Energy & Smart Grid',
    category: 'Technical',
    department: 'EEE / CHEM',
    stage: 'DECARBONIZE',
    tagline: 'Engineering low-carbon energy systems, microgrids, and sustainable process flows',
    description:
      'Focused directly on the DECARBONIZE pillar of Genesis to Regenesis, this challenge evaluates simulation models and hardware concepts for renewable microgrids, EV charging optimization, green hydrogen, and industrial carbon capture.',
    rules: [
      'Teams may submit MATLAB/Simulink, PSIM, Aspen, or physical scale models.',
      'System efficiency calculations and lifecycle carbon reduction estimates must be documented.',
      'Safety guidelines apply strictly to any high-voltage or chemical bench demonstrations.'
    ],
    eligibility: 'EEE, ECE, Chemical, Mechanical & Energy Engineering students',
    team_min: 1,
    team_max: 3,
    fee_inr: 0,
    event_date: '29 January 2027',
    event_time: '11:00 AM – 04:00 PM IST (Subject to official circular)',
    venue: 'EEE & Chemical Engineering Block, GMRIT Rajam (Room TBA)',
    rounds: [
      { no: '01', title: 'Design & Carbon Audit', desc: 'Submit schematic and emissions-reduction analysis.' },
      { no: '02', title: 'Simulation / Bench Review', desc: 'Demonstrate model behavior under dynamic load scenarios.' }
    ],
    coordinators: [
      { role: 'Chapter Support', name: 'IIChE & IEI Student Chapters', dept: 'EEE / CHEM', phone: 'stepcone@gmrit.org' }
    ],
    featured: 1
  },
  {
    slug: 'autonomous-robotics-drone-arena',
    title: 'Autonomous Robotics & Drone Voyage',
    category: 'Technical',
    department: 'ECE / MECH',
    stage: 'DESIGN',
    tagline: 'Precision bot navigation, obstacle avoidance, and aerial mission control',
    description:
      'Test mechanical agility and embedded control algorithms across custom-built line-following bots, autonomous rovers, and precision drone navigation courses hosted on the GMRIT campus.',
    rules: [
      'Bot dimensions and battery voltage limits will be published in the official rulebook circular.',
      'Ready-to-fly commercial autonomous kits without custom code/modifications are not eligible.',
      'Safety prop guards are mandatory inside indoor/netted flight zones.'
    ],
    eligibility: 'All Engineering & Polytechnic students',
    team_min: 2,
    team_max: 4,
    fee_inr: 0,
    event_date: '30 January 2027',
    event_time: '10:00 AM – 04:00 PM IST (Subject to official circular)',
    venue: 'GMRIT Open Arena & Robotics Lab, Rajam',
    rounds: [
      { no: '01', title: 'Technical Inspection & Time Trial', desc: 'Dimension/safety check and qualification track run.' },
      { no: '02', title: 'Final Obstacle & Payload Run', desc: 'Timed run with dynamic checkpoints and precision landing.' }
    ],
    coordinators: [
      { role: 'Chapter Support', name: 'IETE & SAEINDIA Student Chapters', dept: 'ECE / MECH', phone: 'stepcone@gmrit.org' }
    ],
    featured: 1
  },
  {
    slug: 'sustainable-cad-green-build',
    title: 'Regenerative CAD & Green Build Expo',
    category: 'Technical',
    department: 'CIVIL / MECH',
    stage: 'DESIGN',
    tagline: 'Net-zero structural modeling, BIM, and mechanical generative design',
    description:
      'A design-first competition where Civil and Mechanical innovators craft resilient structures, passive cooling layouts, and topology-optimized assemblies using CAD/CAE tools.',
    rules: [
      'Design files must be built natively during the timed on-site CAD round or verified in Expo mode.',
      'Permitted software suites and workstation specs will be shared ahead of the event.',
      'Evaluation weighs structural safety factor, material efficiency, and sustainability metrics.'
    ],
    eligibility: 'Civil, Mechanical, Architecture & Allied Engineering students',
    team_min: 1,
    team_max: 2,
    fee_inr: 0,
    event_date: '29 January 2027',
    event_time: '10:30 AM – 03:30 PM IST (Subject to official circular)',
    venue: 'CAD/CAM Center, GMRIT Rajam (Lab TBA)',
    rounds: [
      { no: '01', title: 'Concept Brief & Drafting', desc: 'Timed 2D/3D parametric modeling against a sustainability prompt.' },
      { no: '02', title: 'Analysis & Jury Critique', desc: 'Explain load paths, material choices, and lifecycle impact.' }
    ],
    coordinators: [
      { role: 'Chapter Support', name: 'IGBC & ISTE Student Chapters', dept: 'CIVIL / MECH', phone: 'stepcone@gmrit.org' }
    ],
    featured: 0
  },
  {
    slug: 'applied-ai-iot-workshop',
    title: 'Hands-On Workshop: Edge AI & Industrial IoT',
    category: 'Workshop',
    department: 'ECE / CSE / AI&DS',
    stage: 'DEVELOP',
    tagline: 'Full-day practical bootcamp on deploying tinyML models onto sensor hardware',
    description:
      'An instructor-led workshop bridging cloud machine learning and real-time microcontroller telemetry. Participants build an end-to-end environmental monitoring pipeline with live sensor dashboards.',
    rules: [
      'Bring a laptop with Python 3.10+ and USB-C/USB-A port.',
      'Shared hardware sensor kits are provided at lab benches during the session.',
      'Participation certificate is awarded upon completing the guided lab exercise.'
    ],
    eligibility: 'Open to all branches; basic programming familiarity recommended',
    team_min: 1,
    team_max: 2,
    fee_inr: 0,
    event_date: '29 January 2027',
    event_time: '09:30 AM – 04:00 PM IST (Subject to official circular)',
    venue: 'Embedded & IoT Lab, GMRIT Rajam (Lab TBA)',
    rounds: [
      { no: '01', title: 'Sensor Interfacing & Telemetry', desc: 'Morning hands-on session on MQTT/HTTP edge pipelines.' },
      { no: '02', title: 'Edge Inference Deployment', desc: 'Afternoon lab deploying quantized anomaly detection models.' }
    ],
    coordinators: [
      { role: 'Chapter Support', name: 'ACM-W & IIC Student Chapters', dept: 'CSE / ECE', phone: 'stepcone@gmrit.org' }
    ],
    featured: 0
  },
  {
    slug: 'start-ur-up-pitch',
    title: 'Start-Ur-Up Venture Pitch',
    category: 'Non-Technical',
    department: 'IIC / Management & Entrepreneurship',
    stage: 'DELIVER',
    tagline: 'Pitch scalable tech ventures and social enterprises to founders and mentors',
    description:
      'Designed under the GMRIT Institution\'s Innovation Council (IIC) umbrella, Start-Ur-Up empowers student founders to present business models, unit economics, and regenerative social impact.',
    rules: [
      'Pitch deck maximum 10 slides (Problem, Solution, Market, Traction/Prototype, Financials).',
      '5 minutes pitch + 4 minutes jury Q&A.',
      'Originality and clarity of execution roadmap are key judging criteria.'
    ],
    eligibility: 'All UG / PG students with an early-stage startup idea or prototype',
    team_min: 1,
    team_max: 3,
    fee_inr: 0,
    event_date: '30 January 2027',
    event_time: '10:00 AM – 01:30 PM IST (Subject to official circular)',
    venue: 'IIC Innovation Studio, GMRIT Rajam (Room TBA)',
    rounds: [
      { no: '01', title: 'Deck Submission', desc: 'Submit executive summary and pitch deck.' },
      { no: '02', title: 'Boardroom Pitch', desc: 'Live presentation to angel mentors and IIC faculty evaluators.' }
    ],
    coordinators: [
      { role: 'Chapter Support', name: 'GMRIT IIC Cell', dept: 'Innovation & Entrepreneurship', phone: 'stepcone@gmrit.org' }
    ],
    featured: 0
  },
  {
    slug: 'techno-quiz-cipher-hunt',
    title: 'Techno-Quiz & Cipher Hunt',
    category: 'Non-Technical',
    department: 'Central / All Departments',
    stage: 'DISCOVER',
    tagline: 'Fast-paced STEM trivia, logic puzzles, and campus-wide cryptic treasure trail',
    description:
      'An energetic non-technical arena testing scientific history, lateral thinking, computing trivia, and team coordination across buzzer rounds and QR-cipher checkpoints.',
    rules: [
      'No external internet or AI lookup allowed during buzzer and written prelims.',
      'Teams must check in at every campus clue station in order during Round 2.',
      'Tie-breakers are decided by sudden-death rapid fire.'
    ],
    eligibility: 'Open to all registered STEPCONE 2027 participants',
    team_min: 2,
    team_max: 3,
    fee_inr: 0,
    event_date: '30 January 2027',
    event_time: '02:00 PM – 04:30 PM IST (Subject to official circular)',
    venue: 'GMRIT Main Auditorium & Campus Grounds, Rajam',
    rounds: [
      { no: '01', title: 'Written Rapid Prelims', desc: '25-question mixed STEM, tech-culture, and logic sprint.' },
      { no: '02', title: 'Buzzer & Campus Cipher Trail', desc: 'Top 8 teams compete in live stage buzzer + campus decode.' }
    ],
    coordinators: [
      { role: 'Organizing Team', name: 'STEPCONE Central Spot Events', dept: 'All Departments', phone: 'stepcone@gmrit.org' }
    ],
    featured: 0
  }
];

const SEED_ANNOUNCEMENTS = [
  {
    title: 'STEPCONE 2027 — 19th Edition Dates Announced',
    body: 'Save the dates: 29–30 January 2027 at GMRIT Deemed to be University, Rajam, Andhra Pradesh. Theme: Genesis to Regenesis.',
    category: 'Official',
    pinned: 1
  },
  {
    title: 'Local Portal Notice (Preview & Registration)',
    body: 'This local STEPCONE 2027 application persists participant accounts, event registrations, and inquiries in its local database. Final event fees, room allocations, and coordinator rosters are subject to the official GMRIT circular.',
    category: 'Notice',
    pinned: 1
  },
  {
    title: 'Five Conceptual Pillars: Discover to Deliver',
    body: 'Explore tracks aligned with Discover, Design, Develop, Decarbonize, and Deliver across 10 active GMRIT Student Chapters.',
    category: 'Theme',
    pinned: 0
  }
];

export async function seedDatabase() {
  await runMigrations();
  const db = getDb();

  // Seed admin user if missing
  const existingAdmin = db
    .prepare('SELECT id FROM users WHERE lower(email) = lower(?)')
    .get(config.adminSeed.email);

  if (!existingAdmin) {
    db.prepare(
      `INSERT INTO users (name, email, phone, college, department, year_of_study, password_hash, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'admin')`
    ).run(
      config.adminSeed.name,
      config.adminSeed.email,
      '+91-8941-252944',
      'GMRIT Deemed to be University, Rajam',
      'Central Organizing Committee',
      'Faculty',
      hashPassword(config.adminSeed.password)
    );
    console.log(`[seed] Created admin user: ${config.adminSeed.email}`);
  }

  // Seed events idempotently
  const insertEvent = db.prepare(`
    INSERT INTO events (
      slug, title, category, department, stage, tagline, description,
      rules_json, eligibility, team_min, team_max, fee_inr,
      event_date, event_time, venue, rounds_json, coordinators_json,
      registration_open, featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    ON CONFLICT(slug) DO NOTHING
  `);

  for (const ev of SEED_EVENTS) {
    insertEvent.run(
      ev.slug,
      ev.title,
      ev.category,
      ev.department,
      ev.stage,
      ev.tagline,
      ev.description,
      JSON.stringify(ev.rules),
      ev.eligibility,
      ev.team_min,
      ev.team_max,
      ev.fee_inr,
      ev.event_date,
      ev.event_time,
      ev.venue,
      JSON.stringify(ev.rounds),
      JSON.stringify(ev.coordinators),
      ev.featured
    );
  }

  // Seed announcements if empty
  const annCount = db.prepare('SELECT COUNT(*) as c FROM announcements').get().c;
  if (annCount === 0) {
    const insertAnn = db.prepare(
      'INSERT INTO announcements (title, body, category, pinned, active) VALUES (?, ?, ?, ?, 1)'
    );
    for (const a of SEED_ANNOUNCEMENTS) {
      insertAnn.run(a.title, a.body, a.category, a.pinned);
    }
  }

  // Seed initial visitor stat if missing
  db.prepare('INSERT OR IGNORE INTO site_stats (key, value) VALUES (?, ?)').run('visits', 1900);
}

if (typeof import.meta?.url === 'string' && process.argv[1] === fileURLToPath(import.meta.url)) {
  seedDatabase().then(() => console.log('[seed] Completed successfully'));
}
