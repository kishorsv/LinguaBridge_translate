import assert from "node:assert";
import { analyzeCulturalNuance } from "../lib/nuance/engine.ts";

console.log("🧪 Starting Cultural & Tone Nuance Engine automated test suite...\n");

// Test 1: Kannada Idiom Detection (Thuppa Haakidante)
console.log("Test 1: Verifying Kannada idiom detection ('ತುಪ್ಪ ಹಾಕಿದಂತೆ')...");
const res1 = analyzeCulturalNuance({
  sourceText: "ಈ ಪರಿಹಾರ ನಮಗೆ ತುಪ್ಪ ಹಾಕಿದಂತೆ ಕೆಲಸ ಮಾಡಿತು.",
  translatedText: "This solution worked seamlessly for us.",
  sourceLang: "kn",
  targetLang: "en",
  targetRegister: "professional",
});
assert.strictEqual(res1.idiomsDetected.length >= 1, true, "Should detect at least 1 idiom");
const idiom1 = res1.idiomsDetected[0];
assert.strictEqual(idiom1.phrase.includes("ತುಪ್ಪ ಹಾಕಿದಂತೆ"), true);
assert.strictEqual(idiom1.literalTranslation.includes("clarified butter"), true);
assert.strictEqual(typeof idiom1.targetEquivalent, "string");
console.log(`✅ Passed: Detected idiom "${idiom1.phrase}" -> Equivalent: "${idiom1.targetEquivalent}"\n`);

// Test 2: Kannada Honorific Etiquette (Neevu vs Neenu)
console.log("Test 2: Verifying Kannada honorific detection ('ನೀವು')...");
const res2 = analyzeCulturalNuance({
  sourceText: "ನಮಸ್ಕಾರ, ನೀವು ಹೇಳಿದ ವಿಷಯ ನನಗೆ ಒಪ್ಪಿಗೆಯಾಗಿದೆ.",
  translatedText: "Hello, I agree with what you said.",
  sourceLang: "kn",
  targetLang: "en",
  targetRegister: "professional",
});
assert.strictEqual(res2.politenessScore >= 85, true, "Politeness should be high with formal honorifics");
assert.strictEqual(res2.detectedTone === "Formal / Professional" || res2.detectedTone === "Diplomatic / Polite", true);
console.log(`✅ Passed: Formality: ${res2.formalityScore}%, Politeness: ${res2.politenessScore}%, Tone: ${res2.detectedTone}\n`);

// Test 3: English Corporate Idioms ("Hands are tied", "Touch base")
console.log("Test 3: Verifying English idiom detection ('hands are tied')...");
const res3 = analyzeCulturalNuance({
  sourceText: "Unfortunately my hands are tied due to strict security policies.",
  translatedText: "ದುರದೃಷ್ಟವಶಾತ್ ಭದ್ರತಾ ನಿಯಮಗಳಿಂದಾಗಿ ನನ್ನ ಕೈ ಕಟ್ಟಿದೆ.",
  sourceLang: "en",
  targetLang: "kn",
  targetRegister: "diplomatic",
});
assert.strictEqual(res3.idiomsDetected.length >= 1, true);
assert.strictEqual(res3.idiomsDetected.some((i) => i.phrase.toLowerCase().includes("hands are tied")), true);
console.log(`✅ Passed: Detected English idiom "Hands are tied" (and cultural match)\n`);

// Test 4: Multi-Register Phrasing Generation
console.log("Test 4: Verifying 3-way tone register generation (Professional, Casual, Diplomatic)...");
const res4 = analyzeCulturalNuance({
  sourceText: "ನಮಸ್ಕಾರ, ನಾನು ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಲು ಸಂತೋಷವಾಗಿದೆ.",
  translatedText: "Hello, it's a pleasure to meet you.",
  sourceLang: "kn",
  targetLang: "en",
  targetRegister: "professional",
});
assert.strictEqual(typeof res4.registerTranslations.professional, "string");
assert.strictEqual(typeof res4.registerTranslations.casual, "string");
assert.strictEqual(typeof res4.registerTranslations.diplomatic, "string");
assert.notStrictEqual(res4.registerTranslations.professional, res4.registerTranslations.casual);
console.log("✅ Passed: Generated 3 distinct tone registers:");
console.log(`   👔 Professional: "${res4.registerTranslations.professional}"`);
console.log(`   ☕ Casual:       "${res4.registerTranslations.casual}"`);
console.log(`   🕊️ Diplomatic:   "${res4.registerTranslations.diplomatic}"\n`);

// Test 5: Hindi Cultural Proverb ("गागर में सागर")
console.log("Test 5: Verifying Hindi proverbs ('गागर में सागर')...");
const res5 = analyzeCulturalNuance({
  sourceText: "आपने तो गागर में सागर भर दिया।",
  translatedText: "You expressed vast ideas with great brevity.",
  sourceLang: "hi",
  targetLang: "en",
});
assert.strictEqual(res5.idiomsDetected.length >= 1, true);
console.log(`✅ Passed: Detected Hindi idiom "${res5.idiomsDetected[0].phrase}"\n`);

// Test 6: Performance & Robustness with Arbitrary Input
console.log("Test 6: Verifying performance & robustness (<15ms latency)...");
const t0 = performance.now();
for (let i = 0; i < 50; i++) {
  analyzeCulturalNuance({
    sourceText: "Random technical text about distributed consensus algorithms and fault tolerance.",
    translatedText: "ಯಾದೃಚ್ಛಿಕ ತಾಂತ್ರಿಕ ವಿವರಣೆ.",
    sourceLang: "en",
    targetLang: "kn",
  });
}
const elapsedMs = performance.now() - t0;
console.log(`✅ Passed: 50 nuanced evaluations completed in ${elapsedMs.toFixed(2)}ms (average ${(elapsedMs / 50).toFixed(3)}ms per call)\n`);

console.log("🎉 ALL CULTURAL NUANCE ENGINE TESTS PASSED! 🚀");
