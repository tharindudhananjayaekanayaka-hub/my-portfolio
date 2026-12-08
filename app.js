/* ==========================================================================
   THARINDU EKANAYAKA — INTERACTIVE PORTFOLIO CONTROLLER
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- 1. INTRO OVERLAY ---------- */
  const introOverlay = document.getElementById('introOverlay');
  const skipIntroBtn = document.getElementById('skipIntroBtn');

  function dismissIntro() {
    if (!introOverlay || introOverlay.classList.contains('is-hidden')) return;
    introOverlay.classList.add('is-hidden');
    try {
      sessionStorage.setItem('tharindu-intro-seen', '1');
    } catch (e) {}
  }

  if (introOverlay) {
    let seen = false;
    try {
      seen = sessionStorage.getItem('tharindu-intro-seen') === '1';
    } catch (e) {}

    if (seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      introOverlay.classList.add('is-hidden');
    } else {
      setTimeout(dismissIntro, 1650);
    }

    if (skipIntroBtn) {
      skipIntroBtn.addEventListener('click', dismissIntro);
    }
  }

  /* ---------- 2. TOAST HELPER ---------- */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  }

  /* ---------- 3. THEME TOGGLE (DARK / LIGHT) ---------- */
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeIcon = document.getElementById('themeIcon');
  const themeLabel = document.getElementById('themeLabel');
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeIcon) {
      themeIcon.className = theme === 'light' ? 'ti ti-sun' : 'ti ti-moon';
    }
    if (themeLabel) {
      themeLabel.textContent = theme === 'light' ? 'Light' : 'Dark';
    }
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'light' ? '#faf6f5' : '#0a0606');
    }
    try {
      localStorage.setItem('tharindu-theme', theme);
    } catch (e) {}
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(`Switched to ${next} theme`);
    });
  }

  /* ---------- 4. MOBILE MENU DRAWER ---------- */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', String(open));
      mobileDrawer.setAttribute('aria-hidden', String(!open));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('is-open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.setAttribute('aria-hidden', 'true');
      });
    });
  }

  /* ---------- 5. SCROLL PROGRESS, WATERMARK PARALLAX & HOW I BUILD LINE ---------- */
  const scrollProgress = document.getElementById('scrollProgress');
  const heroWatermark = document.getElementById('heroWatermark');
  const buildSection = document.getElementById('buildSection');
  const buildFill = document.getElementById('buildFill');
  const telemetryPill = document.querySelector('.telemetry-pill');
  const navLinks = Array.from(document.querySelectorAll('.nav-links .nav-link[href^="#"]'));
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${pct.toFixed(2)}%`;
    }

    if (telemetryPill) {
      telemetryPill.classList.toggle('is-visible', scrollTop > 320);
    }

    if (heroWatermark && scrollTop < 900) {
      heroWatermark.style.transform = `translateY(${(scrollTop * 0.14).toFixed(1)}px)`;
    }

    if (buildSection && buildFill) {
      const rect = buildSection.getBoundingClientRect();
      const viewH = window.innerHeight;
      const progress = (viewH * 0.65 - rect.top) / Math.max(1, rect.height * 0.78);
      const clamped = Math.min(1, Math.max(0, progress));
      buildFill.style.height = `${(clamped * 100).toFixed(1)}%`;
    }

    // Active nav highlight
    let currentId = '';
    for (const sec of observedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 160) currentId = sec.id;
    }
    navLinks.forEach((link) => {
      const match = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('is-active', match);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 6. SCROLL REVEAL OBSERVER ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 7. SUBTLE NEURAL NETWORK CANVAS IN HERO ---------- */
  const canvas = document.getElementById('neural-canvas');
  if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let nodes = [];
    const mouse = { x: -9999, y: -9999 };
    let rafId = null;

    function resizeCanvas() {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = canvas.width = parent.clientWidth;
      height = canvas.height = parent.clientHeight;
      const count = Math.min(46, Math.max(22, Math.floor(width / 32)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 1,
      }));
    }

    function drawNetwork() {
      if (document.hidden) {
        rafId = requestAnimationFrame(drawNetwork);
        return;
      }
      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const dotColor = isLight ? 'rgba(192, 18, 26, 0.32)' : 'rgba(229, 25, 35, 0.42)';
      const lineBase = isLight ? '192, 18, 26' : '255, 59, 68';

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * 0.16;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineBase}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        const mdx = n.x - mouse.x;
        const mdy = n.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 180) {
          const alpha = (1 - mdist / 180) * 0.28;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${lineBase}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(drawNetwork);
    }

    canvas.parentElement.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    canvas.parentElement.addEventListener('mouseleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    drawNetwork();
  }

  /* ---------- 8. PROJECT ARCHIVE FILTERING ---------- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const archiveItems = document.querySelectorAll('.archive-item');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => b.setAttribute('aria-checked', String(b === btn)));

      archiveItems.forEach((item) => {
        const cats = (item.getAttribute('data-categories') || '').split(/\s+/);
        const show = filter === 'all' || cats.includes(filter);
        item.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------- 9. PROJECT CASE STUDY MODAL ---------- */
  const PROJECTS = {
    eventcraft: {
      kicker: 'Flagship Multi-Agent Platform',
      title: 'EventCraft AI',
      summary:
        'An AI-powered event management platform unifying ASP.NET Core backend services, PostgreSQL persistence, cross-platform Flutter & React interfaces, and LangGraph-based multi-agent workflows.',
      arch: [
        'Flutter / React UI',
        'ASP.NET Core API',
        'PostgreSQL Store',
        'LangGraph Agents',
        'Budget & Vendor Optimizer',
      ],
      bullets: [
        'Contributed to an AI-powered event management platform combining ASP.NET Core backend services, PostgreSQL, cross-platform interfaces, and LangGraph multi-agent workflows.',
        'Worked on resource optimization concepts for budget-aware vendor recommendations and event planning based on customer requirements.',
        'Supported integration of AI-assisted planning with core event management workflows and application services.',
      ],
      tech: ['ASP.NET Core', 'C#', 'PostgreSQL', 'LangGraph', 'Flutter', 'React'],
    },
    swarm: {
      kicker: 'Multi-Agent GenAI System',
      title: 'Multi-Agent Research Swarm',
      summary:
        'A CrewAI multi-agent system built to automate end-to-end research, fact-checking, and structured report generation through collaborating specialized AI agents.',
      arch: [
        'Streamlit Query UI',
        'CrewAI Orchestrator',
        'Serper Web Search',
        'Groq LLaMA 3.3-70B',
        'Fact-Checked Report',
      ],
      bullets: [
        'Developed a multi-agent system using CrewAI to automate end-to-end research, fact-checking, and report generation through collaborating AI agents.',
        'Integrated Groq Cloud (LLaMA 3.3-70B), Serper API, and Streamlit to enable real-time data retrieval, high-speed inference, and an interactive UI for structured insight delivery.',
      ],
      tech: ['Python', 'CrewAI', 'Groq Cloud (LLaMA 3.3-70B)', 'Serper API', 'Streamlit'],
    },
    linkedin: {
      kicker: 'Real-Time Agentic RAG',
      title: 'LinkedIn AI Agents',
      summary:
        'A decoupled full-stack AI agent application orchestrating a Researcher, Writer, and Artist team grounded in live tech news from the past 7 days.',
      arch: [
        'React Frontend',
        'FastAPI Backend',
        'CrewAI (Researcher / Writer / Artist)',
        'Serper API (7-Day Live Search)',
        'Grounded Post Output',
      ],
      bullets: [
        'Multi-Agent Orchestration: Used CrewAI to manage a specialized team (Researcher, Writer, and Artist), with each part of a post handled by a dedicated AI agent.',
        'Real-Time Agentic RAG: Integrated Serper API for live web searches, reducing AI hallucinations by grounding every post in actual tech news from the past 7 days.',
        'Full-Stack Integration: Built a decoupled architecture connecting a high-performance FastAPI backend to a modern React frontend.',
      ],
      tech: ['Python', 'CrewAI', 'FastAPI', 'React', 'Serper API'],
    },
    medication: {
      kicker: 'IoT & Embedded Systems',
      title: 'Smart Medication Reminder System',
      summary:
        'A cost-effective Arduino and GSM hardware reminder system designed in a 4-member team to improve medication adherence with real-time alerts and SMS notifications.',
      arch: [
        'Schedule Input',
        'Arduino Controller',
        'LCD & Buzzer Alert',
        'GSM Module',
        'Real-Time SMS Notification',
      ],
      bullets: [
        'Designed and developed a medication reminder system using Arduino and a GSM module to deliver real-time alerts and SMS notifications for improved medication adherence.',
        'Implemented customizable scheduling, buzzer/LCD alerts, and GSM-based communication, enhancing system reliability and user interaction.',
        'Collaborated in a team of four to build a cost-effective IoT solution with hands-on hardware-software integration.',
      ],
      tech: ['Arduino', 'GSM Module', 'Embedded C/C++', 'LCD / Buzzer Hardware'],
    },
    unisync: {
      kicker: 'Academic Mobile Engineering · MERN',
      title: 'uniSync — Campus Collaboration App',
      summary:
        'Cross-platform mobile application streamlining campus academic workflows, student portfolios, and peer-to-peer collaboration.',
      arch: [
        'React Native Client',
        'Node.js + Express REST API',
        'MongoDB Database',
        'Student Portfolio Module',
      ],
      bullets: [
        'Developed a cross-platform mobile application to streamline campus academic workflows, student portfolios, and peer-to-peer collaboration.',
        'Implemented a Student Portfolio Module using the MERN stack, allowing students to showcase achievements, academic milestones, and project repositories.',
        'Designed and integrated secure, scalable RESTful APIs for efficient data retrieval, state management, and real-time backend updates.',
        'Used Git and GitHub for version control, managing branch merges within an agile development team.',
      ],
      tech: ['React Native', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'Git/GitHub'],
    },
    eventweb: {
      kicker: 'Academic Full-Stack Engineering · Java',
      title: 'Web-Based Event Planning System',
      summary:
        'Full-stack Java web system covering event booking, vendor coordination, financial tracking, and customer management with role-based access control.',
      arch: [
        'Thymeleaf + HTML/CSS UI',
        'Java Backend & RBAC',
        'Role-Specific Dashboards',
        'MSSQL Database',
      ],
      bullets: [
        'Developed a full-stack event planning system covering event booking, vendor coordination, financial tracking, and customer management with role-based access control.',
        'Implemented secure, role-specific dashboards and a responsive UI using Java, HTML, CSS, Thymeleaf, and MSSQL.',
        'Collaborated in a team of six to design, develop, and integrate scalable modules.',
      ],
      tech: ['Java', 'HTML', 'CSS', 'Thymeleaf', 'MSSQL'],
    },
  };

  const projectModal = document.getElementById('projectModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalKicker = document.getElementById('modalKicker');
  const modalTitle = document.getElementById('modalTitle');
  const modalSummary = document.getElementById('modalSummary');
  const modalArch = document.getElementById('modalArch');
  const modalBullets = document.getElementById('modalBullets');
  const modalTech = document.getElementById('modalTech');

  function openProjectModal(key) {
    const data = PROJECTS[key];
    if (!data || !projectModal) return;

    modalKicker.textContent = data.kicker;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;

    modalArch.innerHTML = '';
    data.arch.forEach((step, idx) => {
      const node = document.createElement('span');
      node.className = 'arch-node';
      const num = document.createElement('span');
      num.className = 'arch-step-num';
      num.textContent = String(idx + 1).padStart(2, '0');
      const label = document.createElement('span');
      label.textContent = step;
      node.appendChild(num);
      node.appendChild(label);
      modalArch.appendChild(node);
    });

    modalBullets.innerHTML = '';
    data.bullets.forEach((b) => {
      const li = document.createElement('li');
      li.textContent = b;
      modalBullets.appendChild(li);
    });

    modalTech.innerHTML = '';
    data.tech.forEach((t) => {
      const chip = document.createElement('span');
      chip.className = 'tech-chip';
      chip.textContent = t;
      modalTech.appendChild(chip);
    });

    projectModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.case-study-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      openProjectModal(btn.getAttribute('data-project'));
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProjectModal);
  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) closeProjectModal();
    });
  }

  /* ---------- 10. INTERACTIVE AI ASSISTANT ("Ask THARINDU_ai") ---------- */
  const aiFabBtn = document.getElementById('aiFabBtn');
  const heroAskAiBtn = document.getElementById('heroAskAiBtn');
  const aiDrawer = document.getElementById('aiDrawer');
  const aiCloseBtn = document.getElementById('aiCloseBtn');
  const aiMessages = document.getElementById('aiMessages');
  const aiForm = document.getElementById('aiForm');
  const aiInput = document.getElementById('aiInput');

  function toggleAiDrawer(forceOpen) {
    if (!aiDrawer) return;
    const isOpen = typeof forceOpen === 'boolean' ? forceOpen : !aiDrawer.classList.contains('is-open');
    aiDrawer.classList.toggle('is-open', isOpen);
    if (aiFabBtn) aiFabBtn.setAttribute('aria-expanded', String(isOpen));
    if (isOpen && aiInput) {
      setTimeout(() => aiInput.focus(), 180);
    }
  }

  function getGroundedAnswer(question) {
    const q = question.toLowerCase();

    if (q.includes('slt') || q.includes('intern') || q.includes('experience') || q.includes('work') || q.includes('election')) {
      return (
        'Tharindu works as an AI/ML Engineer Intern at Sri Lanka Telecom (SLT) Digital Lab in Colombo (Jul 2026 – Dec 2026), developing CNN Computer Vision models, BERT Transformer NLP solutions, and LangChain + Vector DB RAG pipelines. Previously, he served as an IT Support Assistant at the Election Commission of Sri Lanka (May 2024 – Oct 2024).'
      );
    }

    if (q.includes('eventcraft') || q.includes('project') || q.includes('swarm') || q.includes('linkedin') || q.includes('unisync') || q.includes('medication')) {
      return (
        'His key projects include: (1) EventCraft AI — LangGraph multi-agent event platform with ASP.NET Core, PostgreSQL, Flutter & React; (2) Multi-Agent Research Swarm — CrewAI + Groq LLaMA 3.3-70B + Serper + Streamlit; (3) LinkedIn AI Agents — CrewAI + FastAPI + React grounded in 7-day live search; (4) Smart Medication Reminder (Arduino + GSM); plus uniSync (React Native/MERN) and a Java/MSSQL Web Event Planning System.'
      );
    }

    if (q.includes('stack') || q.includes('skill') || q.includes('tech') || q.includes('genai') || q.includes('rag') || q.includes('python')) {
      return (
        'Core AI/ML stack: Python, TensorFlow, PyTorch, Scikit-learn, Keras, CNNs, BERT, LangChain, RAG & Vector Databases, CrewAI, LangGraph, and Groq LLaMA 3.3-70B. Engineering stack: FastAPI, ASP.NET Core, Spring Boot, Node/Express, React, Flutter, React Native, PostgreSQL, MongoDB, and AWS.'
      );
    }

    if (q.includes('cert') || q.includes('aws') || q.includes('microsoft') || q.includes('n8n') || q.includes('skyrek')) {
      return (
        'Tharindu holds 6 certifications: AWS ML Engineer Associate Curriculum Overview (Mar 2026), Skyrek AI & ML Certification (Feb 2026), SLIIT AI/ML Engineer Stage 1 (Jan 2026), Analytics Vidhya n8n Automation Guide (Dec 2025), Microsoft Introduction to GitHub (Nov 2025), and AWS Machine Learning Foundations Badge (Nov 2025).'
      );
    }

    if (q.includes('edu') || q.includes('sliit') || q.includes('degree') || q.includes('university') || q.includes('school') || q.includes('vidyartha')) {
      return (
        'He is pursuing a BSc (Hons) in Information Technology Specialising in Artificial Intelligence at SLIIT (Jul 2024 – 2028), following his G.C.E. Advanced Level at Vidyartha College, Kandy and an English Language Programme at British Way English Academy.'
      );
    }

    if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('hire') || q.includes('cv') || q.includes('github') || q.includes('linkedin')) {
      return (
        'You can reach Tharindu at tharindudhananjayaekanayaka@gmail.com or +94 75 137 9819, connect on LinkedIn (linkedin.com/in/tharindu-d-ekanayaka), explore his GitHub (tharindudhananjayaekanayaka-hub), or click "Download CV" in the header.'
      );
    }

    return (
      'Tharindu Dhananjaya Ekanayaka is an AI/ML Engineer & SLIIT AI undergraduate building CNNs, BERT NLP, LangChain RAG pipelines, and multi-agent LLM apps (CrewAI, LangGraph, FastAPI, React). Try asking about his SLT internship, EventCraft AI, tech stack, certifications, or contact details!'
    );
  }

  function appendChatMessage(text, isUser) {
    if (!aiMessages) return;
    const div = document.createElement('div');
    div.className = `ai-msg ${isUser ? 'is-user' : 'is-bot'}`;
    div.textContent = text;
    aiMessages.appendChild(div);
    aiMessages.scrollTop = aiMessages.scrollHeight;
  }

  function askAssistant(text) {
    const clean = text.trim();
    if (!clean) return;
    appendChatMessage(clean, true);
    setTimeout(() => {
      appendChatMessage(getGroundedAnswer(clean), false);
    }, 220);
  }

  if (aiFabBtn) aiFabBtn.addEventListener('click', () => toggleAiDrawer());
  if (heroAskAiBtn) heroAskAiBtn.addEventListener('click', () => toggleAiDrawer(true));
  if (aiCloseBtn) aiCloseBtn.addEventListener('click', () => toggleAiDrawer(false));

  if (aiForm) {
    aiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!aiInput) return;
      const q = aiInput.value;
      aiInput.value = '';
      askAssistant(q);
    });
  }

  document.querySelectorAll('.ai-prompt-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      askAssistant(chip.getAttribute('data-q') || chip.textContent);
    });
  });

  /* ---------- 11. COMMAND PALETTE (CTRL+K) ---------- */
  const cmdModal = document.getElementById('cmdModal');
  const openCmdBtn = document.getElementById('openCmdBtn');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');

  const COMMANDS = [
    { label: 'Jump to Selected Projects', hint: '#projects', action: () => location.hash = '#projects' },
    { label: 'Jump to Work Experience', hint: '#experience', action: () => location.hash = '#experience' },
    { label: 'Jump to Education & Skills', hint: '#about', action: () => location.hash = '#about' },
    { label: 'Jump to Certifications', hint: '#certifications', action: () => location.hash = '#certifications' },
    { label: 'Jump to Contact', hint: '#contact', action: () => location.hash = '#contact' },
    { label: 'Inspect EventCraft AI Case Study', hint: 'Modal', action: () => openProjectModal('eventcraft') },
    { label: 'Ask THARINDU_ai Assistant', hint: 'AI Chat', action: () => toggleAiDrawer(true) },
    {
      label: 'Toggle Dark / Light Theme',
      hint: 'Theme',
      action: () => themeToggleBtn && themeToggleBtn.click(),
    },
    {
      label: 'Download CV (PDF)',
      hint: 'my-cv.pdf',
      action: () => {
        const a = document.createElement('a');
        a.href = 'cv/my-cv.pdf';
        a.download = 'Tharindu_Ekanayaka_CV.pdf';
        a.click();
      },
    },
    {
      label: 'Copy Email Address',
      hint: 'Clipboard',
      action: () => {
        navigator.clipboard?.writeText('tharindudhananjayaekanayaka@gmail.com');
        showToast('Email copied to clipboard');
      },
    },
  ];

  function renderCommands(filter = '') {
    if (!cmdList) return;
    const q = filter.toLowerCase().trim();
    const matches = COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    cmdList.innerHTML = '';
    matches.forEach((cmd) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item';
      btn.innerHTML = `<span>${cmd.label}</span><span>${cmd.hint}</span>`;
      btn.addEventListener('click', () => {
        closeCmdModal();
        cmd.action();
      });
      cmdList.appendChild(btn);
    });
  }

  function openCmdModal() {
    if (!cmdModal) return;
    renderCommands('');
    cmdModal.classList.add('is-open');
    if (cmdInput) {
      cmdInput.value = '';
      setTimeout(() => cmdInput.focus(), 40);
    }
  }

  function closeCmdModal() {
    if (!cmdModal) return;
    cmdModal.classList.remove('is-open');
  }

  if (openCmdBtn) openCmdBtn.addEventListener('click', openCmdModal);
  if (cmdInput) {
    cmdInput.addEventListener('input', () => renderCommands(cmdInput.value));
  }
  if (cmdModal) {
    cmdModal.addEventListener('click', (e) => {
      if (e.target === cmdModal) closeCmdModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal && cmdModal.classList.contains('is-open')) closeCmdModal();
      else openCmdModal();
    } else if (e.key === 'Escape') {
      dismissIntro();
      closeProjectModal();
      closeCmdModal();
      toggleAiDrawer(false);
    }
  });

  /* ---------- 12. COPY BUTTONS & CONTACT FORM ---------- */
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-copy');
      if (!val) return;
      navigator.clipboard?.writeText(val).then(() => {
        showToast(`Copied: ${val}`);
      }).catch(() => {
        showToast(val);
      });
    });
  });

  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const msg = document.getElementById('contactMsg').value.trim();

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${msg}`);
      navigator.clipboard?.writeText(`To: tharindudhananjayaekanayaka@gmail.com\nSubject: Portfolio Inquiry from ${name}\nFrom: ${email}\n\n${msg}`).catch(() => {});

      window.location.href = `mailto:tharindudhananjayaekanayaka@gmail.com?subject=${subject}&body=${body}`;
      showToast('Opening email client & copied message to clipboard');
      contactForm.reset();
    });
  }
})();
