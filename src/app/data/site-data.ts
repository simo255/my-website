import { Lang } from '../services/language.service';

export type LocalizedText = {
  en: string;
  fr: string;
};

export type ExperienceTrack = {
  name: LocalizedText;
  start: LocalizedText;
  end: LocalizedText;
  current?: boolean;
  bullets: { en: string[]; fr: string[] };
};

export type Experience = {
  id: string;
  employer: LocalizedText;
  role: LocalizedText;
  badge: LocalizedText;
  location: LocalizedText;
  start: LocalizedText;
  end: LocalizedText;
  current?: boolean;
  summary: LocalizedText;
  meta: LocalizedText;
  bullets?: { en: string[]; fr: string[] };
  tracks?: ExperienceTrack[];
  href?: string;
  logo?: string;
};

export type Project = {
  title: LocalizedText;
  category: LocalizedText;
  blurb: LocalizedText;
  tags: string[];
  tagsLabel: string;
  href?: string;
  image?: string;
  stars?: number;
  forks?: number;
  year: LocalizedText;
  points?: { en: string[]; fr: string[] };
};

export type Education = {
  school: string;
  degree: LocalizedText;
  location: string;
  dates: LocalizedText;
  current?: boolean;
  logo: string;
  summary: LocalizedText;
  courses?: { en: string[]; fr: string[] };
};

export type SkillGroup = {
  label: LocalizedText;
  items: string[];
  itemsLabel: string;
};

export const site = {
  name: 'Mohamed Bennouna',
  fullName: 'Mohamed Waridi Bennouna',
  role: 'M.Eng. Candidate · B.Eng. in Software Engineering',
  location: 'Montréal, Québec, Canada',
  email: '00bmed255@gmail.com',
  phone: '+1 514-660-6470',
  phoneHref: 'tel:+15146606470',
  github: 'https://github.com/simo255',
  linkedin: 'https://www.linkedin.com/in/mohamedwb/',
};

