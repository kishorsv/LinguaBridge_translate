export type Role = "SUPER_ADMIN" | "FACULTY_ADVISOR" | "STUDENT_LEAD" | "EVENT_COORDINATOR" | "CONTENT_MANAGER" | "STUDENT";

export interface User {
  id: string; name: string; email: string; passwordHash: string;
  role: Role; department: string; semester: string; avatar: string;
  skills: string[]; bio: string; isActive: boolean;
  privacy: { showEmail: boolean; showStats: boolean };
  createdAt: string;
}

export interface EventItem {
  id: string; title: string; category: string; description: string;
  date: string; time: string; venue: string; organizer: string; speaker: string;
  capacity: number; registered: number; deadline: string;
  status: "draft" | "published" | "cancelled" | "completed";
  banner: string; rules: string[]; resources: string[];
  attendanceCode: string; createdBy: string; createdAt: string;
}

export interface Registration { id: string; eventId: string; userId: string; userName: string; userEmail: string; status: string; attended: boolean; createdAt: string; }
export interface AttendanceRecord { id: string; eventId: string; userId: string; userName: string; method: "qr" | "code" | "manual"; createdAt: string; }
export interface Workshop extends EventItem { duration: string; level: string; objectives: string[]; prerequisites: string[]; instructor: string; }
export interface Hackathon { id: string; title: string; theme: string; description: string; startDate: string; endDate: string; venue: string; teamSize: string; status: "upcoming" | "active" | "completed"; problemStatements: string[]; rules: string[]; mentors: string[]; judges: string[]; winners: { team: string; project: string; prize: string }[]; registrations: number; createdAt: string; }
export interface Project { id: string; name: string; description: string; category: string; team: string[]; technologies: string[]; github: string; demo: string; status: "pending" | "approved" | "rejected"; submittedBy: string; createdAt: string; }
export interface Certificate { id: string; certId: string; studentId: string; studentName: string; event: string; date: string; type: string; status: "valid" | "revoked"; createdAt: string; }
export interface Badge { id: string; userId: string; name: string; icon: string; awardedFor: string; createdAt: string; }
export interface PointsEntry { id: string; userId: string; points: number; reason: string; createdAt: string; }
export interface Resource { id: string; title: string; category: string; type: "link" | "pdf" | "video" | "notes"; url: string; description: string; status: "published" | "draft"; createdAt: string; }
export interface Announcement { id: string; title: string; body: string; tag: string; pinned: boolean; createdAt: string; }
export interface NotificationItem { id: string; userId: string; title: string; body: string; read: boolean; createdAt: string; }
export interface FeedbackItem { id: string; eventId: string; userId: string; userName: string; rating: number; message: string; topic: string; createdAt: string; }
export interface CodingChallenge { id: string; title: string; difficulty: "Beginner" | "Intermediate" | "Advanced"; category: string; points: number; description: string; testHint: string; createdAt: string; }
export interface Submission { id: string; challengeId: string; userId: string; userName: string; code: string; language: string; passed: boolean; createdAt: string; }
export interface GalleryItem { id: string; title: string; url: string; tag: string; createdAt: string; }
export interface AITool { id: string; name: string; category: string; description: string; website: string; useCase: string; createdAt: string; }
export interface TechTalk { id: string; topic: string; speaker: string; speakerBio: string; date: string; time: string; venue: string; status: "upcoming" | "completed"; questions: { id: string; user: string; text: string; createdAt: string }[]; resources: string[]; createdAt: string; }
export interface ChecklistProgress { userId: string; checklist: string; items: Record<string, boolean>; updatedAt: string; }

/* ── Phase: complete community platform additions ─────────────── */
export interface MentorProfile { name: string; department: string; topics: string[]; }
export interface CommunitySettings {
  communityName: string; tagline: string; vision: string; mission: string; description: string;
  contactEmail: string; department: string; facultyAdvisor: string; studentLead: string;
  github: string; linkedin: string; mentors: MentorProfile[]; updatedAt: string;
  /** Optional custom site background media (admin-configurable; env var is the fallback). */
  backgroundUrl: string; backgroundType: "image" | "video";
  /** Built-in animated background preset key (see lib/bg-presets — 12 presets). */
  backgroundPreset: string;
  /** Optional animation-engine override; "" = use the preset's own style. */
  backgroundStyle: string;
}
export interface MentorshipRequest {
  id: string; studentId: string; studentName: string; mentorName: string;
  topic: string; message: string; status: "pending" | "accepted" | "completed"; createdAt: string;
}
export interface HackathonTeam {
  id: string; hackathonId: string; name: string; leaderId: string; leaderName: string;
  members: string[]; skills: string[]; project: string; github: string; demo: string;
  submitted: boolean; createdAt: string;
}

export const EVENT_CATEGORIES = ["Technical Workshops","Coding & Problem Solving","Hackathons","Senior-Junior Tech Talks","AI & Developer Tools","LinkedIn & GitHub","Career & Placement","Gaming & E-Sports","IQ / Logical Thinking","Social Impact","Tech Talks","Community Events"];
export const ADMIN_ROLES: Role[] = ["SUPER_ADMIN","FACULTY_ADVISOR","STUDENT_LEAD","EVENT_COORDINATOR","CONTENT_MANAGER"];
