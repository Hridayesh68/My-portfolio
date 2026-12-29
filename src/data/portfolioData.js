export const PROFILE = {
  name: 'Hridayesh Deb Sarma',
  shortName: 'Hridayesh',
  tagline: 'CS ENGINEER · FULL STACK DEVELOPER · ML ENTHUSIAST · DATA ANALYST',
  availability: 'Available for Software Engineering, ML & Data Analytics Opportunities',
  bio: 'Computer Science & Engineering undergrad at Lovely Professional University (CGPA: 7.5) — crafting AI-powered web applications, machine learning inference pipelines, interactive Power BI dashboards, and real-time 3D/Unity experiences that turn raw data into real decisions.',
  highlights: [
    'Solved 200+ algorithmic problems across LeetCode, CodeChef, and HackerRank (5★ in Python & C++).',
    'Full-stack & ML builder shipping end-to-end apps with React, Next.js, Python, FastAPI, and Scikit-Learn.',
    'Interactive visual storyteller across Power BI analytics, Blender 3D assets, and Unity C# games.',
  ],
  heroStack: [
    'React & Next.js',
    'TypeScript',
    'Python & PyTorch',
    'Node.js & FastAPI',
    'Scikit-Learn',
    'Power BI & DAX',
    'Unity & C#',
    'Blender & Three.js',
  ],
  resumeUrl: '/GeneralCV-Hridayesh.pdf',
  email: 'hridayeshdebsarm6@gmail.com',
  phone: '+91 9064048182',
  phoneHref: 'tel:+919064048182',
  location: 'India · Open to Remote & Relocation',
  github: 'https://github.com/Hridayesh68',
  linkedin: 'https://www.linkedin.com/in/hridayesh-debsarma/',
  devto: 'https://dev.to/hridayesh_debsarma',
  leetcode: 'https://leetcode.com/u/hridayeshdebsarma6/',
  hackerrank: 'https://hackerrank.com/hridayeshdebsar1',
};

export const NAV_LINKS = [
  { id: 'home', label: 'HOME' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'games-models', label: 'GAMES & 3D' },
  { id: 'blog', label: 'BLOG' },
  { id: 'certificates', label: 'CERTIFICATES' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'experience', label: 'EXPERIENCE' },
  { id: 'achievements', label: 'ACHIEVEMENTS' },
  { id: 'contact', label: 'CONTACT' },
];