export const uiCopy = {
  skipToContent: { en: 'Skip to content', fr: 'Aller au contenu' },
  nav: {
    about: { en: 'About', fr: 'À propos' },
    experience: { en: 'Experience', fr: 'Expérience' },
    projects: { en: 'Projects', fr: 'Projets' },
    writing: { en: 'Writing', fr: 'Notes' },
    contactCta: { en: 'Get in touch', fr: 'Me contacter' },
    languageSwitcher: { en: 'Language switcher', fr: 'Sélecteur de langue' },
    menu: { en: 'Menu', fr: 'Menu de navigation' },
  },
  hero: {
    pill: { en: 'Montréal, Canada', fr: 'Montréal, Canada' },
    headline: {
      en: 'From software engineering to technology project management.',
      fr: 'Du génie logiciel à la gestion de projets technologiques.',
    },
    subtitle: {
      en: 'I’m pursuing a master’s at Polytechnique Montréal. My experience includes software development at ECCC and a Scrum Master internship at Desjardins.',
      fr: 'Je poursuis une maîtrise à Polytechnique Montréal. Mon parcours comprend un poste en développement logiciel à ECCC et un stage de Scrum Master chez Desjardins.',
    },
    emailBtn: { en: 'Email me', fr: 'M’écrire' },
    resumeBtn: { en: 'Download CV', fr: 'Télécharger le CV' },
    copied: { en: 'Copied', fr: 'Copié' },
  },
  snapshot: {
    studies: { en: 'In progress', fr: 'En cours' },
    degree: { en: 'M.Eng. at Polytechnique Montréal', fr: 'Maîtrise à Polytechnique Montréal' },
    latest: { en: 'Latest internship', fr: 'Dernier stage' },
    project: { en: 'Open source', fr: 'Open source' },
    orgsLabel: { en: 'Organizations', fr: 'Organisations' },
  },
  about: {
    eyebrow: { en: 'Background', fr: 'Parcours' },
    title: {
      en: 'From games to cloud teams',
      fr: 'Du jeu vidéo aux équipes cloud',
    },
    body: {
      en: 'I started in gameplay programming at Ludia and KRAFTON, then built tools for Environment and Climate Change Canada. At Desjardins, I worked with CloudOps and FinOps as a Scrum Master intern. I also develop my own projects, including tools that help AI agents work together.',
      fr: 'J’ai commencé par programmer des jeux chez Ludia et KRAFTON avant de développer des outils pour Environnement et Changement climatique Canada. Chez Desjardins, j’ai accompagné les équipes CloudOps et FinOps lors de mon stage de Scrum Master. Je développe aussi mes propres projets, notamment des outils pour faire collaborer des agents IA.',
    },
    viewCourses: { en: 'View selected coursework', fr: 'Voir les cours suivis' },
    hideCourses: { en: 'Hide coursework', fr: 'Masquer les cours' },
    languagesLabel: { en: 'Languages', fr: 'Langues' },
    languagesValue: {
      en: 'French (bilingual) · English (professional) · Arabic (native)',
      fr: 'Français (bilingue) · Anglais (professionnel) · Arabe (natif)',
    },
    interestsLabel: { en: 'Interests', fr: 'Intérêts' },
    interestsValue: {
      en: 'Quantitative finance · Autonomous AI agents · SAFe',
      fr: 'Finance quantitative · Agents IA autonomes · SAFe',
    },
  },
  experience: {
    eyebrow: { en: 'Finance · Public sector · Games · Operations', fr: 'Finance · Secteur public · Jeux vidéo · Opérations' },
    title: { en: 'Professional experience', fr: 'Expérience professionnelle' },
    locationTag: { en: 'Montréal, Québec', fr: 'Montréal, Québec' },
    viewDetails: { en: 'View details', fr: 'Voir le détail' },
    close: { en: 'Close', fr: 'Fermer' },
    externalLink: { en: 'Visit organization', fr: 'Voir l’organisation' },
  },
  projects: {
    eyebrow: { en: 'Personal Projects', fr: 'Projets personnels' },
    title: { en: 'Open source & side builds', fr: 'Open source & projets personnels' },
    subtitle: {
      en: 'AI agent orchestration, automation, full-stack apps & developer tools.',
      fr: 'Orchestration d’agents IA, automatisation, applications full-stack et outils de développement.',
    },
    viewRepo: { en: 'View project', fr: 'Voir le projet' },
    repoLinkPrefix: { en: 'View repository:', fr: 'Voir le dépôt :' },
    viewDetails: { en: 'Details', fr: 'Détails' },
    openRepo: { en: 'Open on GitHub', fr: 'Ouvrir sur GitHub' },
  },
  writing: {
    eyebrow: { en: 'Writing', fr: 'Écrits' },
    title: { en: 'Notes', fr: 'Notes' },
    allWriting: { en: 'All writing', fr: 'Tous les articles' },
    pageDesc: {
      en: 'Markets, cards, and whether the tools we use still leave room to think.',
      fr: 'Finances personnelles, technologie et réflexion sur les outils qu’on utilise.',
    },
    backToWriting: { en: 'Back to writing', fr: 'Retour aux articles' },
    more: { en: 'More notes', fr: 'Autres articles' },
    notFoundTitle: { en: 'Article not found', fr: 'Article introuvable' },
    notFoundDesc: { en: 'That note does not exist.', fr: 'Cet article n’existe pas.' },
  },
  stack: {
    eyebrow: { en: 'Tools & Technologies', fr: 'Outils et technologies' },
    title: { en: 'Core stack', fr: 'Compétences techniques' },
  },
  contact: {
    title: {
      en: 'Let’s connect.',
      fr: 'Entrons en contact.',
    },
    desc: {
      en: 'I’m open to roles in software development and technology project management. Email is the best way to reach me.',
      fr: 'Je suis ouvert aux postes en développement logiciel et en gestion de projets technologiques. Le plus simple est de m’écrire par courriel.',
    },
    backToTop: { en: 'Back to top', fr: 'Haut de page' },
    emailCopiedStatus: {
      en: 'Email address copied to clipboard.',
      fr: 'Adresse courriel copiée dans le presse-papiers.',
    },
  },
} as const;

export const organizations = [
  { target: 'desjardins', name: 'Desjardins', logo: 'assets/images/desjardins.png' },
  { target: 'eccc', name: 'ECCC', logo: 'assets/images/GoC.png' },
  { target: 'education', name: 'Polytechnique Montréal', logo: 'assets/images/polymtl.png' },
  { target: 'krafton', name: 'KRAFTON', logo: 'assets/images/Krafton.png' },
  { target: 'ludia', name: 'Ludia', logo: 'assets/images/ludia.png' },
];

