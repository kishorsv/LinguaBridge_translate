export type ToneRegister = "professional" | "casual" | "diplomatic";

export interface IdiomNuance {
  phrase: string;
  literalTranslation: string;
  culturalMeaning: string;
  targetEquivalent: string;
  socialContext: string;
  category: "Idiom" | "Proverb" | "Honorific" | "Colloquialism";
  languageCode: string;
}

export interface CulturalNuanceAnalysis {
  detectedTone: "Formal / Professional" | "Casual / Conversational" | "Diplomatic / Polite";
  formalityScore: number;
  politenessScore: number;
  culturalConfidence: number;
  activeRegister: ToneRegister;
  idiomsDetected: IdiomNuance[];
  culturalEtiquetteTips: string[];
  registerTranslations: {
    professional: string;
    casual: string;
    diplomatic: string;
  };
  explanation: string;
}

/**
 * Curated Cultural Nuance, Idioms, & Formality Database across supported languages.
 */
interface IdiomEntry {
  patterns: string[];
  phrase: string;
  literalTranslation: string;
  culturalMeaning: string;
  targetEquivalent: string;
  socialContext: string;
  category: "Idiom" | "Proverb" | "Honorific" | "Colloquialism";
  languageCode: string;
}

const IDIOM_DATABASE: IdiomEntry[] = [
  // --- KANNADA (kn) ---
  {
    patterns: ["ತುಪ್ಪ ಹಾಕಿದಂತೆ", "ತುಪ್ಪ ಹಾಕಿದ ಹಾಗೆ", "thuppa hakidante"],
    phrase: "ತುಪ್ಪ ಹಾಕಿದಂತೆ (Thuppa Haakidante)",
    literalTranslation: "Like pouring clarified butter (ghee)",
    culturalMeaning: "Acting as an organic catalyst that makes a process smooth, seamless, and frictionless.",
    targetEquivalent: "Runs like clockwork / seamless execution",
    socialContext: "Warm praise in Karnataka professional and collaborative contexts.",
    category: "Idiom",
    languageCode: "kn",
  },
  {
    patterns: ["ಕಣ್ಣು ಮುಚ್ಚಿ ನಂಬು", "ಕಣ್ಣುಮುಚ್ಚಿ", "kannu mucchi nambu"],
    phrase: "ಕಣ್ಣು ಮುಚ್ಚಿ ನಂಬು (Kannu Mucchi Nambu)",
    literalTranslation: "Trust with closed eyes",
    culturalMeaning: "Expressing total reliability, steadfast faith, or rock-solid dependability.",
    targetEquivalent: "Implicit trust / reliable without question",
    socialContext: "High-trust endorsement of a team member or architectural decision.",
    category: "Idiom",
    languageCode: "kn",
  },
  {
    patterns: ["ಕೈ ಕಟ್ಟು", "ಕೈ ಕಟ್ಟಿದೆ", "kai kattide", "kai kattu"],
    phrase: "ಕೈ ಕಟ್ಟು (Kai Kattu / Kattide)",
    literalTranslation: "My hands are tied",
    culturalMeaning: "Constrained by governance, technical debt, or external compliance policies.",
    targetEquivalent: "Hands are tied / operating under strict constraints",
    socialContext: "Diplomatic way to explain limitations without placing personal blame.",
    category: "Idiom",
    languageCode: "kn",
  },
  {
    patterns: ["ಮಾತು ಬೆಳ್ಳಿ", "ಮೌನ ಬಂಗಾರ", "maathu belli mouna bangara"],
    phrase: "ಮಾತು ಬೆಳ್ಳಿ, ಮೌನ ಬಂಗಾರ (Maathu Belli, Mouna Bangara)",
    literalTranslation: "Speech is silver, silence is gold",
    culturalMeaning: "Highlighting the value of active listening, restraint, and deliberate answers.",
    targetEquivalent: "Silence is golden / deliberate listening",
    socialContext: "Valued in high-stakes interviews and architectural deliberations.",
    category: "Proverb",
    languageCode: "kn",
  },
  {
    patterns: ["ಹನಿ ಹನಿ", "ಹಳ್ಳ", "hani hani seridare halla"],
    phrase: "ಹನಿ ಹನಿ ಸೇರಿದರೆ ಹಳ್ಳ (Hani Hani Seridare Halla)",
    literalTranslation: "Every single drop gathers to form a stream",
    culturalMeaning: "Compounding incremental effort; foundational philosophy behind Agile and continuous improvement.",
    targetEquivalent: "Many drops make an ocean / incremental compounding",
    socialContext: "Motivational metaphor for persistent engineering milestones.",
    category: "Proverb",
    languageCode: "kn",
  },
  {
    patterns: ["ಕಾಯಕವೇ ಕೈಲಾಸ", "kayakave kailasa"],
    phrase: "ಕಾಯಕವೇ ಕೈಲಾಸ (Kayakave Kailasa)",
    literalTranslation: "Dedicated labor itself is heaven",
    culturalMeaning: "Basavanna's foundational ethos that honest, dedicated craftsmanship is the highest virtue.",
    targetEquivalent: "Work is devotion / craftsmanship and integrity",
    socialContext: "Deeply respected cultural maxim of professional integrity in Karnataka.",
    category: "Proverb",
    languageCode: "kn",
  },
  {
    patterns: ["ಬೆಟ್ಟ ಅಗೆದು ಇಲಿ", "betta agedu ili"],
    phrase: "ಬೆಟ್ಟ ಅಗೆದು ಇಲಿ ಹಿಡಿದಂತೆ (Betta Agedu Ili Hididante)",
    literalTranslation: "Digging through an entire mountain to catch a single mouse",
    culturalMeaning: "Excessive effort yielding negligible return; classic warning against overengineering.",
    targetEquivalent: "Making a mountain out of a molehill / overengineering for little gain",
    socialContext: "Used in software architecture reviews when optimizing prematurely.",
    category: "Idiom",
    languageCode: "kn",
  },
  {
    patterns: ["ಊಟ ಬಲ್ಲವನಿಗೆ", "ಮಾತು ಬಲ್ಲವನಿಗೆ", "oota ballavanige rogavilla"],
    phrase: "ಮಾತು ಬಲ್ಲವನಿಗೆ ಜಗಳವಿಲ್ಲ (Maathu Ballavanige Jagalavilla)",
    literalTranslation: "He who knows how to speak has no quarrel",
    culturalMeaning: "Articulate diplomacy and tactful communication diffuse misunderstandings.",
    targetEquivalent: "Tactful speech prevents conflict / diplomatic communication",
    socialContext: "Core principle for leadership, client discussions, and conflict resolution.",
    category: "Proverb",
    languageCode: "kn",
  },
  {
    patterns: ["ನೀವು", "neevu", "ನಿಮ್ಮನ್ನು", "ನಿಮಗೆ"],
    phrase: "ನೀವು / ನಿಮ್ಮನ್ನು (Neevu / Nimmannu)",
    literalTranslation: "You (Respectful / Plural honorific)",
    culturalMeaning: "Signals high professional deference, respectful distance, and social etiquette.",
    targetEquivalent: "Formal professional address (as opposed to informal 'Neenu')",
    socialContext: "Standard professional address expected in job interviews and client meetings.",
    category: "Honorific",
    languageCode: "kn",
  },

  // --- ENGLISH (en) ---
  {
    patterns: ["hands are tied", "hands tied"],
    phrase: "Hands are tied",
    literalTranslation: "Physical hands are bound with rope",
    culturalMeaning: "Prevented by rules, policy, or higher authority from taking a specific action.",
    targetEquivalent: "ಕೈ ಕಟ್ಟಿದೆ (Kai Kattide) / ನಿಯಮಗಳ ಮಿತಿ",
    socialContext: "Polite corporate refusal acknowledging constraints without personal fault.",
    category: "Idiom",
    languageCode: "en",
  },
  {
    patterns: ["hit the nail on the head", "nail on the head"],
    phrase: "Hit the nail on the head",
    literalTranslation: "Strike the nail precisely upon its head",
    culturalMeaning: "Identifying the exact core truth, bug root cause, or optimal solution.",
    targetEquivalent: "ಸರಿಯಾದ ತಿರುಳು ಮುಟ್ಟು (Accurate diagnosis)",
    socialContext: "Praise for clear, incisive technical problem analysis.",
    category: "Idiom",
    languageCode: "en",
  },
  {
    patterns: ["touch base", "touching base"],
    phrase: "Touch base",
    literalTranslation: "Physical contact with a baseball base",
    culturalMeaning: "Briefly contacting someone to exchange status, align expectations, or reconnect.",
    targetEquivalent: "ಸಂಕ್ಷಿಪ್ತವಾಗಿ ಚರ್ಚಿಸು (Quick status sync)",
    socialContext: "Standard corporate terminology for short sync meetings.",
    category: "Colloquialism",
    languageCode: "en",
  },
  {
    patterns: ["bite the bullet"],
    phrase: "Bite the bullet",
    literalTranslation: "Biting down on a lead projectile during surgery",
    culturalMeaning: "Accepting an inevitable difficult task or technical debt refactoring with fortitude.",
    targetEquivalent: "ಧೈರ್ಯದಿಂದ ಕಷ್ಟದ ನಿರ್ಧಾರ ಕೈಗೊಳ್ಳು (Brave difficult decision)",
    socialContext: "Executive discussions around breaking changes or major system migrations.",
    category: "Idiom",
    languageCode: "en",
  },
  {
    patterns: ["circle back", "circling back"],
    phrase: "Circle back",
    literalTranslation: "Returning to a previous geographic point",
    culturalMeaning: "Revisiting an agenda item or discussion point after gathering more data.",
    targetEquivalent: "ಮತ್ತೆ ಚರ್ಚಿಸೋಣ (Revisit later with details)",
    socialContext: "Polite meeting technique to avoid tangents and keep sessions on track.",
    category: "Colloquialism",
    languageCode: "en",
  },
  {
    patterns: ["elephant in the room"],
    phrase: "Elephant in the room",
    literalTranslation: "A massive pachyderm occupying the room",
    culturalMeaning: "An obvious, major issue that everyone is aware of but reluctant to discuss openly.",
    targetEquivalent: "ಸ್ಪಷ್ಟವಾಗಿರುವ ಆದರೆ ಯಾರೂ ಮಾತನಾಡದ ಸಮಸ್ಯೆ",
    socialContext: "Risk assessment discussions, legacy system blockers, or budget gaps.",
    category: "Idiom",
    languageCode: "en",
  },
  {
    patterns: ["under the hood"],
    phrase: "Under the hood",
    literalTranslation: "Beneath an automobile engine cover",
    culturalMeaning: "The internal architecture, low-level mechanics, or underlying algorithms.",
    targetEquivalent: "ಆಂತರಿಕ ವಾಸ್ತುಶಿಲ್ಪ / ಹಿನ್ನೆಲೆಯ ತಂತ್ರಜ್ಞಾನ",
    socialContext: "Deep-dive technical questions during software engineering interviews.",
    category: "Colloquialism",
    languageCode: "en",
  },

  // --- HINDI (hi) ---
  {
    patterns: ["आप", "aap", "आपको", "आपसे"],
    phrase: "आप (Aap)",
    literalTranslation: "You (Honorific formal)",
    culturalMeaning: "Deference and formal respect, indispensable in professional and elder interactions.",
    targetEquivalent: "ನೀವು (Neevu) / Formal 'You'",
    socialContext: "Mandatory in Indian professional interviews and corporate diplomacy.",
    category: "Honorific",
    languageCode: "hi",
  },
  {
    patterns: ["दाल में कुछ काला", "daal mein kuch kala"],
    phrase: "दाल में कुछ काला है (Daal Mein Kuch Kaala Hai)",
    literalTranslation: "There is something black in the lentils",
    culturalMeaning: "Suspecting an irregularity, hidden flaw, edge case, or inconsistency.",
    targetEquivalent: "Something fishy / an anomaly in system metrics",
    socialContext: "Informal diagnostic discussion during debugging or audit.",
    category: "Idiom",
    languageCode: "hi",
  },
  {
    patterns: ["एक तीर से दो शिकार", "ek teer se do shikar"],
    phrase: "एक तीर से दो शिकार (Ek Teer Se Do Shikaar)",
    literalTranslation: "Two preys with a single arrow",
    culturalMeaning: "Achieving two objectives with a single unified action or architectural pattern.",
    targetEquivalent: "Kill two birds with one stone / high-efficiency optimization",
    socialContext: "Discussing system optimizations or dual-purpose microservices.",
    category: "Proverb",
    languageCode: "hi",
  },
  {
    patterns: ["गागर में सागर", "gagar mein sagar"],
    phrase: "गागर में सागर भरना (Gaagar Mein Saagar Bharna)",
    literalTranslation: "Pouring an entire ocean into an earthen pitcher",
    culturalMeaning: "Expressing vast and profound insight with remarkable brevity and clarity.",
    targetEquivalent: "Mastery of concise, high-impact communication",
    socialContext: "High praise for executive summaries and succinct interview responses.",
    category: "Idiom",
    languageCode: "hi",
  },

  // --- SPANISH (es) ---
  {
    patterns: ["usted", "ustedes"],
    phrase: "Usted / Ustedes",
    literalTranslation: "You (Formal singular/plural)",
    culturalMeaning: "Signals professional courtesy and mutual respect in Hispanic business etiquette.",
    targetEquivalent: "Formal professional address (Neevu / Aap)",
    socialContext: "Used in interviews, client meetings, and formal correspondence.",
    category: "Honorific",
    languageCode: "es",
  },
  {
    patterns: ["tomar el toro por las astas", "toro por las astas"],
    phrase: "Tomar el toro por las astas",
    literalTranslation: "Take the bull by the horns",
    culturalMeaning: "Confronting a daunting challenge directly with courage and ownership.",
    targetEquivalent: "Take the bull by the horns / decisive technical leadership",
    socialContext: "Demonstrating problem-solving initiative in behavioral interviews.",
    category: "Idiom",
    languageCode: "es",
  },

  // --- JAPANESE (ja) ---
  {
    patterns: ["よろしくお願いします", "よろしく", "yoroshiku"],
    phrase: "よろしくお願いします (Yoroshiku Onegaishimasu)",
    literalTranslation: "Please treat me favorably",
    culturalMeaning: "Uniquely Japanese social contract of mutual respect, trust, and shared commitment.",
    targetEquivalent: "I look forward to our fruitful collaboration",
    socialContext: "Essential beginning and end to any business meeting, interview, or project kickoff.",
    category: "Honorific",
    languageCode: "ja",
  },
  {
    patterns: ["猿も木から落ちる", "saru mo ki"],
    phrase: "猿も木から落ちる (Saru mo ki kara ochiru)",
    literalTranslation: "Even monkeys fall from trees",
    culturalMeaning: "Even the most experienced domain experts or senior staff make mistakes.",
    targetEquivalent: "Nobody is infallible / even experts stumble",
    socialContext: "Humility and blameless post-mortem culture.",
    category: "Proverb",
    languageCode: "ja",
  },
];

