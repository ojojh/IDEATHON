/**
 * CampusConnect · PEC Chandigarh — Persistent JSON Database & Rich Seed Data
 *
 * Automatically creates data/campusconnect-db.json on first start.
 * All writes are atomic (write temp file -> rename) to avoid corruption.
 */

const fs = require('fs');
const path = require('path');
const { hashPassword } = require('./authMiddleware');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'campusconnect-db.json');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function createSeedDatabase() {
  const now = new Date();
  const daysFromNow = (n) => {
    const d = new Date(now.getTime() + n * 24 * 60 * 60 * 1000);
    return d.toISOString().split('T')[0];
  };
  const hoursAgo = (h) => new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();

  const users = [
    {
      id: 'usr_creator_1',
      name: 'Website Creator (Super Admin)',
      email: 'creator@pec.edu.in',
      passwordHash: hashPassword('Creator@PEC2026'),
      role: 'creator',
      department: 'CampusConnect Core Team',
      branch: 'CSE',
      semester: null,
      section: null,
      interests: ['Coding', 'Robotics', 'Entrepreneurship', 'Design'],
      verified: true,
      badge: 'Creator · Super Admin',
      grantedBy: 'System',
      createdAt: hoursAgo(240),
    },
    {
      id: 'usr_teacher_1',
      name: 'Dr. Rajesh Sharma',
      email: 'dr.sharma.cse@pec.edu.in',
      passwordHash: hashPassword('Faculty@PEC2026'),
      role: 'teacher',
      department: 'Computer Science & Engineering',
      branch: 'CSE',
      semester: null,
      section: null,
      interests: ['Coding', 'Robotics'],
      verified: true,
      badge: 'Verified Faculty · CSE',
      grantedBy: 'creator@pec.edu.in',
      createdAt: hoursAgo(180),
    },
    {
      id: 'usr_teacher_2',
      name: 'Prof. Ananya Verma',
      email: 'prof.verma.ece@pec.edu.in',
      passwordHash: hashPassword('Faculty@PEC2026'),
      role: 'teacher',
      department: 'Electronics & Communication Engineering',
      branch: 'ECE',
      semester: null,
      section: null,
      interests: ['Robotics', 'Design'],
      verified: true,
      badge: 'Verified Faculty · ECE',
      grantedBy: 'creator@pec.edu.in',
      createdAt: hoursAgo(170),
    },
    {
      id: 'usr_cr_cse',
      name: 'Arjun Malhotra',
      email: 'arjun.bt24cse@pec.edu.in',
      passwordHash: hashPassword('Student@PEC2026'),
      role: 'cr',
      department: 'Computer Science & Engineering',
      branch: 'CSE',
      semester: 4,
      section: 'A',
      interests: ['Coding', 'Robotics', 'Entrepreneurship'],
      verified: true,
      badge: 'Authorized CR · CSE Sem 4',
      grantedBy: 'dr.sharma.cse@pec.edu.in',
      createdAt: hoursAgo(96),
    },
    {
      id: 'usr_cr_me',
      name: 'Kabir Gill',
      email: 'kabir.bt24me@pec.edu.in',
      passwordHash: hashPassword('Student@PEC2026'),
      role: 'cr',
      department: 'Mechanical Engineering',
      branch: 'ME',
      semester: 4,
      section: 'B',
      interests: ['Robotics', 'Sports', 'Design'],
      verified: true,
      badge: 'Authorized CR · ME Sem 4',
      grantedBy: 'creator@pec.edu.in',
      createdAt: hoursAgo(80),
    },
    {
      id: 'usr_student_1',
      name: 'Priya Nair',
      email: 'priya.bt24ece@pec.edu.in',
      passwordHash: hashPassword('Student@PEC2026'),
      role: 'student',
      department: 'Electronics & Communication Engineering',
      branch: 'ECE',
      semester: 4,
      section: 'A',
      interests: ['Robotics', 'Sports', 'Coding'],
      verified: false,
      badge: 'Student · ECE',
      grantedBy: null,
      createdAt: hoursAgo(72),
    },
  ];

  // Dynamic CR access allowlist (unlimited entries across all branches)
  const crAccessList = [
    {
      email: 'arjun.bt24cse@pec.edu.in',
      branch: 'CSE',
      semester: 4,
      section: 'A',
      grantedBy: 'dr.sharma.cse@pec.edu.in',
      grantedByRole: 'teacher',
      grantedAt: hoursAgo(96),
      note: 'CSE 2nd Year Section A CR',
    },
    {
      email: 'kabir.bt24me@pec.edu.in',
      branch: 'ME',
      semester: 4,
      section: 'B',
      grantedBy: 'creator@pec.edu.in',
      grantedByRole: 'creator',
      grantedAt: hoursAgo(80),
      note: 'ME 2nd Year Section B CR',
    },
  ];

  const announcements = [
    {
      id: 'ann_1',
      title: 'PEC RoboWars & Autonomous Bot Challenge 2026',
      summary:
        'Flagship robotics showdown featuring Robo Race, 3kg Robo Sumo, and autonomous line-follower tracks at Centenary Hall.',
      description:
        'The PEC Robotics Club invites teams of up to 4 students from all branches to participate in the annual RoboWars & Autonomous Bot Challenge. Kits and arena test slots will be open 48 hours prior to the finals. Cash prizes worth ₹75,000, verified certificates, and direct qualification for North India Inter-College Robotics Finals.',
      category: 'Competitions',
      interest: 'Robotics',
      type: 'extracurricular',
      academicTag: null,
      authorId: 'usr_teacher_2',
      authorName: 'Prof. Ananya Verma',
      authorRole: 'Faculty Advisor · Robotics Club',
      authorBadge: 'Verified Faculty',
      isVerified: true,
      trending: true,
      deadline: daysFromNow(5),
      eventDate: daysFromNow(8),
      venue: 'Centenary Hall, PEC',
      registrationLink: 'https://pec.ac.in/robotics-challenge-2026',
      posterUrl: '/images/centenary-hall.jpg',
      targetBranches: ['ALL'],
      targetSemester: 'ALL',
      targetSection: 'ALL',
      createdAt: hoursAgo(2),
    },
    {
      id: 'ann_2',
      title: 'Classroom Change: CS-204 Data Structures & Algorithms',
      summary:
        'Today’s 10:00 AM lecture by Dr. Rajesh Sharma has been shifted from L-102 to NAB-204 due to projector maintenance.',
      description:
        'All CSE Semester 4 Section A & B students please note that the Data Structures & Algorithms lecture scheduled at 10:00 AM will be held in New Academic Block, Room NAB-204 instead of Lecture Hall L-102. Attendance will be taken promptly at 10:05 AM.',
      category: 'Academic',
      interest: 'Coding',
      type: 'academic',
      academicTag: 'Classroom Change',
      authorId: 'usr_teacher_1',
      authorName: 'Dr. Rajesh Sharma',
      authorRole: 'Faculty · CSE Department',
      authorBadge: 'Verified Faculty',
      isVerified: true,
      trending: false,
      deadline: daysFromNow(0),
      eventDate: daysFromNow(0),
      venue: 'NAB-204 (Changed from L-102)',
      registrationLink: '',
      posterUrl: '',
      targetBranches: ['CSE'],
      targetSemester: '4',
      targetSection: 'A',
      createdAt: hoursAgo(1),
    },
    {
      id: 'ann_3',
      title: 'PEC Ideathon & Hackathon: Build for Campus 2026',
      summary:
        '24-hour product sprint hosted by ACM PEC & E-Cell. Pitch smart campus solutions for ₹1,00,000 in prizes & incubation credits.',
      description:
        'Bring your sharpest ideas and ship a working MVP in 24 hours! Tracks include Smart Campus Mobility, EdTech & Academics, Sustainable Engineering, and Open Innovation. Mentors from top startups and PEC alumni will guide teams overnight inside the Central Library Innovation Wing.',
      category: 'Hackathons',
      interest: 'Coding',
      type: 'extracurricular',
      academicTag: null,
      authorId: 'usr_creator_1',
      authorName: 'Website Creator (Super Admin)',
      authorRole: 'CampusConnect Core · ACM PEC',
      authorBadge: 'Creator · Verified',
      isVerified: true,
      trending: true,
      deadline: daysFromNow(3),
      eventDate: daysFromNow(6),
      venue: 'PEC Central Library — Innovation Wing',
      registrationLink: 'https://pec.ac.in/ideathon-2026',
      posterUrl: '/images/pec-central-library.jpg',
      targetBranches: ['ALL'],
      targetSemester: 'ALL',
      targetSection: 'ALL',
      createdAt: hoursAgo(5),
    },
    {
      id: 'ann_4',
      title: 'Assignment 3 Deadline: Operating Systems Scheduling',
      summary:
        'Submit your CPU scheduling simulator (Round Robin, SJF, MLFQ) in PDF + GitHub repo format before 11:59 PM.',
      description:
        'Students of CSE Semester 4 must submit Assignment 3 covering multi-level feedback queues, Gantt chart comparisons, and starvation analysis. Upload your single zip archive and report on the department portal.',
      category: 'Academic',
      interest: 'Coding',
      type: 'academic',
      academicTag: 'Assignment Deadline',
      authorId: 'usr_cr_cse',
      authorName: 'Arjun Malhotra',
      authorRole: 'Branch CR · CSE Sem 4A',
      authorBadge: 'Authorized CR',
      isVerified: true,
      trending: false,
      deadline: daysFromNow(2),
      eventDate: daysFromNow(2),
      venue: 'Department Portal Submission',
      registrationLink: 'https://pec.ac.in/cse-assignments',
      posterUrl: '',
      targetBranches: ['CSE'],
      targetSemester: '4',
      targetSection: 'A',
      createdAt: hoursAgo(4),
    },
    {
      id: 'ann_5',
      title: 'Lecture Cancelled: Signals & Systems (12:00 PM)',
      summary:
        'Today’s 12:00 PM Signals & Systems lecture stands cancelled due to a departmental committee meeting.',
      description:
        'The compensatory extra class will be scheduled this Friday at 3:00 PM in Lecture Hall E-201. Students are advised to utilize the slot in the Central Library or review Fourier Transform problem sets.',
      category: 'Academic',
      interest: 'Robotics',
      type: 'academic',
      academicTag: 'Lecture Cancelled',
      authorId: 'usr_teacher_2',
      authorName: 'Prof. Ananya Verma',
      authorRole: 'Faculty · ECE Department',
      authorBadge: 'Verified Faculty',
      isVerified: true,
      trending: false,
      deadline: '',
      eventDate: daysFromNow(0),
      venue: 'E-201 (Cancelled)',
      registrationLink: '',
      posterUrl: '',
      targetBranches: ['ECE'],
      targetSemester: '4',
      targetSection: 'A',
      createdAt: hoursAgo(3),
    },
    {
      id: 'ann_6',
      title: 'IEEE PEC Embedded Systems & PCB Design Workshop',
      summary:
        'Hands-on 2-day bootcamp on STM32, ESP32, KiCad PCB layout, and IoT cloud telemetry with take-home kits.',
      description:
        'Ideal for 1st–3rd year students from ECE, EE, CSE, and ME. Participants will design, simulate, and fabricate a dual-layer PCB and integrate real-time sensor dashboards.',
      category: 'Workshops',
      interest: 'Design',
      type: 'extracurricular',
      academicTag: null,
      authorId: 'usr_teacher_2',
      authorName: 'Prof. Ananya Verma',
      authorRole: 'Faculty · IEEE PEC Branch',
      authorBadge: 'Verified Faculty',
      isVerified: true,
      trending: true,
      deadline: daysFromNow(4),
      eventDate: daysFromNow(7),
      venue: 'PEC Auditorium Seminar Hall',
      registrationLink: 'https://pec.ac.in/ieee-pcb-workshop',
      posterUrl: '/images/pec-auditorium.jpg',
      targetBranches: ['ALL'],
      targetSemester: 'ALL',
      targetSection: 'ALL',
      createdAt: hoursAgo(9),
    },
    {
      id: 'ann_7',
      title: 'PECFEST Cultural Auditions & Stage Night Signups',
      summary:
        'Music Club, Dramatics Club, and Bhangra/Dance Society auditions are now open at the DSA Office plaza.',
      description:
        'Showcase your talent for North India’s premier techno-cultural fest! Auditions cover solo/band vocals, nukkad natak, contemporary dance, anchoring, and visual stage design.',
      category: 'Cultural Clubs',
      interest: 'Cultural activities',
      type: 'extracurricular',
      academicTag: null,
      authorId: 'usr_cr_me',
      authorName: 'Kabir Gill',
      authorRole: 'Branch CR · Cultural Coordinator',
      authorBadge: 'Authorized CR',
      isVerified: true,
      trending: true,
      deadline: daysFromNow(6),
      eventDate: daysFromNow(9),
      venue: 'DSA Office Lawn & PEC Auditorium',
      registrationLink: 'https://pec.ac.in/pecfest-auditions',
      posterUrl: '/images/pec-dsa-office.jpg',
      targetBranches: ['ALL'],
      targetSemester: 'ALL',
      targetSection: 'ALL',
      createdAt: hoursAgo(12),
    },
    {
      id: 'ann_8',
      title: 'Inter-Department Cricket & Badminton Championship',
      summary:
        'Registrations open for knockout tournaments organized by the PEC Sports Council. Mixed doubles included!',
      description:
        'Form your branch teams and represent your department across 5 action-packed days. Refreshments sponsored near PEC Market Pavilion. Fixtures will be released 2 days prior to opening ceremony.',
      category: 'Sports',
      interest: 'Sports',
      type: 'extracurricular',
      academicTag: null,
      authorId: 'usr_cr_me',
      authorName: 'Kabir Gill',
      authorRole: 'Branch CR · ME Sem 4B',
      authorBadge: 'Authorized CR',
      isVerified: true,
      trending: false,
      deadline: daysFromNow(7),
      eventDate: daysFromNow(11),
      venue: 'PEC Sports Ground & Pavilion',
      registrationLink: 'https://pec.ac.in/sports-league-2026',
      posterUrl: '/images/centenary-gate.jpg',
      targetBranches: ['ALL'],
      targetSemester: 'ALL',
      targetSection: 'ALL',
      createdAt: hoursAgo(15),
    },
    {
      id: 'ann_9',
      title: 'Summer Software & Hardware Internships Drive 2026',
      summary:
        'CDGC announces pre-placement summer internship applications for 3rd-year students across 18 partner firms.',
      description:
        'Companies hiring include cloud engineering, VLSI verification, robotics autonomy, and fintech analytics teams. Check eligibility criteria, submit verified resumes before the deadline, and attend the briefing session.',
      category: 'Internships',
      interest: 'Entrepreneurship',
      type: 'extracurricular',
      academicTag: null,
      authorId: 'usr_teacher_1',
      authorName: 'Dr. Rajesh Sharma',
      authorRole: 'Faculty Coordinator · CDGC',
      authorBadge: 'Verified Faculty',
      isVerified: true,
      trending: true,
      deadline: daysFromNow(4),
      eventDate: daysFromNow(10),
      venue: 'Centenary Hall Briefing Room',
      registrationLink: 'https://pec.ac.in/cdgc-internships',
      posterUrl: '/images/pec-market.jpg',
      targetBranches: ['ALL'],
      targetSemester: 'ALL',
      targetSection: 'ALL',
      createdAt: hoursAgo(18),
    },
    {
      id: 'ann_10',
      title: 'Startup Pitch Night by PEC E-Cell & Alumni Angels',
      summary:
        'Pitch your venture prototype to PEC alumni founders and grab ₹50K prototype micro-grants and mentorship.',
      description:
        'Open to all student founders, designers, and engineers. Every shortlisted team gets a 5-minute pitch + 4-minute Q&A slot at Centenary Hall.',
      category: 'Technical Clubs',
      interest: 'Entrepreneurship',
      type: 'extracurricular',
      academicTag: null,
      authorId: 'usr_creator_1',
      authorName: 'Website Creator (Super Admin)',
      authorRole: 'CampusConnect Core · E-Cell',
      authorBadge: 'Creator · Verified',
      isVerified: true,
      trending: false,
      deadline: daysFromNow(8),
      eventDate: daysFromNow(12),
      venue: 'Centenary Hall Lounge',
      registrationLink: 'https://pec.ac.in/ecell-pitch-night',
      posterUrl: '/images/centenary-hall.jpg',
      targetBranches: ['ALL'],
      targetSemester: 'ALL',
      targetSection: 'ALL',
      createdAt: hoursAgo(22),
    },
    {
      id: 'ann_11',
      title: 'Lab Rescheduling: DBMS Practical Batch A2',
      summary:
        'Wednesday 2:00 PM DBMS Lab moved to Thursday 4:00 PM in Computer Centre Lab 3.',
      description:
        'Due to server upgrade maintenance in CC-Lab 2, Batch A2 DBMS Practical is rescheduled to Thursday from 4:00 PM to 6:00 PM in CC-Lab 3. Bring completed SQL normalization worksheets.',
      category: 'Academic',
      interest: 'Coding',
      type: 'academic',
      academicTag: 'Lab Rescheduling',
      authorId: 'usr_teacher_1',
      authorName: 'Dr. Rajesh Sharma',
      authorRole: 'Faculty · CSE Department',
      authorBadge: 'Verified Faculty',
      isVerified: true,
      trending: false,
      deadline: daysFromNow(1),
      eventDate: daysFromNow(1),
      venue: 'CC-Lab 3 (Moved from CC-Lab 2)',
      registrationLink: '',
      posterUrl: '',
      targetBranches: ['CSE'],
      targetSemester: '4',
      targetSection: 'A',
      createdAt: hoursAgo(6),
    },
    {
      id: 'ann_12',
      title: 'Mid-Semester Quiz Schedule Released (All Branches)',
      summary:
        'Department-wise quiz dates for Semesters 2, 4, and 6 are finalized. Review room allocations carefully.',
      description:
        'Quizzes carry 15% internal weightage and will be conducted across NAB, Lecture Hall Complex, and Department Seminar Rooms. Seating plans will be published 24 hours before each exam.',
      category: 'Academic',
      interest: 'Design',
      type: 'academic',
      academicTag: 'Quiz & Exam Notice',
      authorId: 'usr_creator_1',
      authorName: 'Website Creator (Super Admin)',
      authorRole: 'Academic Notices Desk',
      authorBadge: 'Creator · Verified',
      isVerified: true,
      trending: false,
      deadline: daysFromNow(14),
      eventDate: daysFromNow(14),
      venue: 'NAB & Lecture Hall Complex',
      registrationLink: '',
      posterUrl: '',
      targetBranches: ['ALL'],
      targetSemester: 'ALL',
      targetSection: 'ALL',
      createdAt: hoursAgo(11),
    },
  ];

  // Timetables across branches/days (Monday - Friday)
  const schedules = [
    // CSE Sem 4A
    { id: 'sch_1', branch: 'CSE', semester: '4', section: 'A', day: 'Monday', time: '09:00 - 10:00', subject: 'Operating Systems', code: 'CS-202', faculty: 'Dr. Neha Gupta', room: 'L-101', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_2', branch: 'CSE', semester: '4', section: 'A', day: 'Monday', time: '10:00 - 11:00', subject: 'Data Structures & Algorithms', code: 'CS-204', faculty: 'Dr. Rajesh Sharma', room: 'NAB-204', kind: 'Lecture', status: 'Room Changed', note: 'Shifted from L-102 to NAB-204' },
    { id: 'sch_3', branch: 'CSE', semester: '4', section: 'A', day: 'Monday', time: '11:00 - 12:00', subject: 'Computer Networks', code: 'CS-206', faculty: 'Prof. Vikramjeet Singh', room: 'L-104', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_4', branch: 'CSE', semester: '4', section: 'A', day: 'Monday', time: '14:00 - 16:00', subject: 'OS & Linux Lab', code: 'CS-252', faculty: 'Dr. Neha Gupta', room: 'CC-Lab 1', kind: 'Lab', status: 'Scheduled', note: 'Bring lab manual' },

    { id: 'sch_5', branch: 'CSE', semester: '4', section: 'A', day: 'Tuesday', time: '09:00 - 10:00', subject: 'Database Management Systems', code: 'CS-208', faculty: 'Prof. Meera Kapoor', room: 'NAB-103', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_6', branch: 'CSE', semester: '4', section: 'A', day: 'Tuesday', time: '10:00 - 11:00', subject: 'Discrete Mathematics', code: 'MA-202', faculty: 'Dr. Amit Bansal', room: 'L-101', kind: 'Lecture', status: 'Substitution', note: 'Taken by Dr. R. Kaur' },
    { id: 'sch_7', branch: 'CSE', semester: '4', section: 'A', day: 'Tuesday', time: '11:00 - 12:00', subject: 'Operating Systems', code: 'CS-202', faculty: 'Dr. Neha Gupta', room: 'L-101', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_8', branch: 'CSE', semester: '4', section: 'A', day: 'Tuesday', time: '15:00 - 16:00', subject: 'Data Structures & Algorithms', code: 'CS-204', faculty: 'Dr. Rajesh Sharma', room: 'NAB-204', kind: 'Extra Class', status: 'Extra Class', note: 'Graph algorithms revision' },

    { id: 'sch_9', branch: 'CSE', semester: '4', section: 'A', day: 'Wednesday', time: '09:00 - 10:00', subject: 'Computer Networks', code: 'CS-206', faculty: 'Prof. Vikramjeet Singh', room: 'L-104', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_10', branch: 'CSE', semester: '4', section: 'A', day: 'Wednesday', time: '10:00 - 11:00', subject: 'Software Engineering', code: 'CS-210', faculty: 'Dr. Simran Kaur', room: 'NAB-105', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_11', branch: 'CSE', semester: '4', section: 'A', day: 'Wednesday', time: '14:00 - 16:00', subject: 'DBMS Practical Lab', code: 'CS-254', faculty: 'Prof. Meera Kapoor', room: 'CC-Lab 3', kind: 'Lab', status: 'Rescheduled', note: 'Moved to Thu 4:00 PM' },

    { id: 'sch_12', branch: 'CSE', semester: '4', section: 'A', day: 'Thursday', time: '09:00 - 10:00', subject: 'Data Structures & Algorithms', code: 'CS-204', faculty: 'Dr. Rajesh Sharma', room: 'NAB-204', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_13', branch: 'CSE', semester: '4', section: 'A', day: 'Thursday', time: '10:00 - 11:00', subject: 'Database Management Systems', code: 'CS-208', faculty: 'Prof. Meera Kapoor', room: 'NAB-103', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_14', branch: 'CSE', semester: '4', section: 'A', day: 'Thursday', time: '11:00 - 12:00', subject: 'Discrete Mathematics', code: 'MA-202', faculty: 'Dr. Amit Bansal', room: 'L-101', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_15', branch: 'CSE', semester: '4', section: 'A', day: 'Thursday', time: '16:00 - 18:00', subject: 'DBMS Practical Lab', code: 'CS-254', faculty: 'Prof. Meera Kapoor', room: 'CC-Lab 3', kind: 'Lab', status: 'Rescheduled', note: 'Compensatory slot for Batch A2' },

    { id: 'sch_16', branch: 'CSE', semester: '4', section: 'A', day: 'Friday', time: '09:00 - 10:00', subject: 'Software Engineering', code: 'CS-210', faculty: 'Dr. Simran Kaur', room: 'NAB-105', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_17', branch: 'CSE', semester: '4', section: 'A', day: 'Friday', time: '10:00 - 11:00', subject: 'Operating Systems', code: 'CS-202', faculty: 'Dr. Neha Gupta', room: 'L-101', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_18', branch: 'CSE', semester: '4', section: 'A', day: 'Friday', time: '11:00 - 12:00', subject: 'Design Thinking Seminar', code: 'HS-201', faculty: 'Prof. Divya Arora', room: 'Centenary Hall Annex', kind: 'Lecture', status: 'Scheduled', note: '' },

    // ECE Sem 4A
    { id: 'sch_19', branch: 'ECE', semester: '4', section: 'A', day: 'Monday', time: '09:00 - 10:00', subject: 'Analog Electronics', code: 'EC-202', faculty: 'Dr. Harpreet Singh', room: 'E-102', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_20', branch: 'ECE', semester: '4', section: 'A', day: 'Monday', time: '12:00 - 13:00', subject: 'Signals & Systems', code: 'EC-204', faculty: 'Prof. Ananya Verma', room: 'E-201', kind: 'Lecture', status: 'Cancelled', note: 'Department committee meeting' },
    { id: 'sch_21', branch: 'ECE', semester: '4', section: 'A', day: 'Monday', time: '14:00 - 16:00', subject: 'VLSI & Digital Circuits Lab', code: 'EC-252', faculty: 'Prof. Ananya Verma', room: 'ECE Lab-2', kind: 'Lab', status: 'Scheduled', note: '' },
    { id: 'sch_22', branch: 'ECE', semester: '4', section: 'A', day: 'Tuesday', time: '10:00 - 11:00', subject: 'Electromagnetic Theory', code: 'EC-206', faculty: 'Dr. K. S. Gill', room: 'E-105', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_23', branch: 'ECE', semester: '4', section: 'A', day: 'Wednesday', time: '11:00 - 12:00', subject: 'Microprocessors', code: 'EC-208', faculty: 'Dr. Ritu Sharma', room: 'E-203', kind: 'Lecture', status: 'Room Changed', note: 'Moved from E-104 to E-203' },
    { id: 'sch_24', branch: 'ECE', semester: '4', section: 'A', day: 'Thursday', time: '09:00 - 10:00', subject: 'Signals & Systems', code: 'EC-204', faculty: 'Prof. Ananya Verma', room: 'E-201', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_25', branch: 'ECE', semester: '4', section: 'A', day: 'Friday', time: '15:00 - 16:00', subject: 'Signals & Systems', code: 'EC-204', faculty: 'Prof. Ananya Verma', room: 'E-201', kind: 'Extra Class', status: 'Extra Class', note: 'Compensatory for Mon lecture' },

    // ME Sem 4B
    { id: 'sch_26', branch: 'ME', semester: '4', section: 'B', day: 'Monday', time: '09:00 - 10:00', subject: 'Fluid Mechanics', code: 'ME-202', faculty: 'Dr. S. K. Jindal', room: 'M-101', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_27', branch: 'ME', semester: '4', section: 'B', day: 'Monday', time: '11:00 - 12:00', subject: 'Thermodynamics II', code: 'ME-204', faculty: 'Prof. R. P. Grover', room: 'M-104', kind: 'Lecture', status: 'Scheduled', note: '' },
    { id: 'sch_28', branch: 'ME', semester: '4', section: 'B', day: 'Tuesday', time: '14:00 - 16:00', subject: 'CAD / CAM Lab', code: 'ME-252', faculty: 'Dr. P. Malhotra', room: 'Design Studio 1', kind: 'Lab', status: 'Scheduled', note: '' },
    { id: 'sch_29', branch: 'ME', semester: '4', section: 'B', day: 'Thursday', time: '10:00 - 11:00', subject: 'Kinematics of Machines', code: 'ME-206', faculty: 'Dr. Manpreet Kaur', room: 'M-202', kind: 'Lecture', status: 'Scheduled', note: '' },
  ];

  const notifications = [
    {
      id: 'notif_1',
      title: 'Classroom Change · CS-204',
      message: 'Today’s 10:00 AM DSA lecture shifted from L-102 to NAB-204.',
      type: 'room_change',
      branch: 'CSE',
      semester: '4',
      section: 'A',
      createdAt: hoursAgo(1),
      readBy: [],
    },
    {
      id: 'notif_2',
      title: 'Lecture Cancelled · Signals & Systems',
      message: 'ECE 4A 12:00 PM lecture cancelled. Extra class scheduled Fri 3:00 PM.',
      type: 'cancelled',
      branch: 'ECE',
      semester: '4',
      section: 'A',
      createdAt: hoursAgo(2),
      readBy: [],
    },
    {
      id: 'notif_3',
      title: 'Assignment 3 Due Soon · OS',
      message: 'Submit CPU scheduling simulator before the deadline.',
      type: 'deadline',
      branch: 'CSE',
      semester: '4',
      section: 'A',
      createdAt: hoursAgo(4),
      readBy: [],
    },
    {
      id: 'notif_4',
      title: 'PEC RoboWars Registrations Live',
      message: 'Team slots closing in 5 days. Arena hosted at Centenary Hall.',
      type: 'event',
      branch: 'ALL',
      semester: 'ALL',
      section: 'ALL',
      createdAt: hoursAgo(6),
      readBy: [],
    },
    {
      id: 'notif_5',
      title: 'DBMS Lab Rescheduled',
      message: 'Batch A2 practical moved to Thursday 4:00 PM in CC-Lab 3.',
      type: 'rescheduled',
      branch: 'CSE',
      semester: '4',
      section: 'A',
      createdAt: hoursAgo(5),
      readBy: [],
    },
  ];

  return { users, crAccessList, announcements, schedules, notifications };
}

function loadDb() {
  ensureDir(DATA_DIR);
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDatabase();
    saveDb(seed);
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function saveDb(db) {
  ensureDir(DATA_DIR);
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

module.exports = { loadDb, saveDb, DB_PATH };