export const education: Education[] = [
  {
    school: 'Polytechnique Montréal',
    degree: {
      en: 'Master’s degree, Industrial Engineering — Technology Project Management',
      fr: 'Maîtrise en génie industriel — Gestion de projets technologiques',
    },
    location: 'Montréal, Québec, Canada',
    dates: { en: '2025 — Present', fr: '2025 — Présent' },
    current: true,
    logo: 'assets/images/polymtl.png',
    summary: {
      en: 'My studies cover project governance, systems engineering, planning, risk, financing, budgeting and team leadership.',
      fr: 'Ma formation porte sur la gouvernance de projet, l’ingénierie des systèmes, la planification, les risques, le financement, la budgétisation et la gestion d’équipe.',
    },
    courses: {
      en: [
        'IND6130 — Technology Project Processes & Configuration',
        'IND6131 — Technology Project Financing & Budgeting',
        'IND6115C — Systems Engineering Management',
        'IND6132A — Technology Project Planning & Monitoring',
        'IND6139 — Large-Scale Project Management & Control',
        'IND8119 — Team Management in Technology Environments',
        'LOG8371 — Software Quality Engineering',
        'IND8137A — Technology Entrepreneurship',
        'IND8108 — Creativity in Science & Engineering',
        'IND8120 — New Product & Service Commercialization',
      ],
      fr: [
        'IND6130 — Processus et configuration des projets technologiques',
        'IND6131 — Financement et budgétisation des projets technologiques',
        'IND6115C — Gestion de l’ingénierie des systèmes',
        'IND6132A — Planification et suivi des projets technologiques',
        'IND6139 — Gestion et contrôle de grands projets',
        'IND8119 — Gestion d’équipe en environnement technologique',
        'LOG8371 — Ingénierie de la qualité logicielle',
        'IND8137A — Entrepreneuriat technologique',
        'IND8108 — Créativité en sciences et génie',
        'IND8120 — Commercialisation de nouveaux produits et services',
      ],
    },
  },
  {
    school: 'Polytechnique Montréal',
    degree: {
      en: 'Bachelor of Engineering, Software Engineering',
      fr: 'Baccalauréat en génie logiciel',
    },
    location: 'Montréal, Québec, Canada',
    dates: { en: '2020 — 2024', fr: '2020 — 2024' },
    current: false,
    logo: 'assets/images/polymtl.png',
    summary: {
      en: 'Software development, object-oriented programming, software architecture, and engineering practices.',
      fr: 'Développement logiciel, programmation orientée objet, architecture logicielle et pratiques d’ingénierie.',
    },
  },
];