/**
 * Cultural Etiquette Guidelines by Language / Region
 */
const CULTURAL_ETIQUETTE: Record<string, string[]> = {
  kn: [
    "In Kannada professional interactions, addressing the counterpart with 'ನೀವು' (Neevu) rather than 'ನೀನು' (Neenu) is essential for professional decorum.",
    "Using traditional courtesy like 'ನಮಸ್ಕಾರ' (Namaskara) or 'ಧನ್ಯವಾದಗಳು' (Dhanyavadagalu) conveys genuine warmth and cultural respect.",
    "In technical interviews, acknowledging team collaboration alongside individual contributions resonates strongly with Karnataka's engineering culture.",
  ],
  en: [
    "In English workplace communication, framing constructive criticism with softening qualifiers ('It might be beneficial to...', 'Have we considered...') ensures a diplomatic tone.",
    "Active verbal acknowledgments ('Understood', 'That makes sense') build immediate rapport during remote interviews.",
    "Idioms like 'touch base' or 'circle back' are ubiquitous in tech; using them naturally signals fluency with international tech culture.",
  ],
  hi: [
    "Addressing interviewers or clients as 'आप' (Aap) demonstrates baseline professional respect; avoiding 'तुम' (Tum) is vital.",
    "Starting with 'नमस्ते' (Namaste) or 'नमस्कार' (Namaskar) sets a courteous, grounded tone.",
    "Proverbs like 'गागर में सागर' reflect well when answering behavioral questions succinctly.",
  ],
  ta: [
    "Employing 'நீங்கள்' (Neengal) rather than 'நீ' (Nee) preserves respectful workplace hierarchy.",
    "Closing interviews with 'நன்றி' (Nandri) emphasizes gracious professionalism.",
  ],
  te: [
    "Using 'మీರು' (Meeru) rather than 'నువ్వు' (Nuvvu) signals cultural courtesy in business environments.",
    "Greeting with 'నమస్కారం' (Namaskaram) is warmly received.",
  ],
  es: [
    "Default to 'Usted' in initial interviews until the interviewer invites casual 'tuteo' ('¿Nos tuteamos?').",
    "Expressive storytelling and proactive ownership ('Tomar la iniciativa') are highly valued.",
  ],
  ja: [
    "Hierarchy and polite Keigo grammar are central to business credibility in Japan.",
    "Closing with '本日は貴重なお時間をいただき、ありがとうございました' (Thank you for your valuable time today) is customary.",
  ],
};

