import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const GEMINI_MODEL = 'gemini-4-hydrogen';

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function getApiKey() {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
  return key.trim();
}

function getClient() {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

const CATEGORY_RUBRICS = {
  technical: {
    name: 'Technical Skills',
    dimensions: [
      { key: 'technicalCorrectness', label: 'Technical Correctness' },
      { key: 'logicalImplementation', label: 'Logical Implementation' },
      { key: 'codeQuality', label: 'Code Quality' },
      { key: 'efficiency', label: 'Efficiency' },
      { key: 'problemSolving', label: 'Problem-Solving' },
    ],
    nextChallengeFallback: 'tech-database-library-schema',
    rubricGuidance:
      'Evaluate technical accuracy, edge-case handling, algorithmic/architectural logic, code/design cleanliness, time/space/resource efficiency, and practical engineering problem-solving. Do NOT inflate scores for buzzwords.',
  },
  'creative-analytical': {
    name: 'Creative & Analytical Skills',
    dimensions: [
      { key: 'creativity', label: 'Creativity' },
      { key: 'criticalThinking', label: 'Critical Thinking' },
      { key: 'originality', label: 'Originality' },
      { key: 'logicalReasoning', label: 'Logical Reasoning' },
      { key: 'feasibility', label: 'Feasibility' },
    ],
    nextChallengeFallback: 'missing-customers',
    rubricGuidance:
      'Evaluate originality of framing, depth of critical questioning, logical step-by-step deduction, creative problem solving, and real-world feasibility under constraints.',
  },
  'business-leadership': {
    name: 'Business & Leadership Skills',
    dimensions: [
      { key: 'businessUnderstanding', label: 'Business Understanding' },
      { key: 'strategicThinking', label: 'Strategic Thinking' },
      { key: 'leadership', label: 'Leadership' },
      { key: 'practicalFeasibility', label: 'Practical Feasibility' },
      { key: 'communication', label: 'Communication' },
    ],
    nextChallengeFallback: 'biz-tiffin-microventure',
    rubricGuidance:
      'Evaluate unit economics/customer understanding, strategic prioritization, empathetic leadership and team ownership, financial/operational feasibility, and persuasive communication clarity.',
  },
};

function resolveCategoryId(challenge) {
  if (challenge?.skillCategory && CATEGORY_RUBRICS[challenge.skillCategory]) {
    return challenge.skillCategory;
  }
  const id = challenge?.id || '';
  if (id.startsWith('tech-')) return 'technical';
  if (id === 'save-local-business' || id.startsWith('biz-')) return 'business-leadership';
  return 'creative-analytical';
}

function buildEvaluationSchema(dimensions) {
  const scoreProps = {};
  const explanationProps = {};
  const dimKeys = dimensions.map((d) => d.key);

  for (const d of dimensions) {
    scoreProps[d.key] = { type: 'number', description: `Score 0-100 for ${d.label}` };
    explanationProps[d.key] = {
      type: 'string',
      description: `Why this score was assigned for ${d.label}`,
    };
  }

  return {
    type: 'object',
    properties: {
      overallAssessment: {
        type: 'string',
        description: 'Indicative overall assessment grounded strictly in the submission.',
      },
      overallScore: {
        type: 'number',
        description: 'Average of the five category dimensions from 0 to 100.',
      },
      scores: {
        type: 'object',
        properties: scoreProps,
        required: dimKeys,
      },
      scoreExplanations: {
        type: 'object',
        properties: explanationProps,
        required: dimKeys,
      },
      strengths: {
        type: 'array',
        items: { type: 'string' },
        description: 'Exactly three demonstrated strengths backed by submission evidence.',
      },
      improvements: {
        type: 'array',
        items: { type: 'string' },
        description: 'Exactly two concrete, constructive areas for improvement.',
      },
      evidence: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            quote: {
              type: 'string',
              description: 'Verbatim short excerpt or direct paraphrase from the submission.',
            },
            observation: {
              type: 'string',
              description: 'What this evidence demonstrates or lacks.',
            },
            dimension: {
              type: 'string',
              description: `One of: ${dimensions.map((d) => d.label).join(', ')}.`,
            },
          },
          required: ['quote', 'observation', 'dimension'],
        },
      },
      insufficientEvidenceNote: {
        type: 'string',
        description:
          'Explain clearly if the submission is too brief or lacks reasoning; empty string if sufficient.',
      },
      personalizedFeedback: {
        type: 'string',
        description: 'Encouraging, specific, constructive feedback for the student.',
      },
      suggestedNextChallengeId: {
        type: 'string',
        description: 'A relevant EduNexus challenge ID different from the current challenge.',
      },
      suggestedNextReason: {
        type: 'string',
        description: 'Why this next challenge fits the student.',
      },
      skillSummary: {
        type: 'string',
        description: 'Short 1-2 sentence professional skill identity summary supported by evidence.',
      },
    },
    required: [
      'overallAssessment',
      'overallScore',
      'scores',
      'scoreExplanations',
      'strengths',
      'improvements',
      'evidence',
      'insufficientEvidenceNote',
      'personalizedFeedback',
      'suggestedNextChallengeId',
      'suggestedNextReason',
      'skillSummary',
    ],
  };
}