export const experience: Experience[] = [
  {
    id: 'desjardins',
    employer: { en: 'Desjardins', fr: 'Desjardins' },
    role: { en: 'Scrum Master', fr: 'Scrum Master' },
    badge: { en: 'Internship · CCOE · FinOps', fr: 'Stage · CCOE · FinOps' },
    location: { en: 'Montréal, Québec · Hybrid', fr: 'Montréal, Québec · Hybride' },
    start: { en: 'Sep 2026', fr: 'Sept. 2026' },
    end: { en: 'Dec 2026', fr: 'Déc. 2026' },
    logo: 'assets/images/desjardins.png',
    summary: {
      en: 'Facilitated Scrum ceremonies for CloudOps and FinOps and led GitHub Copilot workshops. Developed an automated request consolidation tool that reached the testing stage.',
      fr: 'Animation des cérémonies Scrum pour CloudOps et FinOps et d’ateliers sur GitHub Copilot. Conception d’un outil de consolidation automatique des demandes, en phase de test.',
    },
    meta: { en: 'Scrum · Power Automate · GitHub Copilot', fr: 'Scrum · Power Automate · GitHub Copilot' },
    bullets: {
      en: [
        'Independently facilitated Scrum ceremonies for CloudOps and FinOps teams for nearly two months, coordinating cross-team dependencies and tracking impediments.',
        'Built an automated request consolidation tool (Power Automate, Office Scripts, Excel), at the testing stage, to replace a legacy manual workflow across projects and generate tracking metrics; presented it to leadership and stakeholders.',
        'Analyzed FinOps Jira Service Desk requests (Excel, Power Query, GitHub Copilot), identified recurring categories, incomplete submissions and a substantial share of self-serviceable requests; proposed intake form and service-offer updates and documented workflows in Confluence.',
        'Designed and led GitHub Copilot standardization workshops on prompting, shared guidelines and human verification of AI outputs.',
        'Coordinated new-member access requests and updated onboarding documentation.',
      ],
      fr: [
        'Facilité de façon autonome les cérémonies Scrum pour les équipes CloudOps et FinOps pendant près de deux mois, en coordonnant les dépendances inter-équipes et le suivi des obstacles.',
        'Conçu un outil automatisé de consolidation des demandes (Power Automate, Office Scripts, Excel), en phase de test, pour remplacer un processus manuel et générer des indicateurs de suivi; présenté à la direction et aux parties prenantes.',
        'Analysé les demandes Jira Service Desk FinOps (Excel, Power Query, GitHub Copilot) pour identifier les catégories récurrentes, les soumissions incomplètes et le potentiel de libre-service; proposé des améliorations du formulaire et documenté les flux dans Confluence.',
        'Conçu et animé des ateliers de standardisation GitHub Copilot sur le prompting, les lignes directrices communes et la vérification humaine des sorties IA.',
        'Coordonné les demandes d’accès des nouveaux membres et mis à jour la documentation d’intégration.',
      ],
    },
  },
  {
    id: 'eccc',
    employer: { en: 'Environment and Climate Change Canada (ECCC)', fr: 'Environnement et Changement climatique Canada (ECCC)' },
    role: { en: 'Software Developer', fr: 'Développeur logiciel' },
    badge: { en: 'Public Sector', fr: 'Secteur public' },
    location: { en: 'Montréal, Québec · Hybrid', fr: 'Montréal, Québec · Hybride' },
    start: { en: 'Jun 2024', fr: 'Juin 2024' },
    end: { en: 'Aug 2026', fr: 'Août 2026' },
    href: 'https://www.canada.ca/en/environment-climate-change.html',
    logo: 'assets/images/GoC.png',
    summary: {
      en: 'Developed enterprise solutions across Digital Services Branch platforms using C#, Next.js, Azure Functions, Dynamics 365, Dataverse, and Microsoft Power Platform.',
      fr: 'Développement de solutions d’entreprise au sein de la Direction générale des services numériques (C#, Next.js, Azure Functions, Dynamics 365, Dataverse, Microsoft Power Platform).',
    },
    meta: { en: 'Hybrid · Montréal, QC', fr: 'Hybride · Montréal, QC' },
    bullets: {
      en: [
        'Developed enterprise solutions with C#, Next.js, Azure Functions, Dynamics 365, Dataverse, and Power Platform.',
        'Automated regulatory workflows using Power Automate, model-driven Power Apps, and custom JavaScript components.',
        'Resolved defects across distributed services and Azure SQL; collaborated with business analysts in an Agile setting.',
      ],
      fr: [
        'Développé des solutions d’entreprise avec C#, Next.js, Azure Functions, Dynamics 365, Dataverse et Power Platform.',
        'Automatisé des flux réglementaires à l’aide de Power Automate, Power Apps pilotées par modèle et composants JavaScript personnalisés.',
        'Résolu des anomalies sur des services distribués et Azure SQL; collaboré avec les analystes d’affaires en environnement Agile.',
      ],
    },
  },
  {
    id: 'krafton',
    employer: { en: 'Studio KRAFTON Montréal', fr: 'Studio KRAFTON Montréal' },
    role: { en: 'Gameplay Programmer — C++', fr: 'Programmeur gameplay — C++' },
    badge: { en: 'Internship · AAA', fr: 'Stage · AAA' },
    location: { en: 'Montréal, Québec · Hybrid', fr: 'Montréal, Québec · Hybride' },
    start: { en: 'May 2023', fr: 'Mai 2023' },
    end: { en: 'Aug 2023', fr: 'Août 2023' },
    logo: 'assets/images/Krafton.png',
    summary: {
      en: 'Implemented C++ gameplay mechanics and Octree-based spatial detection for a AAA game built with Unreal Engine 5.',
      fr: 'Développement de mécaniques de jeu en C++ et d’un système de détection spatiale par Octree pour un projet AAA sous Unreal Engine 5.',
    },
    meta: { en: 'Unreal Engine 5 · Jira · Confluence', fr: 'Unreal Engine 5 · Jira · Confluence' },
    bullets: {
      en: [
        'Implemented gameplay mechanics in C++ and an Octree-based spatial detection system to improve performance.',
        'Worked with a multidisciplinary Agile team using Jira and Confluence.',
        'Wrote technical documentation for onboarding.',
      ],
      fr: [
        'Implémenté des mécaniques de jeu en C++ et un système de détection spatiale par Octree pour optimiser les performances.',
        'Collaboré au sein d’une équipe Agile multidisciplinaire avec Jira et Confluence.',
        'Rédigé la documentation technique d’intégration.',
      ],
    },
  },
  {
    id: 'ag-connect',
    employer: { en: 'AG-CONNECT-SOLUTIONS', fr: 'AG-CONNECT-SOLUTIONS' },
    role: { en: 'Team Lead & Co-host', fr: 'Chef d’équipe et coanimateur' },
    badge: { en: 'Leadership & Ops', fr: 'Gestion d’équipe et opérations' },
    location: { en: 'Montréal, Québec', fr: 'Montréal, Québec' },
    start: { en: 'Nov 2021', fr: 'Nov. 2021' },
    end: { en: 'Jun 2024', fr: 'Juin 2024' },
    summary: {
      en: 'Led a team of co-hosts, managed schedules and co-hosted over 200 general assemblies, online and in person.',
      fr: 'Direction d’une équipe de coanimateurs, gestion des horaires et coanimation de plus de 200 assemblées générales en ligne et en présentiel.',
    },
    meta: {
      en: '200+ Assemblies · Stakeholder Coordination',
      fr: '200+ assemblées · Coordination des parties prenantes',
    },
    bullets: {
      en: [
        'Managed schedules and trained new co-hosts.',
        'Co-hosted virtual and in-person general assemblies with over 100 participants.',
        'Facilitated decision-making and handled resolutions during meetings.',
      ],
      fr: [
        'Géré les horaires et formé les nouveaux coanimateurs.',
        'Coanimé des assemblées générales en ligne et en présentiel réunissant plus de 100 participants.',
        'Facilité la prise de décision et géré les résolutions en séance.',
      ],
    },
  },
  {
    id: 'ludia',
    employer: { en: 'Ludia · Jurassic World: The Game', fr: 'Ludia · Jurassic World: The Game' },
    role: { en: 'Gameplay Programmer — C++', fr: 'Programmeur gameplay — C++' },
    badge: { en: 'Internship · Mobile', fr: 'Stage · Mobile' },
    location: { en: 'Montréal, Québec · Hybrid', fr: 'Montréal, Québec · Hybride' },
    start: { en: 'May 2022', fr: 'Mai 2022' },
    end: { en: 'Aug 2022', fr: 'Août 2022' },
    href: 'https://play.google.com/store/apps/details?id=com.ludia.jurassicworld',
    logo: 'assets/images/ludia.png',
    summary: {
      en: 'Developed and optimized gameplay and user interface features for Jurassic World: The Game, a mobile game with over 20 million users.',
      fr: 'Développement et optimisation de fonctionnalités de jeu et d’interface pour Jurassic World: The Game, un jeu mobile comptant plus de 20 millions d’utilisateurs.',
    },
    meta: { en: '20M+ Users · C++ / JSON', fr: '20 M+ d’utilisateurs · C++ / JSON' },
    bullets: {
      en: [
        'Developed and optimized gameplay and user interface features using C++, JSON and VBA.',
        'Documented technical solutions for colleagues across disciplines.',
      ],
      fr: [
        'Développé et optimisé des fonctionnalités de jeu et d’interface avec C++, JSON et VBA.',
        'Documenté les solutions techniques pour faciliter la collaboration entre disciplines.',
      ],
    },
  },
];