export const PROJECTS = [
  {
    id: 'ev-analysis',
    name: 'EV Analysis Dashboard',
    year: '2024',
    icon: 'bar-chart',
    discipline: 'DATA ANALYTICS · BUSINESS INTELLIGENCE',
    subtitle: 'Interactive Electric Vehicle Market & Adoption Intelligence · Power BI',
    summary: 'A full-featured analytics dashboard for EV adoption and performance data built in Power BI.',
    whatItDoes:
      'Models electric vehicle adoption trends across 50+ data attributes with interactive DAX KPI cards, manufacturer breakdowns, range distributions, and drill-through regional filters.',
    architecture:
      'Engineered an end-to-end Power Query ETL pipeline feeding a structured analytical model with custom DAX measures to track BEV vs. PHEV share, charging eligibility, and model-year growth.',
    outcome:
      'Turns raw multi-thousand-row vehicle registries into an interactive decision dashboard embedded live via Power BI.',
    image: '/assets/projects/EV analysis dashboard.jpg',
    repo: 'https://github.com/Hridayesh68/EV-analysis-dashboard-power-bi',
    demo: 'https://app.powerbi.com/reportEmbed?reportId=c63f9256-abc8-41ed-9b1f-0e77f8575242&autoAuth=true&ctid=e14e73eb-5251-4388-8d67-8f9f2e2d5a46',
    tags: ['Power BI', 'DAX', 'Power Query', 'Data Analysis'],
    metrics: [
      { label: 'Data Points', value: '50+ KPIs' },
      { label: 'Analytics Engine', value: 'Power BI + DAX' },
      { label: 'Exploration', value: 'Drill-Through' },
    ],
  },
  {
    id: 'placement-prediction',
    name: 'Placement Prediction',
    year: '2025',
    icon: 'brain',
    discipline: 'MACHINE LEARNING · PREDICTIVE WEB APP',
    subtitle: 'Campus Placement Probability & Readiness Predictor · Streamlit',
    summary: 'ML model and interactive web app predicting student placement chances with high accuracy.',
    whatItDoes:
      'Evaluates academic scores, technical skill indicators, internships, and backlogs through a trained classification pipeline to estimate campus placement likelihood in real time.',
    architecture:
      'Trained and validated supervised classification models in Python using Scikit-Learn, Pandas, and NumPy, wrapped in a responsive Streamlit interface for instant inference.',
    outcome:
      'Provides transparent, actionable placement predictions accessible directly in the browser.',
    image: '/assets/projects/placement_prediction.jpg',
    repo: 'https://github.com/Hridayesh68/Placement-prediction-app',
    demo: 'https://placement-prediction-app-mg6jqjlvvnkpwkuxk27nw8.streamlit.app/',
    tags: ['Python', 'Machine Learning', 'Scikit-Learn', 'Streamlit'],
    metrics: [
      { label: 'ML Stack', value: 'Scikit-Learn' },
      { label: 'Latency', value: 'Real-Time' },
      { label: 'Platform', value: 'Streamlit Cloud' },
    ],
  },
  {
    id: 'resume-analyzer',
    name: 'Resume Analyzer',
    year: '2025',
    icon: 'file-search',
    discipline: 'NLP · AI WEB APPLICATION',
    subtitle: 'Smart Resume Parsing & Job-Description Alignment Engine',
    summary: 'Smart NLP tool to parse, score, and analyze resumes against target job descriptions.',
    whatItDoes:
      'Parses uploaded resumes to extract technical skills, structure, and keyword coverage, comparing them against job descriptions to highlight missing competencies.',
    architecture:
      'Built with a clean React frontend paired with Python NLP text-matching workflows to evaluate ATS readiness and role fit.',
    outcome:
      'Helps candidates iterate rapidly on resume content with clear match diagnostics.',
    image: '/assets/projects/resume_analyzer.jpg',
    repo: 'https://github.com/Hridayesh68',
    demo: 'https://resume-analyzer-three-beige.vercel.app/',
    tags: ['NLP', 'React', 'Python', 'AI Tooling'],
    metrics: [
      { label: 'Core Capability', value: 'NLP Parsing' },
      { label: 'Frontend', value: 'React SPA' },
      { label: 'Deployment', value: 'Vercel' },
    ],
  },
  {
    id: 'flight-route-optimizer',
    name: 'Flight Route Optimizer',
    year: '2025',
    icon: 'route',
    discipline: 'ALGORITHMS · GEOSPATIAL VISUALIZATION',
    subtitle: 'Dijkstra Graph-Based Multi-Criteria Flight Path Calculator',
    summary:
      "Interactive tool that calculates optimal flight paths based on distance and price using Dijkstra's algorithm.",
    whatItDoes:
      'Computes shortest-distance and lowest-cost multi-hop flight itineraries across an airport network graph and renders active routes dynamically on an interactive Leaflet map.',
    architecture:
      "Implemented priority-queue Dijkstra's shortest-path traversal in JavaScript integrated with React state controls and Leaflet geospatial map layers.",
    outcome:
      'Demonstrates applied graph theory in a snappy, interactive travel-planning interface.',
    image: '/assets/projects/flight route optimizer.png',
    repo: 'https://github.com/Hridayesh68/Flight-Optimizer-DSA',
    demo: 'https://flight-route-optimizer-ten.vercel.app/',
    tags: ['React', 'Algorithms', "Dijkstra's", 'Leaflet'],
    metrics: [
      { label: 'Algorithm', value: 'Dijkstra' },
      { label: 'Optimization', value: 'Price & Miles' },
      { label: 'Map Engine', value: 'Leaflet' },
    ],
  },
  {
    id: 'organizo',
    name: 'Organizo',
    year: '2025',
    icon: 'check-square',
    discipline: 'FULL-STACK UI · DSA WORKFLOWS',
    subtitle: 'Modern Task Management & Team Productivity Web Application',
    summary:
      'Modern task management app featuring a clean UI for organizing daily workflows and team collaborations.',
    whatItDoes:
      'Streamlines personal and team task tracking with status categorization, priority ordering, and responsive board views.',
    architecture:
      'Crafted with React and Tailwind CSS, applying core Data Structures & Algorithms concepts to optimize task filtering, sorting, and state updates.',
    outcome:
      'Delivered a fast, distraction-free productivity workspace deployed on Vercel.',
    image: '/assets/projects/organizo.png',
    repo: 'https://github.com/Hridayesh68/Taskmanagement-web-app',
    demo: 'https://taskmanagement-web-app.vercel.app/',
    tags: ['React', 'Tailwind CSS', 'DSA', 'Productivity'],
    metrics: [
      { label: 'Interface', value: 'React + Tailwind' },
      { label: 'Architecture', value: 'DSA Backed' },
      { label: 'Hosting', value: 'Vercel' },
    ],
  },
];