/**
 * Formality keywords for tone detection.
 */
const FORMAL_MARKERS = [
  "pleasure", "honor", "respect", "appreciate", "collaborate", "objective",
  "furthermore", "consequently", "regarding", "sincerely", "deference",
  "ನೀವು", "ನಮಸ್ಕಾರ", "ಧನ್ಯವಾದಗಳು", "ದಯವಿಟ್ಟು", "ಗೌರವ",
  "आप", "सादर", "धन्यवाद", "कृपया", "नमस्ते",
  "usted", "agradezco", "cordial", "estimado",
  "よろしく", "拝受", "申し上げます",
];

const CASUAL_MARKERS = [
  "hey", "cool", "yeah", "gonna", "wanna", "kinda", "super", "yep", "awesome",
  "ನೀನು", "ಹೇಗಿದ್ದೀಯ", "ಮಜಾ", "ಯಾಕೋ", "ಅಯ್ಯೋ",
  "अरे", "यार", "चल", "बढ़िया", "जुगाड़",
  "hola", "qué tal", "guay", "che",
  "じゃあ", "うん", "すごい",
];

const DIPLOMATIC_MARKERS = [
  "might", "perhaps", "could consider", "from my perspective", "respectfully",
  "it would appear", "open to suggestions", "constructive", "alignment",
  "ಸಾಧ್ಯವಾದರೆ", "ನನ್ನ ಅನಿಸಿಕೆ", "ಸಲಹೆ", "ಪರ್ಯಾಯ",
  "हो सके तो", "मेरा विचार", "सुझाव",
  "sugeriría", "desde mi punto de vista", "con todo respeto",
];