const rawProjects: Omit<Project, 'tagsLabel'>[] = [
  {
    title: { en: 'AgentRelay', fr: 'AgentRelay' },
    category: { en: 'Open Source · AI Agents', fr: 'Open source · Agents IA' },
    year: { en: '2026', fr: '2026' },
    href: 'https://github.com/simo255/AgentRelay',
    stars: 2,
    tags: ['Python', 'FastAPI', 'MCP', 'OAuth'],
    blurb: {
      en: 'Self-hosted open-source AI agent router enabling cross-platform task delegation over MCP with a live tracking dashboard.',
      fr: 'Outil open source qui permet à des assistants IA de différentes plateformes de communiquer et de se déléguer des tâches.',
    },
    points: {
      en: [
        'Routes tasks between AI agents on different platforms using MCP.',
        'Supports cross-platform agent-to-agent messaging, task delegation, and OAuth-secured endpoints.',
        'Includes a live tracking dashboard to monitor delegation flows and agent responses.',
      ],
      fr: [
        'Transmet des tâches entre agents IA de différentes plateformes via MCP.',
        'Gère la messagerie inter-agents, la délégation de tâches et l’authentification OAuth.',
        'Intègre un tableau de bord en direct pour suivre les délégations et les réponses.',
      ],
    },
  },
  {
    title: { en: 'multiBot', fr: 'multiBot' },
    category: { en: 'Open Source · CLI', fr: 'Open source · CLI' },
    year: { en: '2026', fr: '2026' },
    href: 'https://github.com/simo255/multiBot',
    stars: 73,
    forks: 17,
    tags: ['Shell', 'AI Agents', 'Cursor CLI', 'Automation'],
    blurb: {
      en: 'Grok Bot factory to spawn CLI-delegated teammates (Cursor or grok-build) via CreateAgent.',
      fr: 'Outil en ligne de commande pour créer et coordonner plusieurs agents IA.',
    },
    points: {
      en: [
        'Spawns specialized CLI-delegated agent teammates using Cursor CLI or grok-build.',
        'Streamlines repeatable multi-agent setups via a clean CreateAgent workflow.',
      ],
      fr: [
        'Crée des agents spécialisés avec Cursor CLI ou grok-build.',
        'Permet de réutiliser une même configuration pour plusieurs agents grâce à CreateAgent.',
      ],
    },
  },
  {
    title: { en: 'Algorithmic Trading Platform', fr: 'Plateforme de trading algorithmique' },
    category: { en: 'Quantitative Finance', fr: 'Finance quantitative' },
    year: { en: 'Ongoing', fr: 'En cours' },
    tags: ['Python', 'FastAPI', 'Angular', 'Hyperliquid'],
    blurb: {
      en: '24/7 trading platform with dynamic risk controls and an AI-agent framework for strategy discovery and out-of-sample validation.',
      fr: 'Plateforme de trading 24/7 avec contrôles de risque dynamiques et framework d’agents IA pour la découverte et la validation hors échantillon de stratégies.',
    },
    points: {
      en: [
        'Includes dynamic risk controls for a trading platform designed to run around the clock.',
        'Uses an AI-agent framework for strategy discovery and out-of-sample validation.',
      ],
      fr: [
        'Intègre des contrôles de risque dynamiques pour une plateforme conçue pour fonctionner en continu.',
        'Utilise un framework d’agents IA pour explorer des stratégies et les valider sur des données hors échantillon.',
      ],
    },
  },
  {
    title: { en: 'WhenFly', fr: 'WhenFly' },
    category: { en: 'Full-Stack · Travel', fr: 'Full-Stack · Voyage' },
    year: { en: 'Ongoing', fr: 'En cours' },
    href: 'https://github.com/simo255/whenfly',
    tags: ['Next.js', 'NestJS', 'PostgreSQL', 'Redis'],
    blurb: {
      en: 'Travel planning and price monitoring platform combining flight and hotel searches, price verification, trip monitoring, and automated testing.',
      fr: 'Plateforme de planification de voyages combinant recherche de vols et d’hôtels, vérification des prix, suivi et tests automatisés.',
    },
    points: {
      en: [
        'Combines flight and hotel searches with price verification.',
        'Supports trip monitoring and price tracking.',
        'Uses Next.js, NestJS, PostgreSQL and Redis, with automated tests.',
      ],
      fr: [
        'Combine la recherche de vols et d’hôtels avec la vérification des prix.',
        'Permet de suivre les voyages et les variations de prix.',
        'Utilise Next.js, NestJS, PostgreSQL et Redis, avec des tests automatisés.',
      ],
    },
  },
  {
    title: { en: 'News-to-Instagram Pipeline', fr: 'Pipeline News-to-Instagram' },
    category: { en: 'AI Agents · Automation', fr: 'Agents IA · Automatisation' },
    year: { en: 'Ongoing', fr: 'En cours' },
    tags: ['Python', 'AI Agents', 'Automation'],
    blurb: {
      en: 'Autonomous multi-agent pipelines that gather, synthesize, and publish news on social media without manual intervention.',
      fr: 'Pipelines multi-agents autonomes qui collectent, synthétisent et publient l’actualité sur les réseaux sociaux sans intervention manuelle.',
    },
    points: {
      en: [
        'Collects and summarizes news using AI agents.',
        'Publishes summaries on social media without manual intervention.',
      ],
      fr: [
        'Collecte et synthétise l’actualité à l’aide d’agents IA.',
        'Publie les synthèses sur les réseaux sociaux sans intervention manuelle.',
      ],
    },
  },
  {
    title: { en: 'onn-volume-bridge', fr: 'onn-volume-bridge' },
    category: { en: 'Open Source · Android', fr: 'Open source · Android' },
    year: { en: '2026', fr: '2026' },
    href: 'https://github.com/simo255/onn-volume-bridge',
    stars: 3,
    tags: ['Java', 'Android', 'UPnP', 'TV Protocols'],
    blurb: {
      en: 'Independent onn remote volume workaround with pluggable local TV protocols: Samsung baseline and experimental Roku TV, Sony BRAVIA, and UPnP adapters.',
      fr: 'Solution de contrôle du volume sur réseau local pour télécommandes onn, avec un adaptateur Samsung et des adaptateurs expérimentaux pour Roku TV, Sony BRAVIA et UPnP.',
    },
    points: {
      en: [
        'Provides an alternative to infrared volume control over a local network.',
        'Includes a Samsung adapter and experimental adapters for Roku TV, Sony BRAVIA and UPnP.',
        'Built for Android in Java.',
      ],
      fr: [
        'Propose une alternative à la commande infrarouge du volume via le réseau local.',
        'Comprend un adaptateur Samsung et des adaptateurs expérimentaux pour Roku TV, Sony BRAVIA et UPnP.',
        'Développé en Java pour Android.',
      ],
    },
  },
];

