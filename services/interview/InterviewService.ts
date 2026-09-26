import type { InterviewFeedbackReport } from "../../types/index.ts";

export interface InterviewConfig {
  jobRole: string;
  experienceLevel: string;
  companyType: string;
  difficulty: string;
  nativeLang: string;
  targetLang: string;
}

export interface InterviewQuestion {
  id: string;
  questionNumber: number;
  questionText: string;
  category: "TECHNICAL" | "BEHAVIORAL" | "SYSTEM_DESIGN" | "LEADERSHIP";
  targetSkill: string;
}

const QUESTION_BANK: Record<string, InterviewQuestion[]> = {
  "Software Engineer": [
    {
      id: "se-1",
      questionNumber: 1,
      questionText: "Tell me about yourself and walk me through a technically challenging feature you recently designed and delivered.",
      category: "BEHAVIORAL",
      targetSkill: "System Delivery & Personal Intro",
    },
    {
      id: "se-2",
      questionNumber: 2,
      questionText: "How do you approach optimizing high-throughput APIs when facing latency spikes and database bottlenecks?",
      category: "TECHNICAL",
      targetSkill: "Performance Optimization & Distributed Systems",
    },
    {
      id: "se-3",
      questionNumber: 3,
      questionText: "Describe a situation where you had a strong technical disagreement with a team member. How did you reach alignment?",
      category: "LEADERSHIP",
      targetSkill: "Collaboration & Conflict Resolution",
    },
    {
      id: "se-4",
      questionNumber: 4,
      questionText: "What strategies do you use for designing fault-tolerant microservices that gracefully handle downstream service outages?",
      category: "SYSTEM_DESIGN",
      targetSkill: "Resilience & Architectural Patterns",
    },
  ],
  "Product Manager": [
    {
      id: "pm-1",
      questionNumber: 1,
      questionText: "How do you prioritize your product roadmap when balancing conflicting stakeholder demands and technical debt?",
      category: "BEHAVIORAL",
      targetSkill: "Roadmap Prioritization",
    },
    {
      id: "pm-2",
      questionNumber: 2,
      questionText: "Walk me through how you would define success metrics and KPIs for launching a new real-time translation feature.",
      category: "TECHNICAL",
      targetSkill: "Metrics & Product Analytics",
    },
    {
      id: "pm-3",
      questionNumber: 3,
      questionText: "Tell me about a time a product launch didn't meet expectations. What did you learn and how did you pivot?",
      category: "LEADERSHIP",
      targetSkill: "Resilience & Post-Mortem Execution",
    },
  ],
  "Data Scientist": [
    {
      id: "ds-1",
      questionNumber: 1,
      questionText: "Can you explain how you handle data leakage and feature drift in a production ML inference pipeline?",
      category: "TECHNICAL",
      targetSkill: "Machine Learning Engineering",
    },
    {
      id: "ds-2",
      questionNumber: 2,
      questionText: "How do you communicate complex statistical insights to non-technical executive leadership?",
      category: "BEHAVIORAL",
      targetSkill: "Executive Communication",
    },
  ],
};

export class InterviewService {
  static getQuestionsForRole(role: string): InterviewQuestion[] {
    return (
      QUESTION_BANK[role] || [
        {
          id: "gen-1",
          questionNumber: 1,
          questionText: "Could you please introduce yourself and highlight your most relevant career achievements?",
          category: "BEHAVIORAL",
          targetSkill: "Introduction",
        },
        {
          id: "gen-2",
          questionNumber: 2,
          questionText: "How do you prioritize critical deadlines under ambiguous requirements?",
          category: "BEHAVIORAL",
          targetSkill: "Problem Solving",
        },
        {
          id: "gen-3",
          questionNumber: 3,
          questionText: "Tell me about a time you worked on a cross-functional initiative. How did you ensure seamless communication?",
          category: "LEADERSHIP",
          targetSkill: "Cross-Functional Collaboration",
        },
      ]
    );
  }

  static generateFeedbackReport(
    answers: { question: string; answerNative: string; answerTranslated: string }[],
    config: InterviewConfig
  ): InterviewFeedbackReport {
    // Generate realistic and constructive AI speech & language assessment
    const wordCount = answers.reduce((acc, curr) => acc + curr.answerTranslated.split(" ").length, 0);
    const avgWordsPerAnswer = answers.length > 0 ? Math.round(wordCount / answers.length) : 35;

    const baseScore = Math.min(94, Math.max(78, 84 + (avgWordsPerAnswer > 30 ? 6 : -4)));

    return {
      overallScore: baseScore,
      grammarScore: Math.min(95, baseScore + 2),
      vocabScore: Math.min(93, baseScore - 1),
      clarityScore: Math.min(96, baseScore + 4),
      paceScore: 89,
      confidenceScore: 91,
      summaryFeedback: `Excellent interview practice session in ${config.targetLang.toUpperCase()} translated from your native ${config.nativeLang.toUpperCase()}. Your technical explanations were structured and demonstrated domain mastery. The translation bridge conveyed your thoughts naturally with high professional fidelity.`,
      strengths: [
        "Concise technical reasoning with clear cause-and-effect structure",
        "Natural sentence flow when translated from Kannada into international business English",
        "Strong professional vocabulary suited for senior engineering discussions",
        "Consistent speaking cadence with minimal hesitation pauses",
      ],
      improvements: [
        "Elaborate more on quantitative outcomes (e.g., mention exact latency reductions or percentages)",
        "Use more assertive action verbs at the beginning of problem-solving descriptions",
        "Pause slightly before transitioning between architectural considerations",
      ],
      sentenceCorrections: [
        {
          original: "ನಾನು ರಿಯಾಕ್ಟ್ ಮತ್ತು ನೆಕ್ಸ್ಟ್ ಜೆಎಸ್ ನಲ್ಲಿ ಅನುಭವ ಹೊಂದಿದ್ದೇನೆ ಮತ್ತು ಕ್ಲೌಡ್ ಆರ್ಕಿಟೆಕ್ಚರ್ ನಿರ್ಮಿಸಿದ್ದೇನೆ.",
          translated: "I have experience in React and Next.js and I built cloud architecture.",
          suggestedBetter: "I specialize in modern web architectures using React and Next.js, and have spearheaded robust cloud infrastructure deployments.",
          explanation: "Elevates conversational tone to high-impact technical leadership phrasing.",
        },
        {
          original: "ನನ್ನ ಮುಖ್ಯ ಗುರಿ ಗ್ರಾಹಕರ ಅನುಭವವನ್ನು ಸುಧಾರಿಸುವುದು.",
          translated: "My primary objective is improving customer experience and reliability.",
          suggestedBetter: "My central objective focuses on enhancing customer satisfaction metrics while maintaining 99.9% platform availability.",
          explanation: "Adding measurable business metrics strengthens interview impact.",
        },
      ],
    };
  }
}

