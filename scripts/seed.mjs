import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Create Demo User
  const demoUser = await prisma.user.upsert({
    where: { email: "kishor@linguabridge.ai" },
    update: {},
    create: {
      id: "usr_demo_01",
      name: "Kishor S V",
      email: "kishor@linguabridge.ai",
      role: "USER",
      profile: {
        create: {
          nativeLanguage: "kn",
          targetLanguage: "en",
          jobTitle: "Senior Full Stack Engineer",
          company: "NextGen AI Labs",
          avatarInitials: "KS",
        },
      },
      preferences: {
        create: {
          voiceSpeed: 1.0,
          voicePitch: 1.0,
          autoPlayAudio: true,
          retainAudioOptIn: false,
          reduceAnimations: false,
        },
      },
      subscription: {
        create: {
          tier: "PRO",
          status: "ACTIVE",
          minutesLimit: 500,
          minutesUsed: 64,
        },
      },
    },
  });

  // 2. Create Admin User
  await prisma.user.upsert({
    where: { email: "admin@linguabridge.ai" },
    update: {},
    create: {
      id: "usr_admin_01",
      name: "Admin Operator",
      email: "admin@linguabridge.ai",
      role: "ADMIN",
      profile: {
        create: {
          nativeLanguage: "en",
          targetLanguage: "kn",
          jobTitle: "Platform Reliability Lead",
          avatarInitials: "AD",
        },
      },
      preferences: {
        create: {
          voiceSpeed: 1.0,
          autoPlayAudio: true,
        },
      },
      subscription: {
        create: {
          tier: "BUSINESS",
          minutesLimit: 5000,
          minutesUsed: 310,
        },
      },
    },
  });

  // 3. Languages
  const languages = [
    { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", script: "Kannada", flag: "🇮🇳", popular: true },
    { code: "en", name: "English", nativeName: "English (US / Global)", script: "Latin", flag: "🇬🇧", popular: true },
    { code: "hi", name: "Hindi", nativeName: "हिन्दी", script: "Devanagari", flag: "🇮🇳", popular: true },
    { code: "te", name: "Telugu", nativeName: "తెలుగు", script: "Telugu", flag: "🇮🇳", popular: true },
    { code: "ta", name: "Tamil", nativeName: "தமிழ்", script: "Tamil", flag: "🇮🇳", popular: true },
    { code: "ml", name: "Malayalam", nativeName: "മലയാളം", script: "Malayalam", flag: "🇮🇳", popular: false },
    { code: "mr", name: "Marathi", nativeName: "मराठी", script: "Devanagari", flag: "🇮🇳", popular: false },
    { code: "bn", name: "Bengali", nativeName: "বাংলা", script: "Bengali", flag: "🇮🇳", popular: false },
    { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", script: "Gujarati", flag: "🇮🇳", popular: false },
    { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", script: "Gurmukhi", flag: "🇮🇳", popular: false },
    { code: "ur", name: "Urdu", nativeName: "اردو", script: "Arabic", flag: "🇵🇰", popular: false },
    { code: "es", name: "Spanish", nativeName: "Español", script: "Latin", flag: "🇪🇸", popular: true },
    { code: "fr", name: "French", nativeName: "Français", script: "Latin", flag: "🇫🇷", popular: true },
    { code: "de", name: "German", nativeName: "Deutsch", script: "Latin", flag: "🇩🇪", popular: false },
    { code: "ja", name: "Japanese", nativeName: "日本語", script: "Kanji / Kana", flag: "🇯🇵", popular: true },
    { code: "ko", name: "Korean", nativeName: "한국어", script: "Hangul", flag: "🇰🇷", popular: false },
    { code: "ar", name: "Arabic", nativeName: "العربية", script: "Arabic", flag: "🇸🇦", popular: false },
  ];

  for (const lang of languages) {
    await prisma.language.upsert({
      where: { code: lang.code },
      update: {},
      create: {
        code: lang.code,
        name: lang.name,
        nativeName: lang.nativeName,
        script: lang.script,
        flag: lang.flag,
        popular: lang.popular,
      },
    });
  }

  // 4. Sample Translation Session
  const sampleSession = await prisma.translationSession.create({
    data: {
      userId: demoUser.id,
      sessionType: "ROOM",
      title: "Kannada ⇄ English Product Architectural Briefing",
      sourceLang: "kn",
      targetLang: "en",
      status: "ENDED",
      durationSec: 1240,
      wordsCount: 680,
      latencyAvgMs: 385,
      messages: {
        create: [
          {
            senderRole: "YOU",
            speakerName: "Kishor",
            sourceLang: "kn",
            targetLang: "en",
            originalText: "ನಮಸ್ಕಾರ, ಇವತ್ತಿನ ಪ್ರಾಜೆಕ್ಟ್ ಮೀಟಿಂಗ್‌ಗೆ ಎಲ್ಲರಿಗೂ ಸ್ವಾಗತ.",
            translatedText: "Hello, welcome everyone to today's project meeting.",
            latencyMs: 380,
            confidence: 0.99,
          },
          {
            senderRole: "PARTNER",
            speakerName: "Alex (Engineering Lead)",
            sourceLang: "en",
            targetLang: "kn",
            originalText: "Thanks Kishor. What is the latest update on the low-latency speech pipeline?",
            translatedText: "ಧನ್ಯವಾದಗಳು ಕಿಶೋರ್. ಕಡಿಮೆ ಲೇಟೆನ್ಸಿಯ ಸ್ಪೀಚ್ ಪೈಪ್‌ಲೈನ್‌ನ ಇತ್ತೀಚಿನ ಅಪ್‌ಡೇಟ್ ಏನು?",
            latencyMs: 390,
            confidence: 0.98,
          },
          {
            senderRole: "YOU",
            speakerName: "Kishor",
            sourceLang: "kn",
            targetLang: "en",
            originalText: "ನಾವು ಎಂಡ್‌-ಟು-ಎಂಡ್‌ ಲೇಟೆನ್ಸಿಯನ್ನು 400 ಮಿಲಿಸೆಕೆಂಡ್‌ಗಳ ಒಳಗೆ ತಂದಿದ್ದೇವೆ.",
            translatedText: "We have brought end-to-end latency below 400 milliseconds.",
            latencyMs: 385,
            confidence: 0.99,
          },
        ],
      },
    },
  });

  // 5. Sample Interview Session
  await prisma.interviewSession.create({
    data: {
      userId: demoUser.id,
      jobRole: "Software Engineer",
      experienceLevel: "Senior",
      companyType: "Global Tech Enterprise",
      difficulty: "Challenging",
      nativeLang: "kn",
      targetLang: "en",
      status: "COMPLETED",
      durationSec: 780,
      overallScore: 89.0,
      grammarScore: 87.0,
      vocabScore: 90.0,
      clarityScore: 94.0,
      paceScore: 88.0,
      confidenceScore: 92.0,
      summaryFeedback: "Outstanding technical depth articulated naturally in Kannada and translated to crisp international English.",
      messages: {
        create: [
          {
            speakerRole: "AI_INTERVIEWER",
            questionText: "Walk me through how you optimize database queries under heavy concurrent traffic.",
          },
          {
            speakerRole: "CANDIDATE",
            answerNative: "ನಾವು ಇಂಡೆಕ್ಸ್‌ಗಳನ್ನು ಆಪ್ಟಿಮೈಸ್ ಮಾಡುತ್ತೇವೆ ಮತ್ತು ರೆಡಿಸ್ ಕ್ಯಾಶಿಂಗ್ ಬಳಸುತ್ತೇವೆ.",
            answerTranslated: "We optimize composite indexes and implement proactive Redis caching layers.",
            feedbackNote: "Clear technical rationale with domain-appropriate terminology.",
          },
        ],
      },
    },
  });

  // 6. Provider Health status
  const providers = [
    { provider: "OPENAI", serviceType: "TRANSLATION", status: "HEALTHY", avgLatencyMs: 340 },
    { provider: "GOOGLE", serviceType: "STT", status: "HEALTHY", avgLatencyMs: 290 },
    { provider: "AZURE", serviceType: "TTS", status: "HEALTHY", avgLatencyMs: 260 },
  ];

  for (const p of providers) {
    await prisma.aPIUsage.create({
      data: {
        provider: p.provider,
        serviceType: p.serviceType,
        status: p.status,
        requestCount: 1420,
        errorCount: 3,
        avgLatencyMs: p.avgLatencyMs,
      },
    });
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