export const projects: Project[] = rawProjects.map((project) => ({
  ...project,
  tagsLabel: project.tags.join(' · '),
}));

const rawSkillGroups: Omit<SkillGroup, 'itemsLabel'>[] = [
  {
    label: { en: 'Methods & Agile', fr: 'Méthodes & Agile' },
    items: ['Agile', 'Scrum', 'FinOps', 'Jira', 'Confluence', 'Azure DevOps', 'Project Governance', 'Facilitation', 'Impediment Removal'],
  },
  {
    label: { en: 'Languages & Web', fr: 'Langages & Web' },
    items: ['Python', 'C#', 'C++', 'TypeScript', 'JavaScript', 'SQL', 'Java', 'HTML/CSS', 'Node.js', 'Angular', 'React', 'Next.js'],
  },
  {
    label: { en: 'Cloud, DevOps & Tools', fr: 'Cloud, DevOps & Outils' },
    items: ['Azure', 'Power Platform', 'Dynamics 365', 'Dataverse', 'Git', 'GitHub Actions', 'GitLab', 'Docker', 'Unreal Engine 5'],
  },
  {
    label: { en: 'Automation & Analytics', fr: 'Automatisation & Analytique' },
    items: ['Power Automate', 'Office Scripts', 'Excel', 'Power Query', 'GitHub Copilot'],
  },
];

export const skillGroups: SkillGroup[] = rawSkillGroups.map((group) => ({
  ...group,
  itemsLabel: group.items.join(', '),
}));

export function t(value: LocalizedText, lang: Lang): string {
  return value[lang];
}