/**
 * Analyze input text and its translation to extract Cultural & Tone Nuance Intelligence.
 */
export function analyzeCulturalNuance(params: {
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  targetRegister?: ToneRegister;
}): CulturalNuanceAnalysis {
  const { sourceText, translatedText, sourceLang, targetLang, targetRegister = "professional" } = params;
  const combined = `${sourceText.toLowerCase()} ${translatedText.toLowerCase()}`;

  // 1. Scan for matching idioms / cultural markers
  const idiomsDetected: IdiomNuance[] = [];
  const seenPhrases = new Set<string>();

  for (const entry of IDIOM_DATABASE) {
    if (seenPhrases.has(entry.phrase)) continue;

    // Check if source or target matches language, or universal pattern matches
    const isLangRelevant =
      entry.languageCode === sourceLang ||
      entry.languageCode === targetLang ||
      entry.languageCode === "en" ||
      entry.languageCode === "kn";

    if (!isLangRelevant) continue;

    for (const pat of entry.patterns) {
      if (combined.includes(pat.toLowerCase())) {
        idiomsDetected.push({
          phrase: entry.phrase,
          literalTranslation: entry.literalTranslation,
          culturalMeaning: entry.culturalMeaning,
          targetEquivalent: entry.targetEquivalent,
          socialContext: entry.socialContext,
          category: entry.category,
          languageCode: entry.languageCode,
        });
        seenPhrases.add(entry.phrase);
        break;
      }
    }
  }

  // 2. Score Formality & Politeness
  let formalHits = 0;
  let casualHits = 0;
  let diplomaticHits = 0;

  for (const word of FORMAL_MARKERS) {
    if (combined.includes(word.toLowerCase())) formalHits++;
  }
  for (const word of CASUAL_MARKERS) {
    if (combined.includes(word.toLowerCase())) casualHits++;
  }
  for (const word of DIPLOMATIC_MARKERS) {
    if (combined.includes(word.toLowerCase())) diplomaticHits++;
  }

  // Detect base tone
  let detectedTone: "Formal / Professional" | "Casual / Conversational" | "Diplomatic / Polite";
  let formalityScore = 75;
  let politenessScore = 80;

  if (casualHits > formalHits && casualHits > diplomaticHits) {
    detectedTone = "Casual / Conversational";
    formalityScore = Math.max(35, 60 - casualHits * 8);
    politenessScore = Math.max(50, 75 - casualHits * 5);
  } else if (diplomaticHits > 0 || formalHits > casualHits) {
    if (diplomaticHits >= formalHits) {
      detectedTone = "Diplomatic / Polite";
      formalityScore = Math.min(96, 80 + diplomaticHits * 6);
      politenessScore = Math.min(99, 88 + diplomaticHits * 5);
    } else {
      detectedTone = "Formal / Professional";
      formalityScore = Math.min(98, 82 + formalHits * 6);
      politenessScore = Math.min(98, 85 + formalHits * 5);
    }
  } else {
    detectedTone = "Formal / Professional";
    formalityScore = 80;
    politenessScore = 85;
  }

  // 3. Generate register variations
  const registerTranslations = generateRegisterVariations(translatedText, targetLang);

  // 4. Gather cultural etiquette tips
  const langTips = CULTURAL_ETIQUETTE[sourceLang] || CULTURAL_ETIQUETTE[targetLang] || CULTURAL_ETIQUETTE["en"];
  const culturalEtiquetteTips = langTips.slice(0, 2);

  // If specific idioms were detected, inject an actionable nuance tip
  if (idiomsDetected.length > 0) {
    const topIdiom = idiomsDetected[0];
    culturalEtiquetteTips.unshift(
      `Cultural Context: "${topIdiom.phrase}" conveys ${topIdiom.culturalMeaning.toLowerCase()} — translated as "${topIdiom.targetEquivalent}".`
    );
  }

  const explanation =
    idiomsDetected.length > 0
      ? `Detected ${idiomsDetected.length} cultural idiom(s) / honorific(s). Politeness score is ${politenessScore}%, tuned for ${detectedTone.toLowerCase()} settings.`
      : `Linguistic analysis indicates a ${detectedTone.toLowerCase()} register with ${politenessScore}% politeness index.`;

  return {
    detectedTone,
    formalityScore,
    politenessScore,
    culturalConfidence: Math.min(99, 88 + idiomsDetected.length * 4),
    activeRegister: targetRegister,
    idiomsDetected,
    culturalEtiquetteTips,
    registerTranslations,
    explanation,
  };
}

