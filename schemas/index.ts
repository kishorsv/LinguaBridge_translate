import { z } from "zod";

export const TranslateRequestSchema = z.object({
  text: z.string().min(1, "Text cannot be empty").max(10000, "Text exceeds maximum character limit"),
  sourceLanguage: z.string().min(2).max(10),
  targetLanguage: z.string().min(2).max(10),
});

export const TranscribeRequestSchema = z.object({
  audioData: z.string().optional(),
  languageHint: z.string().min(2).max(10).default("kn"),
});

export const SynthesizeRequestSchema = z.object({
  text: z.string().min(1, "Text to synthesize cannot be empty").max(5000),
  language: z.string().min(2).max(10).default("en"),
  voice: z.string().optional(),
});

export const CreateSessionSchema = z.object({
  title: z.string().optional(),
  sourceLanguage: z.string().min(2).max(10).default("kn"),
  targetLanguage: z.string().min(2).max(10).default("en"),
  mode: z.enum(["TRANSLATOR", "INTERVIEW", "MEETING"]).default("TRANSLATOR"),
});

export const InterviewStartSchema = z.object({
  jobRole: z.string().min(1).default("Software Engineer"),
  experienceLevel: z.string().min(1).default("Senior"),
  companyType: z.string().min(1).default("Global Tech"),
  difficulty: z.string().min(1).default("Challenging"),
  nativeLang: z.string().min(2).max(10).default("kn"),
  targetLang: z.string().min(2).max(10).default("en"),
});

export const FeedbackSchema = z.object({
  rating: z.number().int().min(1).max(5).default(5),
  category: z.string().default("TRANSLATION_QUALITY"),
  comment: z.string().min(3, "Comment must have at least 3 characters"),
});