export const GAMES = [
  {
    id: 'steel-reclaimer',
    name: 'Steel Reclaimer',
    platformBadge: 'Unity WebGL',
    description:
      'Navigate hazardous post-apocalyptic metal corridors in this sci-fi retro survival platformer. Run, gun, dodge, and reclaim critical core components.',
    coverImage: '/assets/Games/Steel_reclaimer1.png',
    secondaryImage: '/assets/Games/Steel_reclaimer2.png',
    tags: ['Unity', 'C#', 'Retro', 'Sci-Fi', 'WebGL'],
    links: [
      { label: 'Play Live (itch.io)', url: 'https://hridayesh68.itch.io/steel-reclaimer', primary: true },
      { label: 'GitHub Repo', url: 'https://github.com/Hridayesh68/STEEL-RECLAIMER', primary: false },
    ],
  },
  {
    id: 'flappy-fish',
    name: 'Flappy Fish',
    platformBadge: 'PC & Android',
    description:
      'An aquatic, physics-based casual game where you guide Flappy Fish through marine currents. Dodge obstacles and navigate dangerous ocean caverns.',
    coverImage: '/assets/Games/Flappy_fish.jpg',
    secondaryImage: null,
    tags: ['Unity', 'C#', 'Arcade', 'Physics', 'Cross-Platform'],
    links: [
      {
        label: 'PC Build (.exe)',
        url: 'https://github.com/Hridayesh68/Flappy-bird-game-unity/blob/main/build%20windows/Flappy%20bird.exe',
        primary: true,
      },
      {
        label: 'Android APK',
        url: 'https://github.com/Hridayesh68/Flappy-bird-game-unity/blob/9dcf09a2b61b5c525fdc6cc57a9c189ae80d17ae/android%20build/Flappyfish.apk',
        primary: false,
      },
      {
        label: 'Source Code',
        url: 'https://github.com/Hridayesh68/Flappy-bird-game-unity',
        primary: false,
      },
    ],
  },
];

export const MODELS_3D = [
  {
    id: 'pirate-ship',
    name: 'Pirate Ship (36-Frame Turntable)',
    tool: 'Blender · 3D Animation',
    description: 'Animated 36-frame render sequence of a stylized pirate vessel with full lighting and rigging.',
    image: '/assets/3d models/pirate ship/0000.png',
    sequencePath: '/assets/3d models/pirate ship',
    frames: 36,
  },
  {
    id: 'glass-perfume',
    name: 'Glass & Perfume',
    tool: 'Blender · Cycles PBR',
    description: 'Photorealistic caustic glass refraction and studio product lighting study.',
    image: '/assets/3d models/glass and perfume render.png',
  },
  {
    id: 'handgun',
    name: 'Tactical Handgun',
    tool: 'Blender · Game-Ready Asset',
    description: 'Hard-surface modeled, UV-unwrapped, PBR-textured weapon asset optimized for game engines.',
    image: '/assets/3d models/handgun.png',
  },
  {
    id: 'low-poly-world',
    name: 'Low Poly World',
    tool: 'Blender · Environment Art',
    description: 'Stylized low-poly floating diorama environment with atmospheric lighting.',
    image: '/assets/3d models/low poly world.jpg',
  },
  {
    id: 'sports-car',
    name: 'Sports Car',
    tool: 'Blender · Automotive Render',
    description: 'High-gloss automotive surface modeling and studio visualization.',
    image: '/assets/3d models/sportscar.jpg',
  },
];