/**
 * Transforms a translated phrase into 3 distinct tone registers:
 * Professional, Casual, and Diplomatic.
 */
function generateRegisterVariations(
  text: string,
  targetLang: string
): { professional: string; casual: string; diplomatic: string } {
  const clean = text.trim().replace(/^["“]|["”]$/g, "");

  // If text is in English
  if (targetLang === "en") {
    // Check common patterns and elevate
    if (/hello|pleasure to meet|nice to meet/i.test(clean)) {
      return {
        professional: "It is an absolute pleasure to meet with you. I look forward to our discussion.",
        casual: "Hey there! Great meeting you, excited to chat.",
        diplomatic: "I sincerely appreciate the opportunity to connect with you today.",
      };
    }
    if (/thank you|thanks/i.test(clean)) {
      return {
        professional: "Thank you sincerely for your time and thoughtful consideration.",
        casual: "Thanks a bunch! Really appreciate it.",
        diplomatic: "I am genuinely grateful for your valuable time and perspective.",
      };
    }
    if (/my name is|i am/i.test(clean)) {
      return {
        professional: `Allow me to introduce myself: ${clean}. I am delighted to collaborate with you.`,
        casual: `Hey, ${clean}! Good to connect.`,
        diplomatic: `For your context, ${clean}, and I am grateful for this discussion.`,
      };
    }

    // General fallback transformations for English
    return {
      professional: toProfessionalEnglish(clean),
      casual: toCasualEnglish(clean),
      diplomatic: toDiplomaticEnglish(clean),
    };
  }

  // If text is in Kannada
  if (targetLang === "kn") {
    if (/ನಮಸ್ಕಾರ|ಭೇಟಿ/i.test(clean)) {
      return {
        professional: "ನಮಸ್ಕಾರ, ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಲು ನನಗೆ ಅತ್ಯಂತ ಗೌರವ ಮತ್ತು ಸಂತೋಷವಾಗಿದೆ.",
        casual: "ಹಾಯ್! ಭೇಟಿಯಾಗಿದ್ದಕ್ಕೆ ತುಂಬಾ ಖುಷಿಯಾಯ್ತು.",
        diplomatic: "ನಮಸ್ಕಾರ, ತಮ್ಮ ಅಮೂಲ್ಯ ಸಮಯಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು; ಚರ್ಚಿಸಲು ಉತ್ಸುಕನಾಗಿದ್ದೇನೆ.",
      };
    }
    return {
      professional: `${clean} (ಗೌರವಾನ್ವಿತ ವೃತ್ತಿಪರ ಶೈಲಿ)`,
      casual: `${clean} (ಸ್ನೇಹಪರ ಶೈಲಿ)`,
      diplomatic: `${clean} (ಸೌಹಾರ್ದಯುತ ರಾಜತಾಂತ್ರಿಕ ಶೈಲಿ)`,
    };
  }

  // Generic fallback across any other languages
  return {
    professional: clean,
    casual: clean,
    diplomatic: clean,
  };
}

