import { EvaluationResult, StudentProfile, Submission } from '../types/edunexus';

export const DEMO_STUDENTS: StudentProfile[] = [
  {
    id: 'demo-student-aarav',
    name: 'Aarav Sen (DEMO DATA)',
    educationLevel: 'Undergraduate',
    institution: 'Heritage Institute of Technology (Sample)',
    interests: ['Business Strategy', 'Retail Operations', 'Marketing'],
    bio: 'Sample demo profile illustrating how Business & Leadership challenge evidence appears in CEO Talent Discovery.',
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-student-ananya',
    name: 'Ananya Das (DEMO DATA)',
    educationLevel: 'High School',
    institution: 'South Point Senior Secondary (Sample)',
    interests: ['Creative Thinking', 'Sustainability', 'Design Thinking'],
    bio: 'Sample demo profile showcasing Creative & Analytical problem-solving evidence.',
    createdAt: '2026-12-02T11:30:00.000Z',
    updatedAt: '2026-12-02T11:30:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-student-rohan',
    name: 'Rohan Verma (DEMO DATA)',
    educationLevel: 'Undergraduate',
    institution: 'National Institute of Technology (Sample)',
    interests: ['Programming and Coding', 'Database Management', 'Artificial Intelligence'],
    bio: 'Sample demo profile showcasing Technical Skills with verified JavaScript test execution.',
    createdAt: '2026-12-03T09:15:00.000Z',
    updatedAt: '2026-12-03T09:15:00.000Z',
    isDemo: true,
  },
];

export const DEMO_SUBMISSIONS: Submission[] = [
  {
    id: 'demo-sub-1',
    studentId: 'demo-student-aarav',
    challengeId: 'save-local-business',
    answerText:
      '1. Hyper-local 45-minute WhatsApp ordering: Set up a free WhatsApp Business catalog for regulars within 1 km and offer free same-hour bicycle/walking delivery on orders above ₹250—faster than online apps.\n2. Bundle & trust advantage: Create weekly "Fresh Essentials" family bundles and allow easy 24-hour exchange without app tickets.\n3. Zero-cost referral card: Print 100 simple paper stamp cards (under ₹300 total) giving a ₹50 credit after 5 visits or 1 neighbor referral.',
    status: 'evaluated',
    createdAt: '2026-12-01T10:15:00.000Z',
    updatedAt: '2026-12-01T10:20:00.000Z',
    submittedAt: '2026-12-01T10:20:00.000Z',
  },
  {
    id: 'demo-sub-2',
    studentId: 'demo-student-ananya',
    challengeId: 'plastic-free-campus',
    answerText:
      'Instead of buying expensive recycling machines, focus on eliminating plastic at the source:\n1. Steel Cup Deposit in Canteen: Charge ₹20 refundable deposit on reusable steel tumblers/plates so students return them after lunch.\n2. Water Refill Map + Bottle Pledge: Partner with student eco-club to mark existing filtered water points and run a 2-week hostel challenge tracking avoided bottles.\n3. Vendor Incentive: Give canteen vendors a ₹5/item packaging cost saving when customers bring own tiffins.',
    status: 'evaluated',
    createdAt: '2026-12-02T11:45:00.000Z',
    updatedAt: '2026-12-02T11:50:00.000Z',
    submittedAt: '2026-12-02T11:50:00.000Z',
  },
  {
    id: 'demo-sub-3',
    studentId: 'demo-student-rohan',
    challengeId: 'tech-attendance-analyzer',
    answerText:
      'function flagAtRiskStudents(records) {\n  if (!Array.isArray(records)) return [];\n  return records\n    .filter((r) => r && typeof r.total === "number" && r.total > 0 && (r.attended / r.total) * 100 < 75)\n    .map((r) => r.name)\n    .sort();\n}\n// Time complexity: O(n log n) due to sorting; filtering is O(n) and guards against total === 0.',
    status: 'evaluated',
    createdAt: '2026-12-03T09:20:00.000Z',
    updatedAt: '2026-12-03T09:25:00.000Z',
    submittedAt: '2026-12-03T09:25:00.000Z',
    codeExecution: {
      mode: 'verified-execution',
      passedCount: 3,
      totalCount: 3,
      results: [
        { name: 'Identifies students strictly below 75% attendance', passed: true, message: 'Returned ["Asha","Riya"]' },
        { name: 'Handles zero total classes safely without NaN errors', passed: true, message: 'Returned ["Meera"]' },
        { name: 'Returns empty array when all students meet >= 75%', passed: true, message: 'Returned []' },
      ],
    },
  },
];

