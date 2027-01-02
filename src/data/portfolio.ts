export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  tagline: string;
  accent: string;
  description: string;
  problem: string;
  solution: string;
  capabilities?: string[];
  technologies: string[];
  roleNote: string;
  context?: string;
  github: string;
  liveDemo?: string;
}

export const PORTFOLIO_DATA = {
  identity: {
    name: 'Pavan Gowda S',
    firstName: 'PAVAN',
    lastName: 'GOWDA',
    initial: 'P',
    headline: 'Developer. Builder. Innovator.',
    tagline: "Build useful things. Explore what's possible.",
    summary:
      'Computer Science undergraduate interested in artificial intelligence, software development, and building useful technology products.',
    availability: 'Hackathons, collaborations and internships.',
    location: 'Bengaluru, India',
    institution: 'RNSIT, Bengaluru',
    photo: '/pavan.jpg',
  },

  about: {
    intro:
      "I'm a Computer Science undergraduate at RNSIT, interested in artificial intelligence, software development, and product building. I enjoy experimenting with emerging technologies, learning by building, and turning ideas into functional products that solve real-world problems.",
    highlights: [
      {
        badge: 'WINNER',
        title: 'Best Use of BAND',
        detail: 'Won at the Agent-to-Agent Hackathon (2026).',
      },
      {
        badge: 'TOP 10',
        title: 'AI House Bengaluru Builders 2026',
        detail: 'Selected among the Top 10 AI builders.',
      },
      {
        badge: 'TOP 10',
        title: 'Kodicon 6.0',
        detail: 'Secured a Top 10 position among 200+ teams.',
      },
    ],
    lookingFor: [
      'Hackathons and competitive building opportunities.',
      'Collaborations with developers and founders.',
      'Internship opportunities in AI and software development.',
    ],
  },

  projects: [
    {
      id: 'bolo-dukaan',
      index: '01',
      title: 'Bolo Dukaan',
      tagline: 'AI-powered restaurant & supermarket platform',
      accent: '#d2ff00',
      description:
        'An AI-powered restaurant and supermarket management platform designed to improve ordering and business operations through voice interaction, digital ordering, and AI assistance.',
      problem:
        'Traditional restaurant ordering can involve manual processes, communication delays, and inefficient customer experiences.',
      solution:
        'Bolo Dukaan combines QR-based ordering, multilingual voice interaction, AI assistance, live dashboards, and digital payments.',
      technologies: [
        'Python',
        'JavaScript',
        'HTML',
        'CSS',
        'Sarvam AI',
        'Google Gemini',
        'Cashfree',
        'Three.js',
      ],
      roleNote: 'Solo-built project — designed, engineered, and shipped independently.',
      context: 'Developed during the Cashfree × Sarvam Buildathon with Team NULL.',
      github: 'https://github.com/Pavan-Gowda-S/bolo-dukan',
      liveDemo: 'https://bolo-dukaan.onrender.com/',
    },
    {
      id: 'third-eye',
      index: '02',
      title: 'Third Eye Pro Max',
      tagline: 'Offline-first AI Android accessibility app',
      accent: '#22f3ff',
      description:
        'An AI-powered Android accessibility application designed to help visually impaired users understand and navigate their surroundings.',
      problem:
        'Visually impaired people face challenges identifying objects, understanding signs, recognizing currency, and navigating unfamiliar environments.',
      solution:
        'Third Eye uses on-device AI and computer vision to provide environmental awareness through voice guidance and spatial audio, with an emphasis on offline functionality.',
      capabilities: [
        'Object and obstacle awareness',
        'Indian currency recognition',
        'Sign reading in English, Hindi, and Kannada',
        'Drop-off and stair awareness',
        'Voice-assisted UPI workflows',
        'Fall detection and SOS functionality',
        'Object finder and memory features',
      ],
      technologies: [
        'Kotlin',
        'Android',
        'CameraX',
        'TensorFlow Lite',
        'Google ML Kit',
        'MediaPipe',
      ],
      roleNote: 'Solo-built project — designed, engineered, and shipped independently.',
      github: 'https://github.com/Pavan-Gowda-S/ThirdEye',
    },
    {
      id: 'opero-2',
      index: '03',
      title: 'OPERO 2.0',
      tagline: 'Multimodal AI desktop & browser assistant',
      accent: '#ff6a2b',
      description:
        'A multimodal AI desktop assistant combining voice interaction, visual understanding, browser automation, and desktop control.',
      problem:
        'Most AI assistants primarily provide information through conversations, leaving users to manually execute tasks across applications and websites.',
      solution:
        'OPERO aims to bridge this gap by combining voice, vision, browser automation, and desktop interaction to help users research, automate workflows, and generate reports while retaining human approval for sensitive actions.',
      capabilities: [
        'Real-time voice interaction',
        'Screen and camera understanding',
        'Desktop automation',
        'Browser-based research',
        'PDF report generation',
        'Assistance with online applications',
        'Human approval and safety controls',
      ],
      technologies: [
        'Python',
        'PyQt6',
        'Google Gemini Live',
        'TinyFish',
        'AssemblyAI',
        'Playwright',
        'Node.js',
      ],
      roleNote: 'Solo-built project — designed, engineered, and shipped independently.',
      github: 'https://github.com/Pavan-Gowda-S/Opero2',
    },
    {
      id: 'sabha',
      index: '04',
      title: 'Sabha',
      tagline: 'Browser-based 3D virtual collaboration space',
      accent: '#a78bfa',
      description:
        'A browser-based 3D virtual collaboration platform where users can meet, communicate, and interact in shared virtual environments.',
      problem:
        'Traditional video conferencing platforms can lack the spatial interaction and spontaneous collaboration found in physical environments.',
      solution:
        'Sabha creates an interactive 3D meeting environment with real-time communication and shared virtual spaces.',
      capabilities: [
        '3D interactive environments',
        'Real-time voice and video communication',
        'Screen sharing',
        'Peer-to-peer communication using WebRTC',
        'Adaptive graphics quality',
        'Responsive mobile controls',
      ],
      technologies: ['JavaScript', 'Three.js', 'WebGL', 'WebRTC', 'HTML', 'CSS'],
      roleNote: 'Solo-built project — designed, engineered, and shipped independently.',
      github: 'https://github.com/channallikrishnasai/sabha',
      liveDemo: 'https://sabha-obbr.onrender.com/',
    },
  ] satisfies ProjectItem[],

  skillGroups: [
    {
      category: 'Core & Approach',
      subtitle: 'What I focus on when building',
      items: [
        'AI-Powered Product Development',
        'Rapid Prototyping',
        'AI Model & API Integration',
        'Workflow Automation',
        'Computer Vision & Voice Apps',
        'Problem Solving',
        'Product Thinking',
        'Independent Project Building',
        'Technical Research',
        'Hackathon Collaboration',
        'AI-Assisted Development',
      ],
    },
    {
      category: 'Languages & Frameworks',
      subtitle: 'Technologies I have worked with',
      items: [
        'Python',
        'C',
        'Java',
        'JavaScript',
        'Kotlin',
        'Android',
        'Three.js',
        'PyQt6',
        'WebRTC',
        'TensorFlow Lite',
        'Playwright',
      ],
    },
    {
      category: 'AI, Dev & Creative Tools',
      subtitle: 'APIs, workflows & visual tooling',
      items: [
        'Google Gemini',
        'Sarvam AI',
        'AssemblyAI',
        'Git',
        'GitHub',
        'Docker',
        'Ollama',
        'Antigravity',
        'Claude Code',
        'Blender',
        'FFmpeg',
        'Canva',
      ],
    },
  ],

  experience: {
    organisation: 'HiDevs (Just GenAI, Inc.)',
    role: 'GenAI Developer Intern',
    duration: 'September 2026 – Present',
    bullets: [
      'Joined as a GenAI Developer Intern to gain hands-on experience in Generative AI.',
      'Exploring and working with real-world AI technologies and projects.',
      'Collaborating with the team and learning from experienced professionals.',
    ],
  },

  education: {
    institution: 'RNS Institute of Technology (RNSIT), Bengaluru',
    degree: 'Bachelor of Engineering (B.E.) in Computer Science and Engineering',
    duration: 'August 2025 – June 2029',
    bullets: [
      'Undergraduate student specialising in Computer Science and Engineering.',
      'Building foundations in programming, software development, and artificial intelligence.',
    ],
  },

  majorAchievements: [
    {
      badge: 'WINNER',
      title: 'Best Use of BAND',
      event: 'Agent-to-Agent Hackathon, 2026',
      points: [
        'Won the Best Use of BAND award.',
        'Participated in the hackathon with a teammate.',
      ],
      accent: '#d2ff00',
    },
    {
      badge: 'TOP 10',
      title: 'AI House Bengaluru Builders 2026',
      event: 'Grand Finale at Google Bengaluru',
      points: [
        'Selected among the Top 10 AI builders.',
        'Presented Gurion at the Grand Finale at Google Bengaluru.',
      ],
      accent: '#22f3ff',
    },
    {
      badge: 'TOP 10',
      title: 'Kodicon 6.0',
      event: '200+ Participating Teams',
      points: [
        'Team Xenoverse secured a Top 10 position among 200+ teams.',
        'Built RESQ, an Agentic Disaster Coordination platform.',
      ],
      accent: '#ff6a2b',
    },
  ],

  additionalHackathons: [
    {
      event: 'Cashfree × Sarvam Buildathon 2026',
      detail: 'Selected among 160 builders from 1,500+ applications; built Bolo Dukaan with Team NULL.',
    },
    {
      event: 'The Great Agent Hackathon',
      detail: 'Built SkillMesh, an AI-powered Freshservice assistant.',
    },
    {
      event: 'The Hive 2026',
      detail: 'Built Negobuy, an AI procurement and negotiation agent.',
    },
    {
      event: "HACK'KP 2026",
      detail: 'Presented ACPIA Nexus at Google Bengaluru.',
    },
    {
      event: 'Nasiko Build-A-Thon',
      detail: 'Built OPERO with a teammate.',
    },
  ],

  metrics: [
    { value: '3', label: 'Major Hackathon Recognitions' },
    { value: 'Top 10', label: 'In 3 Competitive Events' },
    { value: '1,500+', label: 'Applicants · Cashfree × Sarvam' },
    { value: '200+', label: 'Teams · Kodicon 6.0' },
  ],

  contact: {
    cta: "Have an idea or opportunity? Let's connect.",
    email: 'pg0061375@gmail.com',
    resume: 'https://drive.google.com/file/d/1LHslRgc-Vsyz9rKoGjPIK0lHK62xaRBS/view?usp=sharing',
    linkedin: 'https://www.linkedin.com/in/pavan-gowda-s-7a70a1378/',
    github: 'https://github.com/Pavan-Gowda-S',
    x: 'https://x.com/PavangowdaS0023',
  },
};
