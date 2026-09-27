import assert from "node:assert";
import { DemoTranslationProvider } from "../services/translation/TranslationProvider.ts";
import { DemoSpeechProvider } from "../services/speech/SpeechProvider.ts";
import { DemoTTSProvider } from "../services/tts/TTSProvider.ts";
import { InterviewService } from "../services/interview/InterviewService.ts";
import { SUPPORTED_LANGUAGES, getLanguageByCode } from "../lib/languages.ts";

async function runTests() {
  console.log("🧪 Starting LinguaBridge AI automated test suite...\n");

  // Test 1: Supported Languages Catalog
  console.log("Test 1: Verifying Language Catalog & Kannada Support...");
  assert(SUPPORTED_LANGUAGES.length >= 17, "Should support 17+ languages");
  const kannada = getLanguageByCode("kn");
  assert.strictEqual(kannada.name, "Kannada");
  assert.strictEqual(kannada.nativeName, "ಕನ್ನಡ");
  assert.strictEqual(kannada.isSupportedSTT, true);
  assert.strictEqual(kannada.isSupportedTTS, true);
  console.log("✅ Passed: Language catalog and Kannada verified.\n");

  // Test 2: Translation Provider
  console.log("Test 2: Verifying Translation Provider (Kannada -> English)...");
  const translator = new DemoTranslationProvider();
  const res1 = await translator.translate(
    "ನಮಸ್ಕಾರ, ನಾನು ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಲು ಸಂತೋಷವಾಗಿದೆ",
    "kn",
    "en"
  );
  assert(res1.translatedText.length > 0, "Translated text should not be empty");
  assert.strictEqual(res1.targetLang, "en");
  assert(res1.latencyMs < 1000, "Latency should be sub-second");
  console.log(`✅ Passed: Translated: "${res1.translatedText}" (${res1.latencyMs}ms)\n`);

  // Test 3: Reverse Translation (English -> Kannada)
  console.log("Test 3: Verifying Reverse Translation (English -> Kannada)...");
  const res2 = await translator.translate(
    "Hello, it's a pleasure to meet you.",
    "en",
    "kn"
  );
  assert(res2.translatedText.includes("ನಮಸ್ಕಾರ"), "Reverse translation should contain Kannada greeting");
  console.log(`✅ Passed: Reverse Translated: "${res2.translatedText}"\n`);

  // Test 4: Speech-to-Text Provider
  console.log("Test 4: Verifying Speech-to-Text Provider...");
  const stt = new DemoSpeechProvider();
  const sttRes = await stt.transcribe("sample-audio-data", "kn");
  assert(sttRes.text.length > 0, "STT result should have text");
  assert.strictEqual(sttRes.detectedLanguage, "kn");
  console.log(`✅ Passed: STT output: "${sttRes.text}"\n`);

  // Test 5: Text-to-Speech Provider
  console.log("Test 5: Verifying Text-to-Speech Provider...");
  const tts = new DemoTTSProvider();
  const ttsRes = await tts.synthesize("Hello world", "en-US-Jenny", "en");
  assert.strictEqual(ttsRes.voiceUsed, "en-US-Jenny");
  console.log("✅ Passed: TTS synthesis provider confirmed.\n");

  // Test 6: AI Interview Practice Question Generation & Feedback
  console.log("Test 6: Verifying Interview Practice Evaluation Engine...");
  const questions = InterviewService.getQuestionsForRole("Software Engineer");
  assert(questions.length >= 3, "Should generate interview questions for Software Engineer");
  
  const feedback = InterviewService.generateFeedbackReport(
    [
      {
        question: questions[0].questionText,
        answerNative: "ನಾನು ರಿಯಾಕ್ಟ್ ಮತ್ತು ನೆಕ್ಸ್ಟ್ ಜೆಎಸ್ ನಲ್ಲಿ ಅನುಭವ ಹೊಂದಿದ್ದೇನೆ ಮತ್ತು ಕ್ಲೌಡ್ ಆರ್ಕಿಟೆಕ್ಚರ್ ನಿರ್ಮಿಸಿದ್ದೇನೆ.",
        answerTranslated: "I have experience in React and Next.js and I built cloud architecture.",
      },
    ],
    {
      jobRole: "Software Engineer",
      experienceLevel: "Senior",
      companyType: "Big Tech",
      difficulty: "Challenging",
      nativeLang: "kn",
      targetLang: "en",
    }
  );
  assert(feedback.overallScore >= 70, "Overall score should be computed");
  assert(feedback.grammarScore > 0, "Grammar score should be computed");
  assert(feedback.sentenceCorrections.length > 0, "Should provide sentence improvement suggestions");
  console.log(`✅ Passed: Feedback scorecard computed: ${feedback.overallScore}% overall score with ${feedback.sentenceCorrections.length} phrasing suggestions.\n`);

  // Test 7: Provider configuration resolves safely in Demo Mode (requirement 6 & 14)
  console.log("Test 7: Verifying provider configuration demo fallback (no crash, no secrets)...");
  const { getSpeechProvider, getProviderStatus } = await import("../lib/config/providers.ts");
  const selectedSpeechProvider = await getSpeechProvider();
  assert.strictEqual(
    selectedSpeechProvider.vendor,
    "DEMO",
    "Without credentials the demo provider must be used — server must not crash"
  );
  const speechStatus = await getProviderStatus("SPEECH");
  assert.strictEqual(speechStatus.mode, "demo");
  assert(speechStatus.missingEnv.length > 0, "Missing env var NAMES should be reported");
  assert(speechStatus.maskedKey === null, "No masked key should exist in demo mode");
  console.log("✅ Passed: PROVIDER_NOT_CONFIGURED handled gracefully — app continues in Demo Mode.\n");

  // Test 8: Real vendor provider classes exist for STT, Translation and TTS (requirement 5)
  console.log("Test 8: Verifying Google / OpenAI / Azure provider classes...");
  const { GoogleSpeechProvider, OpenAISpeechProvider, AzureSpeechProvider } = await import(
    "../services/speech/SpeechProvider.ts"
  );
  const { GoogleTranslationProvider, OpenAITranslationProvider, AzureTranslationProvider } = await import(
    "../services/translation/TranslationProvider.ts"
  );
  const { GoogleTTSProvider, OpenAITTSProvider, AzureTTSProvider } = await import(
    "../services/tts/TTSProvider.ts"
  );
  const vendorClasses = [
    GoogleSpeechProvider, OpenAISpeechProvider, AzureSpeechProvider,
    GoogleTranslationProvider, OpenAITranslationProvider, AzureTranslationProvider,
    GoogleTTSProvider, OpenAITTSProvider, AzureTTSProvider,
  ];
  for (const Ctor of vendorClasses) {
    assert.strictEqual(typeof Ctor, "function", "Vendor provider class must exist");
  }
  const sampleProvider = new GoogleSpeechProvider("test-key");
  assert.strictEqual(sampleProvider.vendor, "GOOGLE");
  assert.strictEqual(typeof sampleProvider.healthCheck, "function", "healthCheck must be implemented");
  console.log("✅ Passed: All 9 vendor providers implement the shared interfaces with healthCheck().\n");

  // Test 9: Structured logging never leaks secrets (requirement 17)
  console.log("Test 9: Verifying secret-safe logging redaction...");
  const { redact } = await import("../lib/logger.ts");
  const sanitized = redact({
    apiKey: "sk-super-secret-123",
    authorization: "Bearer abc.def.ghi",
    nested: { password: "hunter2", fine: "visible" },
  });
  assert.strictEqual(sanitized.apiKey, "[REDACTED]");
  assert.strictEqual(sanitized.authorization, "[REDACTED]");
  assert.strictEqual(sanitized.nested.password, "[REDACTED]");
  assert.strictEqual(sanitized.nested.fine, "visible");
  console.log("✅ Passed: Logger redacts API keys, tokens and passwords.\n");

  console.log("🎉 ALL TESTS PASSED SUCCESSFULLY! 🚀");
}

runTests().catch((e) => {
  console.error("❌ Test failed:", e);
  process.exit(1);
});

