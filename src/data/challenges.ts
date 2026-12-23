import {
  Challenge,
  RubricDimensionMeta,
  SkillCategoryId,
  SkillCategoryMeta,
} from '../types/edunexus';

export const SKILL_CATEGORIES: SkillCategoryMeta[] = [
  {
    id: 'technical',
    name: 'Technical Skills',
    shortName: 'Technical',
    description:
      'For students who demonstrate practical technology, coding, data, AI, database, and engineering abilities.',
    subSkills: [
      'Programming and Coding',
      'Web Development',
      'Data Analysis',
      'Artificial Intelligence',
      'Database Management',
      'Engineering and Technology',
    ],
    accentColor: '#2563EB',
    badgeClass: 'bg-blue-50 text-blue-800 ring-1 ring-blue-200',
    gradientClass: 'from-blue-600 to-cyan-600',
    dimensions: [
      { key: 'technicalCorrectness', label: 'Technical Correctness', short: 'Correctness', color: '#2563EB' },
      { key: 'logicalImplementation', label: 'Logical Implementation', short: 'Logic', color: '#0EA5E9' },
      { key: 'codeQuality', label: 'Code Quality', short: 'Code Quality', color: '#4F46E5' },
      { key: 'efficiency', label: 'Efficiency', short: 'Efficiency', color: '#0F766E' },
      { key: 'problemSolving', label: 'Problem-Solving', short: 'Problem-Solving', color: '#7C3AED' },
    ],
  },
  {
    id: 'creative-analytical',
    name: 'Creative & Analytical Skills',
    shortName: 'Creative & Analytical',
    description:
      'For students who demonstrate creativity, critical thinking, logical reasoning, research, and design thinking.',
    subSkills: [
      'Creative Thinking',
      'Critical Thinking',
      'Logical Reasoning',
      'Research and Analysis',
      'Design Thinking',
      'Decision Making',
    ],
    accentColor: '#7C3AED',
    badgeClass: 'bg-violet-50 text-violet-800 ring-1 ring-violet-200',
    gradientClass: 'from-violet-600 to-indigo-600',
    dimensions: [
      { key: 'creativity', label: 'Creativity', short: 'Creativity', color: '#7C3AED' },
      { key: 'criticalThinking', label: 'Critical Thinking', short: 'Critical', color: '#2563EB' },
      { key: 'originality', label: 'Originality', short: 'Originality', color: '#A855F7' },
      { key: 'logicalReasoning', label: 'Logical Reasoning', short: 'Logic', color: '#0EA5E9' },
      { key: 'feasibility', label: 'Feasibility', short: 'Feasibility', color: '#0F766E' },
    ],
  },
  {
    id: 'business-leadership',
    name: 'Business & Leadership Skills',
    shortName: 'Business & Leadership',
    description:
      'For students who demonstrate business strategy, entrepreneurship, marketing, finance, leadership, and team communication.',
    subSkills: [
      'Entrepreneurship',
      'Business Strategy',
      'Marketing',
      'Financial Thinking',
      'Leadership',
      'Communication',
      'Team Management',
    ],
    accentColor: '#0F766E',
    badgeClass: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200',
    gradientClass: 'from-slate-800 to-emerald-700',
    dimensions: [
      { key: 'businessUnderstanding', label: 'Business Understanding', short: 'Business', color: '#0F766E' },
      { key: 'strategicThinking', label: 'Strategic Thinking', short: 'Strategy', color: '#2563EB' },
      { key: 'leadership', label: 'Leadership', short: 'Leadership', color: '#7C3AED' },
      { key: 'practicalFeasibility', label: 'Practical Feasibility', short: 'Feasibility', color: '#0284C7' },
      { key: 'communication', label: 'Communication', short: 'Communication', color: '#4F46E5' },
    ],
  },
];

export const LEGACY_DIMENSION_META: RubricDimensionMeta[] = [
  { key: 'creativity', label: 'Creativity', short: 'Creativity', color: '#7C3AED' },
  { key: 'criticalThinking', label: 'Critical Thinking', short: 'Critical', color: '#2563EB' },
  { key: 'problemSolving', label: 'Problem-Solving', short: 'Problem-Solving', color: '#0EA5E9' },
  { key: 'practicalFeasibility', label: 'Practical Feasibility', short: 'Feasibility', color: '#0F766E' },
  { key: 'communication', label: 'Communication', short: 'Communication', color: '#4F46E5' },
];