export const CERTIFICATES = [
  {
    id: 'cert-dsa',
    title: 'Mastering Data Structures & Algorithms',
    issuer: 'Lovely Professional University',
    date: 'Jul 2025',
    category: 'DSA & Core CS',
    image: '/assets/certificates/Mastering DSA.png',
    link: 'https://drive.google.com/file/d/19cUZg4e1Gd2sHRkSYMwDrRXpQoH8VZcG/view?usp=sharing',
  },
  {
    id: 'cert-nptel-cloud',
    title: 'Cloud Computing',
    issuer: 'NPTEL (IIT)',
    date: '2024',
    category: 'Cloud Infrastructure',
    image: '/assets/certificates/Cloud_computing.png',
    link: 'https://drive.google.com/file/d/1_9oPMONZ7iU4BtZbqNoBeF0d69CfWVh0/view?usp=sharing',
  },
  {
    id: 'cert-google-net',
    title: 'The Bits and Bytes of Computer Networking',
    issuer: 'Google · Coursera',
    date: '2024',
    category: 'Networking',
    image: '/assets/certificates/bits and bytes google.jpg',
    link: 'https://www.coursera.org/account/accomplishments/certificate/DW2JYIVN4YKJ',
  },
  {
    id: 'cert-ibm',
    title: 'IBM Professional Certification',
    issuer: 'IBM · Coursera',
    date: '2024',
    category: 'Software & Cloud',
    image: '/assets/certificates/ibm.jpg',
    link: 'https://www.coursera.org/account/accomplishments/certificate/4N0LTGVYRUHT',
  },
  {
    id: 'cert-freecodecamp',
    title: 'FreeCodeCamp Developer Certification',
    issuer: 'freeCodeCamp',
    date: '2024',
    category: 'Web Engineering',
    image: '/assets/certificates/freecode camp.png',
    link: 'https://drive.google.com/file/d/1Wkzg2AwOVRt4JTNFtVniQWA2KydSJK7T/view?usp=sharing',
  },
  {
    id: 'cert-mba',
    title: 'MBA & Business Foundations Certificate',
    issuer: 'Management Certification',
    date: '2024',
    category: 'Strategy & Product',
    image: '/assets/certificates/certificate mba.png',
    link: 'https://drive.google.com/file/d/1TFcQsbhKjdjcG_l7bREtfajAwh41_Itw/view?usp=sharing',
  },
];

export const SKILL_CATEGORIES = [
  {
    id: 'languages',
    title: 'Programming Languages',
    items: ['JavaScript', 'TypeScript', 'Python', 'C++', 'Java', 'C#'],
  },
  {
    id: 'frontend-web',
    title: 'Frontend & Motion UI',
    items: ['React.js', 'Next.js', 'Tailwind CSS', 'HTML5', 'CSS3', 'Three.js', 'GSAP', 'Framer Motion', 'Vite'],
  },
  {
    id: 'backend-ml',
    title: 'Backend, AI & Data Science',
    items: ['Node.js', 'Express.js', 'FastAPI', 'PyTorch', 'Scikit-Learn', 'NumPy', 'Pandas', 'Seaborn'],
  },
  {
    id: 'databases-bi',
    title: 'Databases & Analytics',
    items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Power BI', 'DAX', 'Excel'],
  },
  {
    id: 'tools-engines',
    title: 'Engines, 3D & Cloud Tools',
    items: ['Unity', 'Blender', 'Docker', 'Android Studio', 'Firebase', 'Vercel', 'AWS'],
  },
  {
    id: 'os-soft',
    title: 'Systems & Core Strengths',
    items: [
      'Linux',
      'Ubuntu',
      'Windows',
      'Android',
      'Problem Solving',
      'Team Leadership',
      'Communication',
      'Adaptability',
    ],
  },
];

export const INTERESTS = [
  '3D Web Development',
  'Machine Learning Pipelines',
  'Game Design',
  'UI/UX Design Systems',
  'Open Source',
  'Competitive Programming',
];

export const PLATFORMS = [
  { name: 'GitHub', handle: '@Hridayesh68', url: 'https://github.com/Hridayesh68' },
  { name: 'LeetCode', handle: '@hridayeshdebsarma6', url: 'https://leetcode.com/u/hridayeshdebsarma6/' },
  { name: 'HackerRank', handle: '@hridayeshdebsar1', url: 'https://hackerrank.com/hridayeshdebsar1' },
  { name: 'LinkedIn', handle: '/in/hridayesh-debsarma', url: 'https://www.linkedin.com/in/hridayesh-debsarma/' },
  { name: 'Dev.to', handle: '@hridayesh_debsarma', url: 'https://dev.to/hridayesh_debsarma' },
  { name: 'Vercel', handle: 'Deployments', url: 'https://vercel.com/' },
  { name: 'Render', handle: 'Cloud Services', url: 'https://render.com' },
  { name: 'VS Code', handle: 'Primary Editor', url: 'https://code.visualstudio.com/' },
];