function toProfessionalEnglish(str: string): string {
  let s = str;
  s = s.replace(/\b(wanna|want to)\b/gi, "intend to");
  s = s.replace(/\b(gonna|going to)\b/gi, "plan to");
  s = s.replace(/\b(yeah|yep)\b/gi, "indeed");
  s = s.replace(/\b(good|cool|nice)\b/gi, "effective and commendable");
  s = s.replace(/\b(a lot of)\b/gi, "a substantial volume of");
  s = s.replace(/\b(fix)\b/gi, "resolve and remediate");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function toCasualEnglish(str: string): string {
  let s = str;
  s = s.replace(/\b(it is an absolute pleasure to meet with you)\b/gi, "Great to meet you");
  s = s.replace(/\b(furthermore|moreover)\b/gi, "plus");
  s = s.replace(/\b(in order to)\b/gi, "to");
  s = s.replace(/\b(sincerely appreciate)\b/gi, "really love");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function toDiplomaticEnglish(str: string): string {
  let s = str;
  s = s.replace(/\b(we must|you must|have to)\b/gi, "it may be prudent to");
  s = s.replace(/\b(this is wrong|incorrect)\b/gi, "there might be an alternative interpretation");
  s = s.replace(/\b(i don't agree)\b/gi, "I see your perspective, and would suggest considering");
  if (!s.toLowerCase().startsWith("i would suggest") && !s.toLowerCase().startsWith("it might be")) {
    s = `From a strategic perspective, ${s.charAt(0).toLowerCase() + s.slice(1)}`;
  }
  return s;
}