export const SKILL_DIMENSION_META = LEGACY_DIMENSION_META;

export const CHALLENGES: Challenge[] = [
  // ================= TECHNICAL SKILLS =================
  {
    id: 'tech-attendance-analyzer',
    skillCategory: 'technical',
    title: 'Student Attendance Risk Analyzer',
    category: 'Programming and Coding',
    subSkill: 'Programming and Coding',
    difficulty: 'Intermediate',
    estimatedTime: '20–25 mins',
    isCodingChallenge: true,
    entryFunctionName: 'flagAtRiskStudents',
    starterCode: `// Return sorted array of student names whose attendance percentage is strictly below 75%.
// Each record has { name: string, attended: number, total: number }.
// Guard against invalid/zero total sessions cleanly.
function flagAtRiskStudents(records) {
  // Write your JavaScript implementation here
  return records
    .filter((r) => r && r.total > 0 && (r.attended / r.total) * 100 < 75)
    .map((r) => r.name)
    .sort();
}`,
    testCases: [
      {
        id: 'tc-1',
        name: 'Identifies students strictly below 75% attendance',
        inputDescription: '[{name:"Riya",attended:14,total:20}, {name:"Kabir",attended:15,total:20}, {name:"Asha",attended:10,total:20}]',
        expectedDescription: '["Asha", "Riya"]',
        inputArgs: [
          [
            { name: 'Riya', attended: 14, total: 20 },
            { name: 'Kabir', attended: 15, total: 20 },
            { name: 'Asha', attended: 10, total: 20 },
          ],
        ],
        expectedOutput: ['Asha', 'Riya'],
      },
      {
        id: 'tc-2',
        name: 'Handles zero total classes safely without NaN errors',
        inputDescription: '[{name:"Dev",attended:0,total:0}, {name:"Meera",attended:3,total:5}]',
        expectedDescription: '["Meera"]',
        inputArgs: [
          [
            { name: 'Dev', attended: 0, total: 0 },
            { name: 'Meera', attended: 3, total: 5 },
          ],
        ],
        expectedOutput: ['Meera'],
      },
      {
        id: 'tc-3',
        name: 'Returns empty array when all students meet >= 75%',
        inputDescription: '[{name:"Nikhil",attended:18,total:20}, {name:"Sara",attended:15,total:20}]',
        expectedDescription: '[]',
        inputArgs: [
          [
            { name: 'Nikhil', attended: 18, total: 20 },
            { name: 'Sara', attended: 15, total: 20 },
          ],
        ],
        expectedOutput: [],
      },
    ],
    description:
      'Write and test a clean function that flags students at risk of missing attendance thresholds while handling edge cases safely.',
    scenario:
      'A college mentoring team receives raw attendance logs across multiple classes. Some classes have not started yet (total = 0), and mentors need an alphabetically sorted list of students whose attendance is strictly below 75%.',
    problemStatement:
      'Manually checking spreadsheets leads to missed early warnings and division-by-zero bugs when courses have 0 sessions logged.',
    task:
      'Implement `flagAtRiskStudents(records)` (or explain your algorithm & edge-case handling if writing in another language) and explain its time complexity.',
    expectedOutcome:
      'Correct, readable logic passing edge cases (boundary 75%, total = 0, empty input) with O(n log n) or better clarity.',
    evaluationCriteria: [
      'Technical correctness',
      'Logical implementation',
      'Code quality',
      'Efficiency',
      'Problem-solving',
    ],
    guidingPrompts: [
      'What happens if total is 0 or negative?',
      'Should a student at exactly 75.0% be flagged or safe?',
      'How can you keep the code readable and linear before sorting?',
    ],
  },
  {
    id: 'tech-accessible-web-portal',
    skillCategory: 'technical',
    title: 'Accessible Campus Event Portal Architecture',
    category: 'Web Development',
    subSkill: 'Web Development',
    difficulty: 'Intermediate',
    estimatedTime: '20 mins',
    isCodingChallenge: true,
    description:
      'Architect and write a clean, accessible, mobile-first web component and API loading strategy for campus event registrations.',
    scenario:
      'A university event portal fails on slow campus Wi-Fi, breaks keyboard navigation, and crashes when two students book the final seat simultaneously.',
    problemStatement:
      'Students using budget phones or screen readers cannot reliably RSVP for workshops, and stale cached seat counts cause overbooking.',
    task:
      'Design the frontend component structure (HTML/React/state handling), accessibility attributes, and API error/concurrency handling.',
    expectedOutcome:
      'Clear component/API solution covering semantic HTML, loading/error states, optimistic/server seat validation, and mobile responsiveness.',
    evaluationCriteria: [
      'Technical correctness',
      'Logical implementation',
      'Code quality',
      'Efficiency',
      'Problem-solving',
    ],
    guidingPrompts: [
      'How do you prevent double-booking when the last seat is clicked twice?',
      'Which ARIA roles, labels, and keyboard interactions are essential?',
      'How should the UI behave on a slow 3G connection?',
    ],
  },
  {
    id: 'tech-data-analysis-canteen',
    skillCategory: 'technical',
    title: 'Clean & Analyze Noisy Campus Canteen Data',
    category: 'Data Analysis',
    subSkill: 'Data Analysis',
    difficulty: 'Intermediate',
    estimatedTime: '20 mins',
    description:
      'Design a data cleaning and analytical pipeline to uncover why a college canteen runs out of meals at 1 PM while wasting stock at 4 PM.',
    scenario:
      'A canteen exports daily POS logs containing duplicate rows, missing timestamps, inconsistent item names ("Veg Roll" vs "veg_roll"), and negative refund entries.',
    problemStatement:
      'Because the raw logs are messy, the manager guesses daily prep quantities, leading to lunchtime stockouts and afternoon food waste.',
    task:
      'Outline the exact data cleaning steps, SQL/Python aggregation logic, and key metrics/visualizations you would compute to guide prep quantities.',
    expectedOutcome:
      'Structured cleaning rules, hourly demand aggregation approach, and actionable KPIs (stockout rate, waste ratio, day-of-week trends).',
    evaluationCriteria: [
      'Technical correctness',
      'Logical implementation',
      'Code quality',
      'Efficiency',
      'Problem-solving',
    ],
    guidingPrompts: [
      'How do you handle duplicate entries vs. valid repeat orders vs. refunds?',
      'How would you normalize inconsistent item names programmatically?',
      'Which time-bucket aggregations reveal lunch rush patterns?',
    ],
  },
  {
    id: 'tech-ai-hallucination-guard',
    skillCategory: 'technical',
    title: 'Design a Grounded AI Exam Syllabus Assistant',
    category: 'Artificial Intelligence',
    subSkill: 'Artificial Intelligence',
    difficulty: 'Advanced',
    estimatedTime: '20–25 mins',
    description:
      'Architect an AI study assistant that answers questions strictly from verified university syllabus PDFs without inventing exam dates or policies.',
    scenario:
      'Students tried using a generic chatbot for exam preparation, and it confidently hallucinated incorrect grading rules and outdated syllabus chapters.',
    problemStatement:
      'An educational AI tool loses trust immediately if it fabricates official academic rules or cites chapters that are not in the current syllabus.',
    task:
      'Design a Retrieval-Augmented Generation (RAG) or grounded prompting workflow, fallback behavior when confidence is low, and evaluation checks.',
    expectedOutcome:
      'Clear AI pipeline detailing document chunking, citation grounding, "I don’t know" abstention rules, and automated accuracy testing.',
    evaluationCriteria: [
      'Technical correctness',
      'Logical implementation',
      'Code quality',
      'Efficiency',
      'Problem-solving',
    ],
    guidingPrompts: [
      'How should the system respond when a question is outside the syllabus documents?',
      'How can citations or source chunks be verified before showing the answer?',
      'What metrics would you track to measure hallucination reduction?',
    ],
  },
  {
    id: 'tech-database-library-schema',
    skillCategory: 'technical',
    title: 'Zero-Double-Booking Library Seat Database',
    category: 'Database Management',
    subSkill: 'Database Management',
    difficulty: 'Intermediate',
    estimatedTime: '20 mins',
    isCodingChallenge: true,
    description:
      'Design a normalized relational database schema and conflict-checking SQL query for a 200-seat university reading room.',
    scenario:
      'Students book library study seats in 2-hour slots. Currently, a single flat spreadsheet allows overlapping bookings for the same seat and time.',
    problemStatement:
      'Without relational constraints, indexes, and transactional checks, concurrent reservations corrupt seat availability.',
    task:
      'Write the SQL table definitions (keys, constraints), an overlap-detection query, and explain indexing and transaction locking.',
    expectedOutcome:
      'Normalized schema (`seats`, `students`, `reservations`), valid time-overlap logic (`start < existing_end AND end > existing_start`), and indexing plan.',
    evaluationCriteria: [
      'Technical correctness',
      'Logical implementation',
      'Code quality',
      'Efficiency',
      'Problem-solving',
    ],
    guidingPrompts: [
      'What is the exact condition for two time intervals [S1, E1] and [S2, E2] to overlap?',
      'Which composite index speeds up seat availability lookups?',
      'How do transactions prevent race conditions between two students?',
    ],
  },
  {
    id: 'tech-engineering-water-monitor',
    skillCategory: 'technical',
    title: 'Low-Cost Campus Water Tank Telemetry System',
    category: 'Engineering and Technology',
    subSkill: 'Engineering and Technology',
    difficulty: 'Intermediate',
    estimatedTime: '20 mins',
    description:
      'Design a reliable, low-power hardware-and-software architecture to prevent rooftop water tank overflows across campus hostels.',
    scenario:
      'Hostel rooftop tanks frequently overflow for 30+ minutes because caretakers cannot see tank levels from the ground pump room, wasting thousands of liters.',
    problemStatement:
      'Commercial industrial SCADA sensors are too expensive, and Wi-Fi coverage on hostel roofs is patchy.',
    task:
      'Propose an end-to-end engineering architecture covering sensor choice, microcontroller/power strategy, connectivity, alert thresholds, and fail-safe pump cutoff.',
    expectedOutcome:
      'Practical engineering blueprint accounting for moisture/corrosion, power loss, sensor noise filtering, and safe manual override.',
    evaluationCriteria: [
      'Technical correctness',
      'Logical implementation',
      'Code quality',
      'Efficiency',
      'Problem-solving',
    ],
    guidingPrompts: [
      'Which sensor handles humidity and tank condensation best (ultrasonic waterproof vs float switch)?',
      'How do you avoid false alerts caused by water splashing during filling?',
      'What happens if the microcontroller loses Wi-Fi while the pump is running?',
    ],
  },

  // ================= CREATIVE & ANALYTICAL SKILLS =================
  {
    id: 'plastic-free-campus',
    skillCategory: 'creative-analytical',
    title: 'Build a Plastic-Free Campus',
    category: 'Creative Thinking',
    subSkill: 'Creative Thinking',
    difficulty: 'Beginner',
    estimatedTime: '15–20 mins',
    description:
      'Create an affordable, student-led, sustainable system to drastically cut single-use plastic across a college campus on a tight budget.',
    scenario:
      'A college campus produces a large amount of plastic waste every day from canteen packaging, water bottles, and stationery. The college has limited funding and cannot afford an expensive waste-management system.',
    problemStatement:
      'Daily single-use plastic waste is overflowing campus bins and harming the local environment, yet institutional budgets cannot cover commercial recycling machinery or pricey biodegradable replacements across every vendor.',
    task:
      'Design an affordable, practical, and sustainable solution to reduce plastic waste.',
    expectedOutcome:
      'A practical campus-wide intervention combining behavior change, vendor alignment, and low-cost reusable infrastructure that students and staff will actually adopt.',
    evaluationCriteria: [
      'Creativity',
      'Critical thinking',
      'Originality',
      'Logical reasoning',
      'Feasibility',
    ],
    guidingPrompts: [
      'Where does most single-use plastic originate on campus—canteen, water, or events?',
      'How can you make the plastic-free choice cheaper or more convenient than plastic?',
      'How will student volunteers or clubs sustain it after week one?',
    ],
  },
  {
    id: 'missing-customers',
    skillCategory: 'creative-analytical',
    title: 'Understand the Missing Customers',
    category: 'Research and Analysis',
    subSkill: 'Research and Analysis',
    difficulty: 'Advanced',
    estimatedTime: '20–25 mins',
    description:
      'Diagnose why 30% of active users churn every month from a digital service and design a structured retention strategy.',
    scenario:
      'A digital service has 100 customers. Every month, approximately 30% of customers stop using the service. The business does not understand why.',
    problemStatement:
      'Losing 30% of a 100-user base each month means the business loses nearly a third of its customers every 30 days. Without knowing whether the drop happens during onboarding, pricing, support, or product value, random fixes will waste time and money.',
    task:
      'Analyse possible reasons and propose a strategy to reduce customer loss.',
    expectedOutcome:
      'A logical diagnostic framework to uncover the root causes of churn, prioritized hypotheses, and targeted retention actions with measurable indicators.',
    evaluationCriteria: [
      'Creativity',
      'Critical thinking',
      'Originality',
      'Logical reasoning',
      'Feasibility',
    ],
    guidingPrompts: [
      'How would you segment the 30 churned customers (e.g., first-week vs. long-term users)?',
      'What low-effort methods can uncover *why* they left before building new features?',
      'How would you test if your retention fix actually reduced the 30% churn rate?',
    ],
  },
  {
    id: 'ca-design-thinking-kiosk',
    skillCategory: 'creative-analytical',
    title: 'Redesign the Confusing Clinic Check-In Experience',
    category: 'Design Thinking',
    subSkill: 'Design Thinking',
    difficulty: 'Intermediate',
    estimatedTime: '15–20 mins',
    description:
      'Apply human-centered design thinking to fix a crowded community health clinic check-in bottleneck without buying expensive kiosks.',
    scenario:
      'Elderly patients and first-time visitors struggle with a multi-language clinic registration desk, causing 25-minute queues, missed appointments, and anxious crowding.',
    problemStatement:
      'Patients cannot read small printed forms, staff repeat the same verbal instructions 100 times a day, and urgent cases get stuck behind routine renewals.',
    task:
      'Walk through empathy observations, problem reframing, low-cost visual/service prototypes, and how you would test your redesign with real patients.',
    expectedOutcome:
      'A user-centered service redesign using color/icon wayfinding, triage separation, and rapid low-cost testing.',
    evaluationCriteria: [
      'Creativity',
      'Critical thinking',
      'Originality',
      'Logical reasoning',
      'Feasibility',
    ],
    guidingPrompts: [
      'Which barriers affect elderly or non-English-reading visitors most?',
      'How can you prototype and test a better flow in 1 day using paper/signage?',
      'How do you separate fast 2-minute check-ins from new registrations?',
    ],
  },
  {
    id: 'ca-logical-lab-paradox',
    skillCategory: 'creative-analytical',
    title: 'Solve the Multi-Constraint Campus Lab Schedule',
    category: 'Logical Reasoning',
    subSkill: 'Logical Reasoning',
    difficulty: 'Intermediate',
    estimatedTime: '15–20 mins',
    description:
      'Use structured constraint reasoning and decision-making to schedule four student batches across limited lab equipment without conflicts.',
    scenario:
      'A college has only 2 robotics kits and 1 soldering bench. Four project teams need weekly access: Team A and Team B cannot share Tuesday; Team C needs the soldering bench only after completing assembly with a robotics kit; Team D has exams on Thursday.',
    problemStatement:
      'Ad-hoc booking leaves teams blocked waiting on prerequisites or double-booked on the sole soldering bench.',
    task:
      'Propose a conflict-free weekly schedule, explain your step-by-step logical deduction, and design a fair fallback policy if one robotics kit breaks.',
    expectedOutcome:
      'Step-by-step constraint deduction, clear schedule matrix, and resilient contingency decision rules.',
    evaluationCriteria: [
      'Creativity',
      'Critical thinking',
      'Originality',
      'Logical reasoning',
      'Feasibility',
    ],
    guidingPrompts: [
      'Which dependencies must happen in strict sequence (kit -> soldering)?',
      'How do you verify no resource exceeds capacity in any slot?',
      'What decision rule prioritizes teams fairly if a kit fails?',
    ],
  },
  {
    id: 'ca-decision-scholarship',
    skillCategory: 'creative-analytical',
    title: 'Design a Fair Student Innovation Micro-Grant Rubric',
    category: 'Decision Making',
    subSkill: 'Critical Thinking & Decision Making',
    difficulty: 'Advanced',
    estimatedTime: '20 mins',
    description:
      'Critically evaluate competing trade-offs to allocate limited innovation micro-grants fairly between polished prototypes and early-stage rural ideas.',
    scenario:
      'A university committee has ₹1,00,000 to award to student projects. Half the applicants come from well-funded urban labs with polished decks; the other half have raw but high-impact community ideas with zero prior funding.',
    problemStatement:
      'Purely scoring "polish" rewards privilege, while ignoring execution risk wastes scarce grant money.',
    task:
      'Critically analyze the bias risks, design a transparent decision-making rubric with clear criteria and stage-gated milestones, and justify your trade-offs.',
    expectedOutcome:
      'Balanced, bias-aware selection framework combining milestone funding, mentorship gates, and measurable impact.',
    evaluationCriteria: [
      'Creativity',
      'Critical thinking',
      'Originality',
      'Logical reasoning',
      'Feasibility',
    ],
    guidingPrompts: [
      'What hidden biases favor polished slides over real problem depth?',
      'How could milestone-based tranches reduce risk on early-stage ideas?',
      'How do you explain rejections constructively so students improve?',
    ],
  },

  // ================= BUSINESS & LEADERSHIP SKILLS =================
  {
    id: 'save-local-business',
    skillCategory: 'business-leadership',
    title: 'Save the Local Business',
    category: 'Business Strategy',
    subSkill: 'Business Strategy',
    difficulty: 'Intermediate',
    estimatedTime: '15–20 mins',
    description:
      'Design a practical, low-budget turnaround strategy to help an offline neighborhood store compete effectively against e-commerce convenience.',
    scenario:
      'A small local shop is losing customers because people increasingly prefer online shopping. The shop owner has a very limited marketing budget and cannot afford expensive digital ads or massive discounts.',
    problemStatement:
      'Foot traffic and repeat purchases at a neighborhood retail shop have declined steadily as nearby residents switch to online delivery apps. With almost zero capital for paid advertising, the owner needs an immediate, realistic way to win back trust, convenience, and loyalty.',
    task:
      'Develop a realistic strategy to attract customers, increase sales, and compete with online platforms.',
    expectedOutcome:
      'A clear, step-by-step low-cost action plan explaining how the shop will differentiate itself from online stores, retain neighborhood buyers, and remain financially feasible.',
    evaluationCriteria: [
      'Business understanding',
      'Strategic thinking',
      'Leadership',
      'Practical feasibility',
      'Communication',
    ],
    guidingPrompts: [
      'What advantages does a physical neighborhood shop have over a 2-day online delivery?',
      'How can the shop use free tools like WhatsApp or community trust without burning cash?',
      'Which customer segment is easiest to win back first?',
    ],
  },
  {
    id: 'biz-tiffin-microventure',
    skillCategory: 'business-leadership',
    title: 'Launch a Student Tiffin Micro-Venture',
    category: 'Entrepreneurship & Finance',
    subSkill: 'Entrepreneurship & Financial Thinking',
    difficulty: 'Intermediate',
    estimatedTime: '20 mins',
    description:
      'Build a financially viable unit-economics and launch plan for a healthy hostel meal subscription starting with only ₹5,000.',
    scenario:
      'Hostel students complain about unhealthy late-night snacks and expensive delivery fees, yet you only have ₹5,000 in starting capital and no commercial kitchen.',
    problemStatement:
      'Many student ventures fail because they underprice food, ignore packaging/delivery costs, or run out of cash in week two.',
    task:
      'Design the business model, break-even unit economics (cost per meal, price, margin), validation test for the first 15 customers, and cash-flow guardrails.',
    expectedOutcome:
      'Clear financial breakdown, pre-order cash-flow model, and realistic week-1 launch plan.',
    evaluationCriteria: [
      'Business understanding',
      'Strategic thinking',
      'Leadership',
      'Practical feasibility',
      'Communication',
    ],
    guidingPrompts: [
      'How can pre-paid weekly orders prevent food waste and working-capital shortages?',
      'What are your variable costs (ingredients, tiffin box, delivery) vs fixed costs?',
      'How many subscribers do you need to break even?',
    ],
  },
  {
    id: 'biz-zero-budget-marketing',
    skillCategory: 'business-leadership',
    title: 'Grow a Youth Skill Expo With Zero Ad Spend',
    category: 'Marketing & Communication',
    subSkill: 'Marketing & Communication',
    difficulty: 'Beginner',
    estimatedTime: '15–20 mins',
    description:
      'Craft an organic, community-driven marketing and communication campaign to attract 300 students and 10 local mentors with ₹0 paid ads.',
    scenario:
      'A student-led career & skill expo is 3 weeks away, only 25 people have registered, and the organizers have zero budget for posters or social media ads.',
    problemStatement:
      'Generic WhatsApp forwards are getting ignored, and mentors do not yet see why they should spend a Saturday morning attending.',
    task:
      'Develop a targeted messaging strategy for both students and mentors, organic distribution channels, and a 3-week execution timeline.',
    expectedOutcome:
      'Sharp value propositions tailored to each audience, partnership loops (clubs/faculty/alumni), and measurable weekly signup targets.',
    evaluationCriteria: [
      'Business understanding',
      'Strategic thinking',
      'Leadership',
      'Practical feasibility',
      'Communication',
    ],
    guidingPrompts: [
      'What specific benefit makes a busy founder or mentor say yes?',
      'How can you turn each registered student into 2 referrals organically?',
      'How should the message differ on LinkedIn vs campus WhatsApp groups?',
    ],
  },
  {
    id: 'biz-leadership-hackathon-crisis',
    skillCategory: 'business-leadership',
    title: 'Unblock a Divided Team 10 Hours Before Demo',
    category: 'Leadership & Team Management',
    subSkill: 'Leadership & Team Management',
    difficulty: 'Intermediate',
    estimatedTime: '15–20 mins',
    description:
      'Step in as team lead when conflict, scope creep, and burnout threaten to derail a 4-person project hours before judging.',
    scenario:
      'With 10 hours left before a national demo, your backend developer and UI designer are arguing over unfinished features, one teammate has gone silent from stress, and the core demo flow is still broken.',
    problemStatement:
      'If everyone keeps building separate features or arguing over blame, the team will have nothing working to present.',
    task:
      'Outline how you would de-escalate conflict, re-align scope, reassign roles, communicate with your teammate empathetically, and ship a working demo on time.',
    expectedOutcome:
      'Decisive, empathetic leadership plan showing conflict resolution, ruthless scope prioritization, clear ownership, and calm communication.',
    evaluationCriteria: [
      'Business understanding',
      'Strategic thinking',
      'Leadership',
      'Practical feasibility',
      'Communication',
    ],
    guidingPrompts: [
      'How do you address the silent teammate without shaming them?',
      'Which features do you cut immediately to protect the core demo?',
      'How do you run a 10-minute reset check-in to restore momentum?',
    ],
  },
];

export function getChallengeById(challengeId: string): Challenge | undefined {
  return CHALLENGES.find((c) => c.id === challengeId);
}

export function getCategoryMeta(categoryId: SkillCategoryId): SkillCategoryMeta {
  return SKILL_CATEGORIES.find((c) => c.id === categoryId) || SKILL_CATEGORIES[1];
}

export function getChallengeCategory(challengeId: string): SkillCategoryId {
  const found = getChallengeById(challengeId);
  if (found) return found.skillCategory;
  if (challengeId === 'save-local-business') return 'business-leadership';
  if (challengeId.startsWith('tech-')) return 'technical';
  if (challengeId.startsWith('biz-')) return 'business-leadership';
  return 'creative-analytical';
}

export const EDUCATION_LEVELS = [
  'High School',
  'Undergraduate',
  'Postgraduate',
  'Diploma / Vocational',
  'Self-Taught / Bootcamp',
];
