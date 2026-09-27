"use client";

import React, { useState, useEffect } from "react";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  Award,
  Clock,
  CheckCircle2,
  ArrowRight,
  Shield,
  RotateCcw,
  Sparkles,
  ChevronRight,
  User,
  Bot,
  AlertTriangle,
  Flame,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { useSpeechPipeline } from "@/hooks/useSpeechPipeline";
import { InterviewFeedbackReport } from "@/types";
import { getLanguageByCode } from "@/lib/languages";

const JOB_ROLES = [
  "Software Engineer",
  "Product Manager",
  "Data Scientist",
  "Cloud Architect",
  "Engineering Manager",
];

const EXPERIENCE_LEVELS = ["Entry / Junior", "Mid-Level", "Senior", "Lead / Staff"];
const COMPANY_TYPES = ["Big Tech / FAANG", "High-Growth Startup", "Global Enterprise"];

export default function InterviewPracticePage() {
  const [inSetup, setInSetup] = useState(true);
  const [jobRole, setJobRole] = useState("Software Engineer");
  const [experienceLevel, setExperienceLevel] = useState("Senior");
  const [companyType, setCompanyType] = useState("Big Tech / FAANG");
  const [difficulty, setDifficulty] = useState("Challenging");
  const [nativeLang, setNativeLang] = useState("kn"); // Kannada
  const [targetLang, setTargetLang] = useState("en"); // English

  // Session state
  const [interviewId, setInterviewId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<{ question: string; answerNative: string; answerTranslated: string }[]>([]);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [feedbackReport, setFeedbackReport] = useState<InterviewFeedbackReport | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);

  // Timer interval during active practice
  useEffect(() => {
    let interval: any = null;
    if (!inSetup && !feedbackReport) {
      interval = setInterval(() => setTimerSeconds((prev) => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [inSetup, feedbackReport]);

  const { state, startListening, stopListening, speakTranslation, audioLevel } = useSpeechPipeline({
    sourceLang: nativeLang,
    targetLang,
    onTranscriptionComplete: async (orig, trans) => {
      // Record answer
      const currentQ = questions[currentQuestionIndex]?.questionText || "Question";
      const newAnswer = {
        question: currentQ,
        answerNative: orig,
        answerTranslated: trans,
      };
      setAnswers((prev) => [...prev, newAnswer]);

      // Save message to interview backend
      if (interviewId) {
        try {
          await fetch("/api/interview/message", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              interviewId,
              answerNative: orig,
              nativeLang,
              targetLang,
              currentQuestionIndex,
            }),
          });
        } catch (e) {
          console.error(e);
        }
      }
    },
  });

  // Start interview session
  const handleStartInterview = async () => {
    try {
      const res = await fetch("/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobRole,
          experienceLevel,
          companyType,
          difficulty,
          nativeLang,
          targetLang,
        }),
      });

      const data = await res.json();
      setQuestions(data.questions || []);
      setInterviewId(data.interviewId);
      setInSetup(false);
      setCurrentQuestionIndex(0);
      setAnswers([]);
      setTimerSeconds(0);

      // Play first question audio via AI interviewer voice
      if (data.questions?.[0]) {
        playAiQuestion(data.questions[0].questionText);
      }
    } catch (err) {
      console.error("Failed to start interview", err);
    }
  };

  const playAiQuestion = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.95;
    setIsAiSpeaking(true);
    utterance.onend = () => setIsAiSpeaking(false);
    utterance.onerror = () => setIsAiSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  // Next Question
  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      const nextIdx = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIdx);
      playAiQuestion(questions[nextIdx].questionText);
    } else {
      handleEndPractice();
    }
  };

  // End Interview & Generate Comprehensive Feedback Report
  const handleEndPractice = async () => {
    setIsFinishing(true);
    try {
      const res = await fetch("/api/interview/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewId,
          answers: answers.length > 0 ? answers : [
            {
              question: questions[0]?.questionText || "Tell me about yourself.",
              answerNative: "ನಾನು ರಿಯಾಕ್ಟ್ ಮತ್ತು ನೆಕ್ಸ್ಟ್ ಜೆಎಸ್ ನಲ್ಲಿ ಅನುಭವ ಹೊಂದಿದ್ದೇನೆ ಮತ್ತು ಕ್ಲೌಡ್ ಆರ್ಕಿಟೆಕ್ಚರ್ ನಿರ್ಮಿಸಿದ್ದೇನೆ.",
              answerTranslated: "I have experience in React and Next.js and I built cloud architecture.",
            },
          ],
          jobRole,
          experienceLevel,
          companyType,
          difficulty,
          nativeLang,
          targetLang,
        }),
      });
      const data = await res.json();
      setFeedbackReport(data.feedback);
    } catch (e) {
      console.error(e);
    } finally {
      setIsFinishing(false);
    }
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // 1. SETUP SCREEN
  if (inSetup) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            AI Interview Simulation Sandbox
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Configure Your Interview Practice
          </h1>
          <p className="text-sm sm:text-base text-gray-400 max-w-xl mx-auto">
            Select your target role and difficulty. Answer questions naturally in Kannada.
            LinguaBridge translates your speech and evaluates your delivery.
          </p>
        </div>

        {/* Clear Ethical Disclaimer */}
        <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-500/30 text-xs sm:text-sm text-cyan-200 flex items-center gap-3">
          <Shield className="w-5 h-5 text-cyan-400 flex-shrink-0" />
          <span>
            <strong>Practice Sandbox Only:</strong> LinguaBridge translates your authentic speech. It does not provide clandestine answers during real interviews.
          </span>
        </div>

        <GlassCard glow="violet" className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Job Role */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Job Role
              </label>
              <select
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                className="w-full bg-surface-muted border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              >
                {JOB_ROLES.map((role) => (
                  <option key={role} value={role} className="bg-surface text-white">
                    {role}
                  </option>
                ))}
              </select>
            </div>

            {/* Experience Level */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Experience Level
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full bg-surface-muted border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              >
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl} className="bg-surface text-white">
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            {/* Company Type */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Company Target
              </label>
              <select
                value={companyType}
                onChange={(e) => setCompanyType(e.target.value)}
                className="w-full bg-surface-muted border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              >
                {COMPANY_TYPES.map((comp) => (
                  <option key={comp} value={comp} className="bg-surface text-white">
                    {comp}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Interview Rigor
              </label>
              <div className="flex gap-3">
                {["Standard", "Challenging"].map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-all ${
                      difficulty === diff
                        ? "bg-violet-600/30 text-white border-violet-500 shadow-glow-violet"
                        : "bg-surface-muted text-gray-400 border-white/5 hover:border-white/10"
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {/* Language Pair */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Your Native Language (Spoken)
              </label>
              <div className="flex items-center gap-2 p-3 bg-surface-muted border border-white/10 rounded-xl text-sm font-medium text-white">
                <span>🇮🇳</span>
                <span>Kannada (ಕನ್ನಡ)</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Target Interview Language
              </label>
              <div className="flex items-center gap-2 p-3 bg-surface-muted border border-white/10 rounded-xl text-sm font-medium text-white">
                <span>🇬🇧</span>
                <span>English (Global Business)</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <Button variant="glow" size="lg" onClick={handleStartInterview} className="font-semibold">
              Enter Interview Room
              <ArrowRight className="w-4 h-4 ml-2 text-black" />
            </Button>
          </div>
        </GlassCard>
      </div>
    );
  }

  // 2. POST-INTERVIEW FEEDBACK SCORECARD
  if (feedbackReport) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-in fade-in duration-300">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
            <Award className="w-4 h-4 text-emerald-400" />
            Interview Practice Completed
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Performance & Language Evaluation Report
          </h1>
          <p className="text-sm text-gray-400">
            Session for {jobRole} ({experienceLevel}) &bull; Duration: {formatTimer(timerSeconds)}
          </p>
        </div>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <GlassCard glow="cyan" className="p-5 text-center space-y-1">
            <span className="text-xs text-gray-400 block font-mono">Overall Score</span>
            <span className="text-3xl font-extrabold text-cyan-400">
              {Math.round(feedbackReport.overallScore)}%
            </span>
          </GlassCard>
          <GlassCard className="p-5 text-center space-y-1">
            <span className="text-xs text-gray-400 block font-mono">Grammar</span>
            <span className="text-2xl font-bold text-white">
              {Math.round(feedbackReport.grammarScore)}%
            </span>
          </GlassCard>
          <GlassCard className="p-5 text-center space-y-1">
            <span className="text-xs text-gray-400 block font-mono">Vocabulary</span>
            <span className="text-2xl font-bold text-violet-400">
              {Math.round(feedbackReport.vocabScore)}%
            </span>
          </GlassCard>
          <GlassCard className="p-5 text-center space-y-1">
            <span className="text-xs text-gray-400 block font-mono">Clarity</span>
            <span className="text-2xl font-bold text-emerald-400">
              {Math.round(feedbackReport.clarityScore)}%
            </span>
          </GlassCard>
          <GlassCard className="p-5 text-center space-y-1 col-span-2 sm:col-span-1">
            <span className="text-xs text-gray-400 block font-mono">Speaking Pace</span>
            <span className="text-2xl font-bold text-cyan-300">
              {Math.round(feedbackReport.paceScore)}%
            </span>
          </GlassCard>
        </div>

        {/* Executive Summary */}
        <GlassCard className="p-6 sm:p-8 space-y-4 border-cyan-500/20">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            AI Language & Communication Assessment
          </h3>
          <p className="text-sm sm:text-base text-gray-200 leading-relaxed">
            {feedbackReport.summaryFeedback}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Key Strengths
              </h4>
              <ul className="space-y-2">
                {feedbackReport.strengths.map((s, i) => (
                  <li key={i} className="text-xs sm:text-sm text-gray-300 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Recommended Polish
              </h4>
              <ul className="space-y-2">
                {feedbackReport.improvements.map((imp, i) => (
                  <li key={i} className="text-xs sm:text-sm text-gray-300 flex items-start gap-2">
                    <Flame className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </GlassCard>

        {/* Sentence Level Corrections */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white">Specific Phrasing Recommendations</h3>
          <div className="space-y-4">
            {feedbackReport.sentenceCorrections.map((item, idx) => (
              <GlassCard key={idx} className="p-5 space-y-3">
                <div className="text-xs text-gray-400 font-mono">
                  Your spoken Kannada &rarr; English Translation:
                </div>
                <div className="p-3 rounded-xl bg-background/50 border border-white/5 text-sm text-gray-300">
                  &ldquo;{item.translated}&rdquo;
                </div>
                <div className="text-xs font-mono text-cyan-400">
                  Recommended High-Impact Phrasing:
                </div>
                <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/30 text-sm font-medium text-cyan-100">
                  &ldquo;{item.suggestedBetter}&rdquo;
                </div>
                <p className="text-xs text-gray-400 italic pt-1">{item.explanation}</p>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-center gap-4 pt-4">
          <Button variant="secondary" onClick={() => setInSetup(true)}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Practice Another Session
          </Button>
          <Button variant="primary" onClick={() => window.print()}>
            Export Assessment Report
          </Button>
        </div>
      </div>
    );
  }

  // 3. LIVE INTERVIEW CALL ROOM
  const currentQ = questions[currentQuestionIndex] || {
    questionText: "Tell me about yourself and your experience.",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header bar */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Interview Practice &mdash; {jobRole}
              <span className="text-xs font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
                {companyType}
              </span>
            </h2>
            <span className="text-xs text-gray-400">
              Question {currentQuestionIndex + 1} of {questions.length || 3}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-gray-300">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>{formatTimer(timerSeconds)}</span>
          </div>

          <Button
            variant="danger"
            size="sm"
            onClick={handleEndPractice}
            isLoading={isFinishing}
          >
            End Practice & Get Feedback
          </Button>
        </div>
      </div>

      {/* Video Call Simulation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: AI Interviewer Video Avatar (6 Cols) */}
        <div className="lg:col-span-6 space-y-4">
          <GlassCard glow="violet" className="p-6 relative overflow-hidden flex flex-col justify-between min-h-[380px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="text-xs font-semibold text-white">AI Interviewer (Elena)</span>
              </div>
              <span className="text-xs font-mono text-violet-400">Global English</span>
            </div>

            {/* Avatar Visualization */}
            <div className="my-8 flex flex-col items-center justify-center space-y-4">
              <div className="relative">
                {isAiSpeaking && (
                  <div className="absolute -inset-3 rounded-full bg-violet-500/30 animate-ping" />
                )}
                <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 p-1 shadow-glow-violet flex items-center justify-center">
                  <Bot className="w-14 h-14 text-white" />
                </div>
              </div>

              {/* Sound wave visualizer when AI speaks */}
              <div className="flex items-center gap-1.5 h-6">
                {[30, 60, 95, 45, 80, 50, 85, 30].map((h, i) => (
                  <div
                    key={i}
                    className="w-1.5 bg-violet-400 rounded-full transition-all duration-150"
                    style={{
                      height: isAiSpeaking ? `${h}%` : "20%",
                      opacity: isAiSpeaking ? 1 : 0.3,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Question Box */}
            <div className="p-4 rounded-xl bg-background/70 border border-white/5 space-y-2">
              <span className="text-[11px] font-mono uppercase text-violet-400 tracking-wider">
                Current Question
              </span>
              <p className="text-base text-gray-100 font-medium leading-relaxed">
                &ldquo;{currentQ.questionText}&rdquo;
              </p>
              <div className="pt-2 flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => playAiQuestion(currentQ.questionText)}
                  className="text-xs text-violet-300"
                >
                  <Volume2 className="w-3.5 h-3.5 mr-1" />
                  Replay Question Audio
                </Button>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* RIGHT: Candidate Spoken Answer & Translation (6 Cols) */}
        <div className="lg:col-span-6 space-y-4">
          <GlassCard glow="cyan" className="p-6 space-y-5 flex flex-col justify-between min-h-[380px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-xs font-semibold text-white">Your Spoken Answer</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 h-4">
                  {[25, 60, 95, 45, 80, 50, 75].map((h, i) => (
                    <div
                      key={i}
                      className="w-1 bg-cyan-400 rounded-full transition-all duration-150"
                      style={{
                        height: state === "LISTENING" ? `${Math.max(20, (audioLevel / 100) * h + 20)}%` : "20%",
                        opacity: state === "LISTENING" ? 1 : 0.3,
                      }}
                    />
                  ))}
                </div>
                <span className="text-xs font-mono text-cyan-400">ಕನ್ನಡ (Kannada)</span>
              </div>
            </div>

            {/* Answer Display */}
            <div className="space-y-3">
              {/* Native spoken */}
              <div className="p-4 rounded-xl bg-background/50 border border-white/5 min-h-[90px]">
                <span className="text-[11px] font-mono text-cyan-400 block mb-1">
                  Native Speech (Kannada)
                </span>
                <p className="text-sm text-gray-200">
                  {answers[answers.length - 1]?.answerNative
                    ? `“${answers[answers.length - 1].answerNative}”`
                    : "Tap microphone below and answer naturally in Kannada..."}
                </p>
              </div>

              {/* Translated target */}
              <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/20 min-h-[90px]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-mono text-violet-300">
                    Real-time English Translation
                  </span>
                  {answers[answers.length - 1]?.answerTranslated && (
                    <button
                      onClick={() => speakTranslation(answers[answers.length - 1].answerTranslated, targetLang)}
                      className="text-xs text-violet-300 hover:text-white flex items-center gap-1 font-mono"
                      title="Replay translated audio"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Replay</span>
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-100 font-medium">
                  {answers[answers.length - 1]?.answerTranslated
                    ? `“${answers[answers.length - 1].answerTranslated}”`
                    : "Translated English will appear here for the interviewer..."}
                </p>
              </div>
            </div>

            {/* Large Microphone Control */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <Button
                variant={state === "LISTENING" ? "glow" : "secondary"}
                size="lg"
                onClick={state === "LISTENING" ? stopListening : startListening}
                className="w-full sm:w-auto font-semibold"
              >
                {state === "LISTENING" ? (
                  <>
                    <MicOff className="w-5 h-5 mr-2 text-black" />
                    Finish Answer
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5 mr-2 text-cyan-400" />
                    Speak Answer in Kannada
                  </>
                )}
              </Button>

              <Button
                variant="primary"
                size="md"
                onClick={handleNextQuestion}
                className="w-full sm:w-auto"
              >
                {currentQuestionIndex < (questions.length || 3) - 1 ? (
                  <>
                    Next Question
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </>
                ) : (
                  "Finish Interview"
                )}
              </Button>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

