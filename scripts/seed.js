const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const DB = path.join(__dirname, "..", "data", "db.json");
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@techsprint.college.edu";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@12345";
const iso = (d) => new Date(d).toISOString();
const uid = (p) => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
const fut = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
async function main() {
  fs.mkdirSync(path.join(__dirname, "..", "data"), { recursive: true });
  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const pass = await bcrypt.hash("Student@123", 10);
  const users = [
    { id: "usr_admin", name: "Community Admin", email: ADMIN_EMAIL.toLowerCase(), passwordHash: adminHash, role: "SUPER_ADMIN", department: "CSE", semester: "Faculty", avatar: "", skills: ["Leadership", "Governance"], bio: "Seeded demo admin. Guides everything from events to certificates.", isActive: true, privacy: { showEmail: false, showStats: true }, createdAt: iso(Date.now()) },
    { id: "usr_aria", name: "Aria Sharma", email: "aria@college.edu", passwordHash: pass, role: "STUDENT_LEAD", department: "CSE", semester: "Sem 5", avatar: "", skills: ["Python", "React", "Mentoring"], bio: "Demo student lead, Technical & Curriculum wing.", isActive: true, privacy: { showEmail: false, showStats: true }, createdAt: iso(Date.now()) },
    { id: "usr_arjun", name: "Arjun Mehta", email: "arjun@college.edu", passwordHash: pass, role: "STUDENT", department: "CSE", semester: "Sem 3", avatar: "", skills: ["Java", "DSA"], bio: "Demo student. Grinding HackerRank.", isActive: true, privacy: { showEmail: false, showStats: true }, createdAt: iso(Date.now()) }
  ];
  const mk = (o) => ({ id: uid("evt"), registered: 14, status: "published", banner: "", rules: ["Bring your laptop", "Arrive 5 min early"], resources: [], attendanceCode: Math.random().toString(36).slice(2, 8).toUpperCase(), organizer: "TechSprint Wing", speaker: "Senior Mentor", capacity: 100, createdBy: "usr_admin", createdAt: iso(Date.now()), ...o });

  const events = [mk({ title: "Python Zero-to-Hero Workshop", category: "Technical Workshops", description: "Hands-on Python: syntax, functions, file I/O and a mini automation project.", date: fut(3), time: "10:00 AM", venue: "Lab 2", speaker: "Aria Sharma", deadline: fut(2) }), mk({ title: "GitHub & LinkedIn Sprint", category: "LinkedIn & GitHub", description: "README glow-up, pinned repos, recruiter-ready LinkedIn profile.", date: fut(9), time: "2:00 PM", venue: "Seminar Hall", speaker: "Alumni Panel", deadline: fut(8) }), mk({ title: "AI Tools Lab: Copilot + Perplexity", category: "AI & Developer Tools", description: "Boost your dev workflow with AI assistants.", date: fut(14), time: "11:00 AM", venue: "AI Lab", speaker: "Arjun Mehta", deadline: fut(13) }), mk({ title: "Campus Fixes Mini Hackathon", category: "Hackathons", description: "12-hour sprint solving real campus problems.", date: fut(6), time: "9:00 AM", venue: "Innovation Hub", speaker: "Mentor Circle", deadline: fut(5) }), mk({ title: "E-Sports Strategy Night", category: "Gaming & E-Sports", description: "Squads, brackets and logic trivia between matches.", date: fut(11), time: "5:00 PM", venue: "Auditorium", speaker: "Gaming Wing", deadline: fut(10) }), mk({ title: "Digital Literacy Drive", category: "Social Impact", description: "Teach UPI safety + AI basics to local community.", date: fut(18), time: "9:30 AM", venue: "Community Center", speaker: "Outreach Wing", deadline: fut(17) }), mk({ title: "Quiz Clash: Logical IQ Round", category: "IQ / Logical Thinking", description: "Aptitude, pattern recognition and rapid-fire reasoning.", date: fut(20), time: "4:30 PM", venue: "Room 214", speaker: "Logic Wing", deadline: fut(19) }), mk({ title: "Placement Readiness Bootcamp", category: "Career & Placement", description: "Resume, aptitude, mock interviews.", date: fut(24), time: "10:00 AM", venue: "Seminar Hall", speaker: "Training & Placement Cell", deadline: fut(23) })];
  const ws = (o) => ({ id: uid("ws"), category: "Technical Workshops", register: 18, capacity: 60, registered: 18, deadline: o.date, status: "published", banner: "", rules: [], resources: [], attendanceCode: Math.random().toString(36).slice(2, 8).toUpperCase(), organizer: "TechSprint Wing", speaker: "Instructor", createdBy: "usr_admin", createdAt: iso(Date.now()), prerequisites: ["Laptop"], objectives: ["Attendance", "Hands-on lab", "Certificate"], instructor: o.instructor, ...o });
  const workshops = [ws({ title: "HTML/CSS Bootcamp", description: "Semantic markup, flexbox, responsive design.", date: fut(5), time: "10:00 AM", venue: "Lab 1", instructor: "Aria Sharma", duration: "3 hours", level: "Beginner", speaker: "Aria Sharma" }), ws({ title: "Python + DSA Warmup", description: "Lists, dicts, two-pointer and sliding window.", date: fut(12), time: "10:00 AM", venue: "Lab 2", instructor: "Faculty Advisor", duration: "3 hours", level: "Intermediate", speaker: "Faculty Advisor" }), ws({ title: "Full-Stack Sprint: Next.js", description: "Build a CRUD app end-to-end and deploy.", date: fut(19), time: "10:00 AM", venue: "Lab 1", instructor: "Guest Alumnus", duration: "4 hours", level: "Intermediate", speaker: "Guest Alumnus" }), ws({ title: "AI/ML Foundations", description: "Linear regression, metrics and a mini model.", date: fut(26), time: "10:00 AM", venue: "AI Lab", instructor: "Faculty Advisor", duration: "4 hours", level: "Advanced", speaker: "Faculty Advisor" })];
  const tech = (o) => ({ id: uid("tt"), speakerBio: "Demo speaker profile", venue: "Seminar Hall", time: "4:00 PM", status: "upcoming", questions: [], resources: [], createdAt: iso(Date.now()), ...o });
  const techtalks = [tech({ topic: "From Campus to Product Engineer", speaker: "Senior Alumnus, SDE", speakerBio: "Ex-hackathon winner, now building at scale.", date: fut(4), venue: "Seminar Hall" }), tech({ topic: "Cybersecurity 101 for Devs", speaker: "Security Analyst", speakerBio: "CTF enthusiast and security researcher.", date: fut(10), venue: "Room 305" }), tech({ topic: "Internships: Hunt to Offer Letter", speaker: "Placement Cell Lead", speakerBio: "Placed 120+ students last season.", date: fut(16), status: "completed", questions: [{ id: uid("q"), user: "Aria Sharma", text: "How early should we start applying?", createdAt: iso(Date.now()) }] })];
  const db = {
    users, events, workshops, registrations: [], attendance: [], techtalks,
    hackathons: [
      { id: uid("hck"), title: "Semester Hackathon: AI for Campus", theme: "AI for Campus", description: "24-hour flagship sprint. Build AI for campus life.", startDate: fut(20), endDate: fut(21), venue: "Innovation Hub", teamSize: "2-4", status: "upcoming", problemStatements: ["Smart attendance tracker", "Lost & found AI"], rules: ["Teams of 2-4", "Fresh code only"], mentors: ["Faculty Advisor"], judges: ["Alumni Panel"], winners: [], registrations: 18, createdAt: iso(Date.now()) },
      { id: uid("hck"), title: "Mini Hackathon: Campus Fixes", theme: "Campus Improvements", description: "12-hour sprint on real campus problems.", startDate: fut(6), endDate: fut(6), venue: "Innovation Hub", teamSize: "2-3", status: "active", problemStatements: ["Waste segregation AI", "Classroom finder bot"], rules: [], mentors: ["Student Leads"], judges: ["Faculty"], winners: [], registrations: 24, createdAt: iso(Date.now()) },
      { id: uid("hck"), title: "Founders' Sprint 2025", theme: "EdTech Prototypes", description: "Past semester hackathon.", startDate: "2025-11-08", endDate: "2025-11-09", venue: "Innovation Hub", teamSize: "3-4", status: "completed", problemStatements: ["Study group finder"], rules: [], mentors: [], judges: [], winners: [{ team: "Team Orbit", project: "StudyBuddy Map", prize: "₹5,000" }], registrations: 40, createdAt: iso("2025-10-01") }
    ],
    projects: [
      { id: uid("prj"), name: "AttendX QR System", description: "QR attendance with anti-proxy checks.", category: "College Solutions", team: ["Aria Sharma", "Arjun Mehta"], technologies: ["Next.js", "QR"], github: "https://github.com", demo: "", status: "approved", submittedBy: "usr_aria", createdAt: iso(Date.now()) },
      { id: uid("prj"), name: "GreenWall", description: "Sustainability tracker for hostel energy.", category: "Social Impact", team: ["Arjun Mehta"], technologies: ["Python", "RPi"], github: "", demo: "", status: "pending", submittedBy: "usr_arjun", createdAt: iso(Date.now()) }
    ],
    certificates: [
      { id: uid("crt"), certId: "CERT-2026-001", studentId: "usr_arjun", studentName: "Arjun Mehta", event: "Python Workshop", date: "2026-08-20", type: "Workshop", status: "valid", createdAt: iso(Date.now()) },
      { id: uid("crt"), certId: "CERT-2026-002", studentId: "usr_aria", studentName: "Aria Sharma", event: "Founders' Sprint 2025", date: "2026-08-05", type: "Hackathon Winner", status: "valid", createdAt: iso(Date.now()) }
    ],
    badges: [
      { id: uid("bdg"), userId: "usr_arjun", name: "Early Bird", icon: "🎟️", awardedFor: "First registration", createdAt: iso(Date.now()) },
      { id: uid("bdg"), userId: "usr_aria", name: "Mentor", icon: "🎓", awardedFor: "Led 3 workshops", createdAt: iso(Date.now()) }
    ],
    points: [
      { id: uid("pt"), userId: "usr_arjun", points: 30, reason: "Workshop: Python workshop", createdAt: iso(Date.now()) },
      { id: uid("pt"), userId: "usr_arjun", points: 40, reason: "Solved: Pattern Decoder", createdAt: iso(Date.now()) },
      { id: uid("pt"), userId: "usr_arjun", points: 50, reason: "Project: GreenWall", createdAt: iso(Date.now()) },
      { id: uid("pt"), userId: "usr_aria", points: 60, reason: "Led workshop: HTML/CSS", createdAt: iso(Date.now()) },
      { id: uid("pt"), userId: "usr_aria", points: 100, reason: "Hackathon winner", createdAt: iso(Date.now()) },
      { id: uid("pt"), userId: "usr_aria", points: 20, reason: "Tech talk mentor", createdAt: iso(Date.now()) }
    ],
    resources: [
      { id: uid("res"), title: "Python + DSA Starter Pack", category: "Programming", type: "link", url: "https://docs.python.org/3/tutorial/", description: "Official tutorial + 30-day plan.", status: "published", createdAt: iso(Date.now()) },
      { id: uid("res"), title: "GitHub README Guide", category: "GitHub", type: "link", url: "https://docs.github.com/en/get-started", description: "Recruiter-ready profile.", status: "published", createdAt: iso(Date.now()) },
      { id: uid("res"), title: "Hackathon Playbook", category: "Hackathons", type: "pdf", url: "https://devpost.com/hackathons", description: "Ideation, roles, pitch.", status: "published", createdAt: iso(Date.now()) },
      { id: uid("res"), title: "Interview Prep Roadmap", category: "Interview Preparation", type: "video", url: "https://youtube.com", description: "DSA + behavioral videos.", status: "published", createdAt: iso(Date.now()) }
    ],
    announcements: [
      { id: uid("ann"), title: "Registrations open: Python Workshop", body: "60 seats across two batches. Bring laptops.", tag: "Workshop", pinned: true, createdAt: iso(Date.now()) },
      { id: uid("ann"), title: "Semester Hackathon theme announced", body: "AI for Campus. Teams of 2-4, register on the Hackathon page.", tag: "Hackathon", pinned: false, createdAt: iso(Date.now()) },
      { id: uid("ann"), title: "Certificate verification is public", body: "Share your /verify/CERT-xxxx links with recruiters.", tag: "General", pinned: false, createdAt: iso(Date.now()) }
    ],
    notifications: [], feedback: [
      { id: uid("fb"), eventId: "general", userId: "usr_arjun", userName: "Arjun Mehta", rating: 5, message: "Two-pointer finally clicked!", topic: "Graphs next", createdAt: iso(Date.now()) },
      { id: uid("fb"), eventId: "general", userId: "usr_aria", userName: "Aria Sharma", rating: 4, message: "Great energy. Live quiz would help.", topic: "System design basics", createdAt: iso(Date.now()) }
    ],
    challenges: [
      { id: "ch_two_sum", title: "Daily: Two Sum Warmup", difficulty: "Beginner", category: "DSA", points: 20, description: "Return indices adding to target.", testHint: "Hash map.", createdAt: iso(Date.now()) },
      { id: "ch_logic", title: "Weekly: Pattern Decoder", difficulty: "Intermediate", category: "Logic", points: 40, description: "Next term: 2,6,12,20,30,?", testHint: "n(n+1).", createdAt: iso(Date.now()) },
      { id: "ch_strings", title: "Daily: Anagram Grouping", difficulty: "Intermediate", category: "Strings", points: 40, description: "Group anagram strings.", testHint: "Sort as key.", createdAt: iso(Date.now()) },
      { id: "ch_graph", title: "Monthly: Campus Graph", difficulty: "Advanced", category: "Graphs", points: 100, description: "Shortest path with portals.", testHint: "Dijkstra + 0-1 BFS.", createdAt: iso(Date.now()) }
    ],
    submissions: [], gallery: [
      { id: uid("gal"), title: "Python Workshop Lab 2", url: "https://images.unsplash.com/photo-1552234656425", tag: "Workshop", createdAt: iso(Date.now()) },
      { id: uid("gal"), title: "Hackathon Kickoff", url: "https://images.unsplash.com/photo-1552234656425", tag: "Hackathon", createdAt: iso(Date.now()) }
    ],
    aitools: [
      { id: uid("ai"), name: "ChatGPT", category: "AI Assistants", description: "Explain topics, draft docs, debug.", website: "https://chat.openai.com", useCase: "Doubt solving", createdAt: iso(Date.now()) },
      { id: uid("ai"), name: "GitHub Copilot", category: "AI Coding Tools", description: "In-editor suggestions.", website: "https://github.com/features/copilot", useCase: "Coding", createdAt: iso(Date.now()) },
      { id: uid("ai"), name: "Perplexity", category: "AI Research Tools", description: "Cited answers for research.", website: "https://www.perplexity.ai", useCase: "Research", createdAt: iso(Date.now()) },
      { id: uid("ai"), name: "Gamma", category: "AI Presentation Tools", description: "Notes to slide decks.", website: "https://gamma.app", useCase: "Talk slides", createdAt: iso(Date.now()) },
      { id: uid("ai"), name: "Figma AI", category: "AI Design Tools", description: "Design exploration.", website: "https://www.figma.com", useCase: "UI mockups", createdAt: iso(Date.now()) }
    ],
    checklists: []
  };
  fs.writeFileSync(DB, JSON.stringify(db, null, 2));
  console.log("Seeded:" + ADMIN_EMAIL);
}
main().catch((e) => { console.error(e); process.exit(1); });