function clampScore(n) {
  const num = Number(n);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function buildDemoEvaluation({ challenge, studentProfile, submissionText, codeExecution }) {
  const categoryId = resolveCategoryId(challenge);
  const rubric = CATEGORY_RUBRICS[categoryId];
  const text = (submissionText || '').trim();
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const sentences = text
    .split(/[.!?।\n;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);

  const lower = text.toLowerCase();
  const isVeryBrief = wordCount < 18 && !challenge.isCodingChallenge;

  const hasCodeSignals = /(function|const |let |return |select |create table|index|async|await|try|catch|if\s*\(|for\s*\(|o\(n|complexity|schema|aria|rag|embedding|sensor)/i.test(
    lower
  );
  const hasEdgeCases = /(edge|zero|null|undefined|empty|error|fallback|timeout|guard|lock|transaction|constraint|retry|offline)/i.test(
    lower
  );
  const hasBudgetOrStrategy = /(budget|cost|margin|price|revenue|profit|roi|customer|market|channel|team|delegate|scope|timeline|₹|\$)/i.test(
    lower
  );
  const hasMetricsOrAnalysis = /(survey|data|feedback|measure|track|churn|reason|hypothesis|segment|percent|%|test|pilot|experiment|logic|criteria)/i.test(
    lower
  );
  const hasStructure = /(\n|- |\* |\d+\.|function |select )/i.test(text) || sentences.length >= 3;

  let base = wordCount < 22 ? 42 : wordCount < 55 ? 60 : wordCount < 110 ? 70 : 75;
  if (challenge.isCodingChallenge && codeExecution?.mode === 'verified-execution') {
    const ratio = codeExecution.totalCount > 0 ? codeExecution.passedCount / codeExecution.totalCount : 0;
    base = Math.round(48 + ratio * 34);
  }

  const scores = {};
  const scoreExplanations = {};

  if (categoryId === 'technical') {
    const testBonus =
      codeExecution?.mode === 'verified-execution'
        ? Math.round((codeExecution.passedCount / Math.max(1, codeExecution.totalCount)) * 12)
        : 0;
    scores.technicalCorrectness = clampScore(base + (hasCodeSignals ? 8 : -6) + testBonus);
    scores.logicalImplementation = clampScore(base + (hasEdgeCases ? 10 : 0) + testBonus);
    scores.codeQuality = clampScore(base + (hasStructure ? 9 : -4));
    scores.efficiency = clampScore(base + (/(o\(|index|cache|complexity|batch|query|debounce)/i.test(lower) ? 11 : -2));
    scores.problemSolving = clampScore(base + (hasEdgeCases ? 8 : 2) + (hasCodeSignals ? 4 : 0));

    const modeNote =
      codeExecution?.mode === 'verified-execution'
        ? `Verified JS execution: ${codeExecution.passedCount}/${codeExecution.totalCount} test cases passed.`
        : 'AI-based code/architecture review (not live-executed).';

    scoreExplanations.technicalCorrectness = `[DEMO MODE] ${scores.technicalCorrectness}/100 — ${modeNote}`;
    scoreExplanations.logicalImplementation = `[DEMO MODE] ${scores.logicalImplementation}/100 — ${hasEdgeCases ? 'Includes explicit edge-case or failure-mode reasoning.' : 'Add clearer boundary and error-handling guards.'}`;
    scoreExplanations.codeQuality = `[DEMO MODE] ${scores.codeQuality}/100 — ${hasStructure ? 'Clean, readable structure and modular flow.' : 'Organize code or architectural steps more clearly.'}`;
    scoreExplanations.efficiency = `[DEMO MODE] ${scores.efficiency}/100 — Reflects algorithmic/resource efficiency cues in the submission.`;
    scoreExplanations.problemSolving = `[DEMO MODE] ${scores.problemSolving}/100 — Evaluates how directly the technical design resolves the stated bottleneck.`;
  } else if (categoryId === 'creative-analytical') {
    scores.creativity = clampScore(base + (hasStructure ? 7 : 2) + 4);
    scores.criticalThinking = clampScore(base + (hasMetricsOrAnalysis ? 12 : 1));
    scores.originality = clampScore(base + (wordCount >= 50 ? 9 : 1));
    scores.logicalReasoning = clampScore(base + (hasMetricsOrAnalysis ? 10 : 2) + (sentences.length >= 4 ? 4 : 0));
    scores.feasibility = clampScore(base + (hasBudgetOrStrategy || hasEdgeCases ? 10 : 0));

    scoreExplanations.creativity = `[DEMO MODE] ${scores.creativity}/100 — Assesses inventive framing beyond obvious defaults.`;
    scoreExplanations.criticalThinking = `[DEMO MODE] ${scores.criticalThinking}/100 — ${hasMetricsOrAnalysis ? 'Questions root causes and validation steps.' : 'Would be stronger with explicit assumption testing.'}`;
    scoreExplanations.originality = `[DEMO MODE] ${scores.originality}/100 — Reflects distinctive perspective applied to "${challenge.subSkill}".`;
    scoreExplanations.logicalReasoning = `[DEMO MODE] ${scores.logicalReasoning}/100 — Evaluates cause-and-effect coherence across steps.`;
    scoreExplanations.feasibility = `[DEMO MODE] ${scores.feasibility}/100 — Considers real-world resource and adoption constraints.`;
  } else {
    scores.businessUnderstanding = clampScore(base + (hasBudgetOrStrategy ? 12 : -3));
    scores.strategicThinking = clampScore(base + (hasStructure ? 8 : 2) + (hasMetricsOrAnalysis ? 5 : 0));
    scores.leadership = clampScore(base + (/(team|owner|delegate|align|trust|partner|community|empathy|mentor|role)/i.test(lower) ? 12 : 2));
    scores.practicalFeasibility = clampScore(base + (hasBudgetOrStrategy ? 11 : -4));
    scores.communication = clampScore(base + (hasStructure ? 10 : 0) + (wordCount >= 40 ? 4 : -4));

    scoreExplanations.businessUnderstanding = `[DEMO MODE] ${scores.businessUnderstanding}/100 — ${hasBudgetOrStrategy ? 'Shows awareness of customer value, unit costs, or margins.' : 'Include clearer customer economics and revenue/cost drivers.'}`;
    scoreExplanations.strategicThinking = `[DEMO MODE] ${scores.strategicThinking}/100 — Evaluates prioritization and competitive differentiation.`;
    scoreExplanations.leadership = `[DEMO MODE] ${scores.leadership}/100 — Reflects stakeholder alignment, ownership, and team execution.`;
    scoreExplanations.practicalFeasibility = `[DEMO MODE] ${scores.practicalFeasibility}/100 — Checks whether actions fit stated budget and timeline limits.`;
    scoreExplanations.communication = `[DEMO MODE] ${scores.communication}/100 — ${hasStructure ? 'Structured, persuasive, and easy for stakeholders to act on.' : 'Use numbered steps or clearer audience framing.'}`;
  }

  const dimVals = rubric.dimensions.map((d) => scores[d.key]);
  const overallScore = Math.round(dimVals.reduce((a, b) => a + b, 0) / dimVals.length);

  const snippet1 = sentences[0] || text.slice(0, 140) || 'No detailed reasoning provided.';
  const snippet2 = sentences[1] || sentences[0] || text.slice(0, 140);

  const strengths =
    categoryId === 'technical'
      ? [
          codeExecution?.mode === 'verified-execution'
            ? `Passed ${codeExecution.passedCount}/${codeExecution.totalCount} automated JavaScript test cases.`
            : 'Proposed concrete technical mechanisms tailored to the engineering problem.',
          hasEdgeCases
            ? 'Demonstrated awareness of edge cases, constraints, or failure modes.'
            : 'Focused directly on solving the technical core of the prompt.',
          hasStructure
            ? 'Presented logic in a clear, readable structure.'
            : 'Concise technical framing.',
        ]
      : categoryId === 'business-leadership'
      ? [
          hasBudgetOrStrategy
            ? 'Grounded recommendations in realistic budget and customer economics.'
            : 'Proposed practical actions tailored to stakeholders.',
          hasStructure
            ? 'Organized the strategy clearly for rapid execution.'
            : 'Communicated core intent directly.',
          'Addressed real-world trade-offs rather than generic theory.',
        ]
      : [
          hasMetricsOrAnalysis
            ? 'Used structured analysis and validation thinking rather than guesswork.'
            : 'Proposed creative interventions adapted to constraints.',
          hasStructure
            ? 'Laid out logical cause-and-effect steps clearly.'
            : 'Concise problem framing.',
          'Balanced originality with practical implementation awareness.',
        ];

  const improvements =
    categoryId === 'technical'
      ? [
          'Document time/space complexity or failure recovery behavior explicitly.',
          'Add boundary test cases (empty input, concurrency conflicts, or malformed data).',
        ]
      : categoryId === 'business-leadership'
      ? [
          'Quantify unit economics, break-even targets, or 30-day success metrics.',
          'Clarify execution ownership and contingency steps if adoption is slow.',
        ]
      : [
          'State key assumptions explicitly and how you would validate them with a small pilot.',
          'Identify potential unintended risks and low-cost mitigations.',
        ];

  const evidence = [
    {
      quote: snippet1.slice(0, 180),
      observation:
        categoryId === 'technical'
          ? 'Demonstrates initial technical approach to the problem.'
          : 'Directly addresses the challenge scenario with an actionable starting point.',
      dimension: rubric.dimensions[0].label,
    },
    ...(snippet2 && snippet2 !== snippet1
      ? [
          {
            quote: snippet2.slice(0, 180),
            observation: 'Provides supporting reasoning or constraint handling.',
            dimension: rubric.dimensions[1].label,
          },
        ]
      : []),
  ];

  const nextId =
    challenge.id === rubric.nextChallengeFallback
      ? categoryId === 'technical'
        ? 'tech-accessible-web-portal'
        : categoryId === 'business-leadership'
        ? 'biz-zero-budget-marketing'
        : 'ca-design-thinking-kiosk'
      : rubric.nextChallengeFallback;

  const reviewMode = challenge.isCodingChallenge
    ? codeExecution?.mode || 'ai-code-review'
    : undefined;

  return {
    skillCategory: categoryId,
    isDemoMode: true,
    modelUsed: 'DEMO MODE (Category Rubric Simulator — No Live Gemini API Key Configured)',
    codeReviewMode: reviewMode,
    codeExecutionSummary: codeExecution || undefined,
    overallAssessment: `[DEMO MODE — ${rubric.name}] ${
      isVeryBrief
        ? `Your submission for "${challenge.title}" is brief (${wordCount} words), providing limited evidence for higher rubric scores.`
        : `Evaluated "${challenge.title}" using the ${rubric.name} rubric (${rubric.dimensions.map((d) => d.label).join(', ')}).`
    }`,
    overallScore,
    scores,
    scoreExplanations,
    strengths,
    improvements,
    evidence,
    insufficientEvidenceNote: isVeryBrief
      ? 'Insufficient evidence: Add concrete reasoning, edge cases, or implementation specifics for a deeper assessment.'
      : '',
    personalizedFeedback: `Good effort, ${studentProfile?.name || 'Student'}! This assessment used the ${rubric.name} rubric. Deepening measurable validation and constraint trade-offs will lift your profile even higher.`,
    suggestedNextChallengeId: nextId,
    suggestedNextReason: `Builds further evidence inside ${rubric.name}.`,
    skillSummary: `Demonstrated ${rubric.name.toLowerCase()} capabilities on "${challenge.subSkill}" with an indicative score of ${overallScore}/100.`,
  };
}

function buildDemoTutorReply({ messages, language, studentProfile, activeChallenge }) {
  const lastUserMsg = [...(messages || [])].reverse().find((m) => m.role === 'user')?.content || '';
  const name = studentProfile?.name || 'there';
  const level = studentProfile?.educationLevel || 'student';
  const challengeNote = activeChallenge
    ? {
        en: `Regarding "${activeChallenge.title}" (${activeChallenge.subSkill}): break it into 3 parts — (1) root problem & constraints, (2) practical approach/architecture, and (3) how you verify or measure it. I won't write your final answer for you, so tell me your first idea!`,
        bn: `"${activeChallenge.title}" চ্যালেঞ্জটি সহজে বুঝতে ৩টি ভাগে ভাবো — (১) মূল সমস্যা ও সীমাবদ্ধতা কী, (২) বাস্তবসম্মত সমাধান/ধাপ কী, এবং (৩) কাজ করছে কিনা কীভাবে যাচাই করবে। আমি সরাসরি চূড়ান্ত উত্তর লিখে দেব না—তুমি তোমার প্রথম ধারণাটি বলো!`,
        hi: `"${activeChallenge.title}" चुनौती को समझने के लिए इसे 3 हिस्सों में बाँटें — (1) असली समस्या और सीमाएँ क्या हैं, (2) व्यावहारिक समाधान/आर्किटेक्चर क्या है, और (3) इसे सत्यापित या मापेंगे कैसे। मैं आपका अंतिम उत्तर नहीं लिखूँगा—आप अपना पहला विचार बताइए!`,
      }
    : null;

  const isAskingAboutAI = /(artificial intelligence|\bai\b|কৃত্রিম|বুদ্ধিমত্তা|एआई|कृत्रिम)/i.test(lastUserMsg);
  const isAskingChallenge = /(challenge|business|shop|plastic|campus|customer|code|sql|database|tech|leadership|ব্যবসা|দোকান|প্লাস্টিক|গ্রাহক|चुनौती|व्यापार|प्लास्टिक|ग्राहक)/i.test(
    lastUserMsg
  );

  if (language === 'bn') {
    if (isAskingChallenge && challengeNote) {
      return `[DEMO MODE — বাংলা] হ্যালো ${name}! ${challengeNote.bn} কোন অংশটি নিয়ে আমরা আগে আলোচনা করব?`;
    }
    if (isAskingAboutAI) {
      return `[DEMO MODE — বাংলা] হ্যালো ${name}! আপনার স্তর (${level}) অনুযায়ী সহজভাবে বলি:\n\n১. **কৃত্রিম বুদ্ধিমত্তা (AI) কী?** — এটি এমন কম্পিউটার সিস্টেম যা ডেটা ও উদাহরণ থেকে প্যাটার্ন শিখে মানুষের মতো সিদ্ধান্ত বা সাহায্য করতে পারে।\n২. **বাস্তব উদাহরণ:** ফোনের ভয়েস অ্যাসিস্ট্যান্ট, বাংলা থেকে ইংরেজি অনুবাদ, বা কোনো দোকানের কোন পণ্য বেশি বিক্রি হবে তা অনুমান করা।\n৩. **মনে রাখার সহজ কথা:** AI জাদু নয়—এটি ডেটা + নিয়ম/মডেল + ফলাফল যাচাইয়ের সমন্বয়।\n\nএখন বলো তো, তোমার চারপাশে কোন একটি কাজ AI দিয়ে সহজ করা যেতে পারে?`;
    }
    return `[DEMO MODE — বাংলা] হ্যালো ${name}! আপনি বলেছেন: "${lastUserMsg.slice(0, 120)}".\n\nচলুন ধাপে ধাপে বুঝি:\n১. **মূল ধারণা:** যেকোনো সমস্যা বা বিষয় বুঝতে হলে আগে "কেন এটি ঘটে" এবং "কাদের ওপর প্রভাব ফেলে" তা দেখা জরুরি।\n২. **বাস্তব প্রয়োগ:** ছোট একটি বাস্তব উদাহরণ দিয়ে ভাবুন—যেমন আপনার স্কুল, কলেজ বা স্থানীয় বাজার।\n\n${challengeNote ? challengeNote.bn : 'এই অংশটি কি পরিষ্কার হয়েছে? আপনি নিজের ভাষায় এক লাইনে কী বুঝলেন তা বলুন!'}`;
  }

  if (language === 'hi') {
    if (isAskingChallenge && challengeNote) {
      return `[DEMO MODE — हिन्दी] नमस्ते ${name}! ${challengeNote.hi} आप सबसे पहले किस हिस्से पर बात करना चाहेंगे?`;
    }
    if (isAskingAboutAI) {
      return `[DEMO MODE — हिन्दी] नमस्ते ${name}! आइए आपके स्तर (${level}) के अनुसार आसान भाषा में समझते हैं:\n\n1. **आर्टिफिशियल इंटेलिजेंस (AI) क्या है?** — यह ऐसी तकनीक है जिसमें कंप्यूटर उदाहरणों और डेटा से पैटर्न सीखकर मददगार निर्णय या उत्तर दे सकता है।\n2. **व्यावहारिक उदाहरण:** भाषा अनुवाद, वॉइस असिस्टेंट, या किसी छोटे स्टोर के लिए यह अनुमान लगाना कि ग्राहक कौन-सा सामान ज़्यादा खरीदेंगे।\n3. **मुख्य बात:** AI कोई जादू नहीं है—यह डेटा, पैटर्न पहचान और सही जांच का नतीजा है।\n\nअब आप बताइए, आपकी पढ़ाई या रोज़मर्रा के किसी काम में AI कैसे मदद कर सकता है?`;
    }
    return `[DEMO MODE — हिन्दी] नमस्ते ${name}! आपने पूछा: "${lastUserMsg.slice(0, 120)}".\n\nआइए इसे कदम-दर-कदम समझते हैं:\n1. **मुख्य विचार:** किसी भी अवधारणा को समझने का सबसे अच्छा तरीका है पहले उसका कारण और वास्तविक जीवन में उपयोग देखना।\n2. **व्यावहारिक उदाहरण:** इसे अपने कॉलेज, स्थानीय दुकान या किसी डिजिटल ऐप के उदाहरण से जोड़कर सोचें।\n\n${challengeNote ? challengeNote.hi : 'क्या यह बात स्पष्ट हुई? अपने शब्दों में बताइए कि आप इसे कैसे लागू करेंगे!'}`;
  }

  if (isAskingChallenge && challengeNote) {
    return `[DEMO MODE — English] Hi ${name}! ${challengeNote.en} Which part would you like to brainstorm first?`;
  }
  if (isAskingAboutAI) {
    return `[DEMO MODE — English] Hi ${name}! Let's break down Artificial Intelligence for your level (${level}):\n\n1. **Core Idea:** AI is software trained on examples and patterns so it can recognize text, speech, images, or trends and assist with decisions.\n2. **Practical Example:** Imagine a local shop tracking which snacks sell out on rainy days — AI finds patterns so the owner stocks smarter.\n3. **Key Takeaway:** AI amplifies human judgment, but *your* framing of the problem matters most.\n\nQuick check: can you think of one everyday problem around you that pattern-finding could help solve?`;
  }
  return `[DEMO MODE — English] Hi ${name}! Looking at your question ("${lastUserMsg.slice(0, 120)}"):\n\n1. **Break it down:** Start by identifying the core cause, the constraints (like budget or time), and who benefits.\n2. **Test with a real example:** Apply the idea to a familiar local setting before scaling it.\n\n${challengeNote ? challengeNote.en : 'Does that step-by-step angle make sense? Tell me your thoughts in your own words!'}`;
}

app.get('/api/health', (req, res) => {
  const aiConfigured = Boolean(getApiKey());
  res.json({
    ok: true,
    aiConfigured,
    model: GEMINI_MODEL,
    mode: aiConfigured ? 'live' : 'demo',
  });
});

app.post('/api/evaluate', async (req, res) => {
  try {
    const { challenge, studentProfile, submissionText, codeExecution, preferDemo } = req.body || {};

    if (!challenge || !submissionText || typeof submissionText !== 'string') {
      return res.status(400).json({ error: 'Challenge and submissionText are required.' });
    }

    const trimmed = submissionText.trim();
    if (trimmed.length < 10) {
      return res.status(400).json({ error: 'Please write at least a brief solution before submitting.' });
    }

    const categoryId = resolveCategoryId(challenge);
    const rubric = CATEGORY_RUBRICS[categoryId];
    const client = preferDemo ? null : getClient();

    if (!client) {
      const demoResult = buildDemoEvaluation({
        challenge,
        studentProfile,
        submissionText: trimmed,
        codeExecution,
      });
      return res.json(demoResult);
    }

    const dimListText = rubric.dimensions.map((d) => `${d.key} (${d.label})`).join(', ');
    const executionContext = challenge.isCodingChallenge
      ? codeExecution?.mode === 'verified-execution'
        ? `Automated In-Browser JS Test Execution Results: ${codeExecution.passedCount}/${codeExecution.totalCount} test cases passed.\nDetails: ${JSON.stringify(codeExecution.results)}`
        : 'Note: Live code execution was NOT run for this submission. Treat this strictly as an AI-based code/architecture review rather than verified runtime execution.'
      : '';

    const systemInstruction = `You are EduNexus AI Evaluator, a rigorous, fair, evidence-based educational skill assessor.
Skill Category: ${rubric.name}
Required Scoring Dimensions (0-100 each): ${dimListText}
Category Rubric Guidance: ${rubric.rubricGuidance}

Rules:
1. Evaluate the student's actual reasoning, logic, or code quality—NOT writing length or buzzwords.
2. Explain WHY each score was assigned in scoreExplanations for each exact dimension key.
3. Never invent abilities unsupported by the submission.
4. If evidence is thin, brief, or vague, clearly state so in insufficientEvidenceNote and keep scores modest.
5. Provide exactly 3 demonstrated strengths and 2 concrete areas for improvement.
6. Include verbatim quotes or direct evidence excerpts from the student's text in evidence[].
7. Remember: these are indicative AI assessments of submitted work, not objective measurements of intelligence.`;

    const prompt = `Skill Category: ${rubric.name}
Challenge ID: ${challenge.id}
Challenge Title: ${challenge.title}
Sub-Skill Focus: ${challenge.subSkill || challenge.category}
Difficulty: ${challenge.difficulty}
Scenario: ${challenge.scenario}
Task: ${challenge.task}
Evaluation Criteria: ${(challenge.evaluationCriteria || []).join(', ')}
${executionContext ? `\n${executionContext}` : ''}

Student Profile:
- Name: ${studentProfile?.name || 'Student'}
- Education Level: ${studentProfile?.educationLevel || 'Not specified'}
- Interests: ${(studentProfile?.interests || []).join(', ') || 'Not specified'}

Student's Original Submission:
"""
${trimmed}
"""

Evaluate this submission strictly using the ${rubric.name} rubric (${dimListText}) and return valid JSON matching the schema.`;

    const interaction = await client.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: systemInstruction,
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: buildEvaluationSchema(rubric.dimensions),
      },
    });

    const rawText = interaction.output_text || '';
    const parsed = JSON.parse(rawText);

    const scores = {};
    const scoreExplanations = {};
    let sum = 0;
    for (const d of rubric.dimensions) {
      const val = clampScore(parsed.scores?.[d.key]);
      scores[d.key] = val;
      scoreExplanations[d.key] = parsed.scoreExplanations?.[d.key] || '';
      sum += val;
    }

    const computedOverall = Math.round(sum / rubric.dimensions.length);

    return res.json({
      ...parsed,
      skillCategory: categoryId,
      scores,
      scoreExplanations,
      overallScore: computedOverall,
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3) : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 2) : [],
      evidence: Array.isArray(parsed.evidence) ? parsed.evidence : [],
      codeReviewMode: challenge.isCodingChallenge
        ? codeExecution?.mode || 'ai-code-review'
        : undefined,
      codeExecutionSummary: codeExecution || undefined,
      isDemoMode: false,
      modelUsed: GEMINI_MODEL,
    });
  } catch (err) {
    console.error('Evaluation error:', err);
    return res.status(502).json({
      error: err?.message || 'Live Gemini evaluation failed.',
      canFallbackToDemo: true,
    });
  }
});

app.post('/api/tutor', async (req, res) => {
  try {
    const { messages, language = 'en', studentProfile, activeChallenge, preferDemo } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Conversation messages are required.' });
    }

    const langLabel =
      language === 'bn'
        ? 'Bengali (বাংলা script)'
        : language === 'hi'
        ? 'Hindi (हिन्दी Devanagari script)'
        : 'English';

    const client = preferDemo ? null : getClient();

    if (!client) {
      const reply = buildDemoTutorReply({
        messages,
        language,
        studentProfile,
        activeChallenge,
      });
      return res.json({
        reply,
        language,
        isDemoMode: true,
        modelUsed: 'DEMO MODE',
      });
    }

    const challengeContext = activeChallenge
      ? `Active Challenge Context:
- Title: ${activeChallenge.title}
- Skill Category: ${activeChallenge.skillCategory} (${activeChallenge.subSkill || activeChallenge.category})
- Scenario: ${activeChallenge.scenario}
- Task: ${activeChallenge.task}
IMPORTANT INTEGRITY RULE: You may explain this challenge, clarify terms, suggest frameworks, and ask guiding questions, but NEVER write or generate the student's final challenge submission for them. Encourage independent thinking.`
      : 'No specific challenge selected right now.';

    const systemInstruction = `You are EduNexus AI Tutor ("Understand Anything. In Your Language.").
Target Response Language: ${langLabel}.
CRITICAL: Respond naturally in ${langLabel}. Retain full awareness of the prior conversation even if the student switched languages mid-conversation.

Student Context:
- Name: ${studentProfile?.name || 'Student'}
- Education Level: ${studentProfile?.educationLevel || 'General learner'}
- Interests: ${(studentProfile?.interests || []).join(', ') || 'General'}

${challengeContext}

Teaching Style:
- Explain difficult concepts in simple, clear language adapted to the student's education level.
- Give relatable practical examples.
- Explain step by step.
- Encourage curiosity and ask 1 short follow-up question to check understanding.
- Keep responses concise, warm, and easy to read (or listen to via text-to-speech).`;

    const historyText = messages
      .slice(-14)
      .map((m) => `${m.role === 'user' ? 'Student' : 'EduNexus Tutor'} [${m.language || 'en'}]: ${m.content}`)
      .join('\n\n');

    const interaction = await client.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: systemInstruction,
      input: `Conversation so far:\n${historyText}\n\nRespond to the student's latest message in ${langLabel}.`,
      store: false,
    });

    return res.json({
      reply: interaction.output_text || 'I could not generate a response. Please try again.',
      language,
      isDemoMode: false,
      modelUsed: GEMINI_MODEL,
    });
  } catch (err) {
    console.error('Tutor error:', err);
    return res.status(502).json({
      error: err?.message || 'Live Gemini tutor request failed.',
      canFallbackToDemo: true,
    });
  }
});

// Serve static production build when dist exists
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  const configured = Boolean(getApiKey());
  console.log(
    `EduNexus API server listening on http://localhost:${PORT} (${configured ? `Live Gemini (${GEMINI_MODEL})` : 'DEMO MODE — no GEMINI_API_KEY set'})`
  );
});