export const EXPERIENCE_TIMELINE = [
  {
    id: 'exp-fullstack',
    period: '2026 — PRESENT',
    role: 'Full Stack Architecture',
    organization: 'Independent Engineering & Cloud Deployments',
    metric: '3+ Apps Deployed',
    description:
      'Designing and deploying production-grade full-stack applications with Next.js, React, Node.js, and cloud infrastructure with a strong focus on 60fps UI performance, scalability, and clean architecture.',
    tags: ['Next.js', 'Node.js', 'AWS', 'Microservices'],
  },
  {
    id: 'exp-dsa-training',
    period: 'MAY 2025 — JUL 2025',
    role: 'Summer Training — Mastering DSA (Internship)',
    organization: 'Lovely Professional University · Certified Training',
    metric: 'Certified',
    description:
      'Engineered a task-management web application applying core Data Structures & Algorithms (arrays, stacks, queues, linked lists, trees, graphs, sorting, and searching) to optimize task handling and responsiveness.',
    tags: ['React', 'Node.js', 'Data Structures', 'Algorithms'],
  },
  {
    id: 'exp-webgl',
    period: '2025',
    role: 'Advanced Frontend, 3D & Game Engineering',
    organization: 'WebGL, Unity & Blender Projects',
    metric: '5+ Interactive Builds',
    description:
      'Built WebGL/Three.js 3D web experiences, shipped Unity C# games (Steel Reclaimer & Flappy Fish), and modeled PBR-textured 3D assets and turntable animations in Blender.',
    tags: ['Three.js', 'WebGL', 'Unity', 'C#', 'Blender'],
  },
  {
    id: 'exp-backend',
    period: '2024',
    role: 'Backend Engineering & Predictive Analytics',
    organization: 'REST APIs, Databases & Power BI',
    metric: '50+ BI KPIs · REST APIs',
    description:
      'Built Express.js REST APIs, relational MySQL schemas, Scikit-Learn ML inference pipelines, and interactive Power BI dashboards with DAX measures and drill-through EV market reports.',
    tags: ['Express.js', 'MySQL', 'Python', 'Scikit-Learn', 'Power BI', 'DAX'],
  },
  {
    id: 'exp-foundations',
    period: '2023',
    role: 'CS Foundations & Competitive Programming',
    organization: 'LeetCode, HackerRank & CodeChef',
    metric: '200+ Solved · 5★ HackerRank',
    description:
      'Established rigorous foundations in Data Structures, Algorithms, and Object-Oriented Programming, earning 5-star ratings in Python and C++ on HackerRank.',
    tags: ['C++', 'Java', 'Python', 'DSA', 'OOP'],
  },
];

export const SPECIALIZATIONS = [
  {
    title: 'Game Development',
    tag: 'Unity · C#',
    highlight: 'Real-Time Physics',
    description:
      'Real-time 2D/3D simulations, physics systems, scene management, and gameplay scripting in Unity Engine (WebGL, Windows PC, and Android builds).',
  },
  {
    title: '3D Modeling & Rendering',
    tag: 'Blender · glTF',
    highlight: 'PBR Materials',
    description:
      'Hard-surface & stylized 3D modeling, UV unwrapping, PBR material authoring, caustic glass studies, and 36-frame turntable sequences.',
  },
  {
    title: 'Data Analytics & BI',
    tag: 'Power BI · DAX',
    highlight: 'KPI Dashboards',
    description:
      'Power Query ETL pipelines, custom DAX measures, KPI cards, and interactive drill-through reports uncovering trends across multi-dimensional datasets.',
  },
];

export const EDUCATION = [
  {
    id: 'edu-lpu',
    degree: 'B.Tech — Computer Science and Engineering',
    institution: 'Lovely Professional University',
    location: 'Punjab, India',
    period: 'Aug 2023 — Present',
    score: 'CGPA: 7.5',
  },
  {
    id: 'edu-xii',
    degree: 'Intermediate (Class XII)',
    institution: 'Kendriya Vidyalaya, Cooch Behar',
    location: 'Cooch Behar, West Bengal',
    period: 'Apr 2020 — Mar 2022',
    score: 'Percentage: 72%',
  },
  {
    id: 'edu-x',
    degree: 'Matriculation (Class X)',
    institution: 'Kendriya Vidyalaya, Cooch Behar',
    location: 'Cooch Behar, West Bengal',
    period: 'Apr 2018 — Mar 2020',
    score: 'Percentage: 95%',
  },
];

export const HACKERRANK_PROFILE = {
  username: 'hridayeshdebsar1',
  profileUrl: 'https://hackerrank.com/hridayeshdebsar1',
  badgeUrl: 'https://hackerrank-badges.vercel.app/hridayeshdebsar1',
  rating: '5★ Python & C++',
  verifiedSkills: ['Problem Solving', 'C++', 'Java', 'Python'],
  certifications: ['JavaScript (Basic)', 'Problem Solving (Basic)', 'React (Basic)'],
};