export const DEMO_EVALUATIONS: EvaluationResult[] = [
  {
    id: 'demo-eval-1',
    submissionId: 'demo-sub-1',
    studentId: 'demo-student-aarav',
    challengeId: 'save-local-business',
    skillCategory: 'business-leadership',
    evaluatedAt: '2026-12-01T10:21:00.000Z',
    isDemoMode: true,
    modelUsed: 'DEMO DATA (Sample Pre-loaded Assessment)',
    overallAssessment:
      '[DEMO DATA] Demonstrates strong grasp of hyper-local speed and trust advantages over e-commerce while respecting a near-zero marketing budget.',
    overallScore: 84,
    scores: {
      businessUnderstanding: 86,
      strategicThinking: 84,
      leadership: 78,
      practicalFeasibility: 89,
      communication: 83,
    },
    scoreExplanations: {
      businessUnderstanding: '[DEMO] Correctly identifies delivery speed and easy exchanges as local retail advantages.',
      strategicThinking: '[DEMO] Connects acquisition, convenience, and repeat loyalty in one loop.',
      leadership: '[DEMO] Outlines clear operational ownership for shop staff.',
      practicalFeasibility: '[DEMO] Keeps total cash outlay under ₹300 and uses free WhatsApp tools.',
      communication: '[DEMO] Clearly numbered, concise, and easy to execute.',
    },
    strengths: [
      'Leveraged physical proximity (45-minute delivery) as a competitive moat against apps.',
      'Designed an ultra-low-cost referral and loyalty mechanism (under ₹300).',
      'Used existing free tools (WhatsApp Business) to remove friction.',
    ],
    improvements: [
      'Define which product categories yield enough margin to support free delivery above ₹250.',
      'Add a simple metric to track repeat weekly orders after 30 days.',
    ],
    evidence: [
      {
        quote: 'offer free same-hour bicycle/walking delivery on orders above ₹250—faster than online apps.',
        observation: 'Turns local proximity into a concrete speed advantage with clear minimum order threshold.',
        dimension: 'Practical Feasibility',
      },
      {
        quote: 'Print 100 simple paper stamp cards (under ₹300 total) giving a ₹50 credit after 5 visits',
        observation: 'Explicitly respects the limited budget constraint while encouraging repeat visits.',
        dimension: 'Business Understanding',
      },
    ],
    insufficientEvidenceNote: '',
    personalizedFeedback:
      'Excellent practical framing! Exploring unit margins on bundled items would make the financial case even stronger.',
    suggestedNextChallengeId: 'biz-tiffin-microventure',
    suggestedNextReason: 'Test unit-economics and financial planning in a student micro-venture.',
    skillSummary:
      'A pragmatic, budget-conscious strategist who translates local advantages into realistic business plans.',
  },
  {
    id: 'demo-eval-2',
    submissionId: 'demo-sub-2',
    studentId: 'demo-student-ananya',
    challengeId: 'plastic-free-campus',
    skillCategory: 'creative-analytical',
    evaluatedAt: '2026-12-02T11:51:00.000Z',
    isDemoMode: true,
    modelUsed: 'DEMO DATA (Sample Pre-loaded Assessment)',
    overallAssessment:
      '[DEMO DATA] Focuses smartly on source reduction and incentive alignment rather than costly equipment.',
    overallScore: 83,
    scores: {
      creativity: 85,
      criticalThinking: 82,
      originality: 81,
      logicalReasoning: 82,
      feasibility: 85,
    },
    scoreExplanations: {
      creativity: '[DEMO] Aligns vendor savings with student deposit incentives creatively.',
      criticalThinking: '[DEMO] Recognizes source reduction beats expensive recycling hardware.',
      originality: '[DEMO] Combines a hostel water pledge with vendor tiffin savings.',
      logicalReasoning: '[DEMO] Connects behavior incentives directly to waste sources.',
      feasibility: '[DEMO] Refundable deposits make the steel cup system self-funding.',
    },
    strengths: [
      'Prioritized source elimination over expensive end-of-pipe waste machinery.',
      'Created a self-sustaining refundable deposit model for reusable utensils.',
      'Included vendor economics so shopkeepers benefit from reduced packaging costs.',
    ],
    improvements: [
      'Specify how canteen staff will manage cup washing during peak lunch hours.',
      'Include baseline waste measurement before and after the 2-week pilot.',
    ],
    evidence: [
      {
        quote: 'Charge ₹20 refundable deposit on reusable steel tumblers/plates so students return them after lunch.',
        observation: 'Solves both funding and return-rate behavior using a self-liquidating deposit.',
        dimension: 'Feasibility',
      },
      {
        quote: 'Give canteen vendors a ₹5/item packaging cost saving when customers bring own tiffins.',
        observation: 'Demonstrates multi-stakeholder incentive thinking.',
        dimension: 'Creativity',
      },
    ],
    insufficientEvidenceNote: '',
    personalizedFeedback:
      'Great behavioral and economic insight! Mapping out daily dishwashing capacity will make campus leadership ready to approve this immediately.',
    suggestedNextChallengeId: 'missing-customers',
    suggestedNextReason: 'Apply analytical root-cause thinking to diagnose digital churn.',
    skillSummary:
      'A creative, analytical thinker who designs low-cost behavioral and incentive-aligned solutions.',
  },
  {
    id: 'demo-eval-3',
    submissionId: 'demo-sub-3',
    studentId: 'demo-student-rohan',
    challengeId: 'tech-attendance-analyzer',
    skillCategory: 'technical',
    evaluatedAt: '2026-12-03T09:26:00.000Z',
    isDemoMode: true,
    modelUsed: 'DEMO DATA (Sample Pre-loaded Assessment)',
    codeReviewMode: 'verified-execution',
    codeExecutionSummary: {
      mode: 'verified-execution',
      passedCount: 3,
      totalCount: 3,
      results: [
        { name: 'Identifies students strictly below 75% attendance', passed: true, message: 'Returned ["Asha","Riya"]' },
        { name: 'Handles zero total classes safely without NaN errors', passed: true, message: 'Returned ["Meera"]' },
        { name: 'Returns empty array when all students meet >= 75%', passed: true, message: 'Returned []' },
      ],
    },
    overallAssessment:
      '[DEMO DATA] Clean, defensive JavaScript implementation passing all 3 automated test cases with explicit complexity analysis.',
    overallScore: 89,
    scores: {
      technicalCorrectness: 92,
      logicalImplementation: 90,
      codeQuality: 88,
      efficiency: 87,
      problemSolving: 88,
    },
    scoreExplanations: {
      technicalCorrectness: '[DEMO] Passed 3/3 verified JavaScript test cases including zero-denominator boundary.',
      logicalImplementation: '[DEMO] Defensive Array.isArray and total > 0 guards prevent runtime errors.',
      codeQuality: '[DEMO] Concise, idiomatic functional pipeline.',
      efficiency: '[DEMO] Optimal O(n log n) time complexity with clear inline explanation.',
      problemSolving: '[DEMO] Handles edge cases cleanly without over-engineering.',
    },
    strengths: [
      'Passed 3/3 automated test cases including the zero-session edge case.',
      'Applied defensive input validation (Array.isArray and numeric total > 0).',
      'Communicated O(n log n) time complexity accurately.',
    ],
    improvements: [
      'Guard against negative attended values or attended > total malformed records.',
      'Consider localeCompare for case-insensitive alphabetical sorting.',
    ],
    evidence: [
      {
        quote: 'typeof r.total === "number" && r.total > 0 && (r.attended / r.total) * 100 < 75',
        observation: 'Explicitly prevents division-by-zero and respects strict < 75% boundary.',
        dimension: 'Technical Correctness',
      },
      {
        quote: '// Time complexity: O(n log n) due to sorting; filtering is O(n)',
        observation: 'Demonstrates awareness of algorithmic complexity.',
        dimension: 'Efficiency',
      },
    ],
    insufficientEvidenceNote: '',
    personalizedFeedback:
      'Strong defensive coding! Next, try tackling a database schema challenge to apply data-integrity thinking at the storage layer.',
    suggestedNextChallengeId: 'tech-database-library-schema',
    suggestedNextReason: 'Extend your engineering rigor to relational constraints and SQL concurrency.',
    skillSummary:
      'A disciplined technical builder who writes clean, edge-case-safe code backed by verified test execution.',
  },
];
