(function () {
  const prefersNoMotion = () =>
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const isFinePointer = () => window.matchMedia('(pointer: fine)').matches;

  // 1. Scroll Progress Indicator Fallback
  function initScrollProgressFallback() {
    const progressBar = document.getElementById('scroll-progress');
    if (!progressBar) return;

    if (!CSS.supports('animation-timeline', 'scroll()') && prefersNoMotion()) {
      const updateProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        progressBar.style.transform = `scaleX(${ratio})`;
      };
      updateProgress();
      window.addEventListener('scroll', updateProgress, { passive: true });
      window.addEventListener('resize', updateProgress);
    }
  }

  // 2. Scroll Reveal & Timeline Progress Fallbacks
  function initScrollRevealFallback() {
    const supportsViewTimeline = CSS.supports(
      '(animation-timeline: view()) and (animation-range: entry)'
    );

    if (!supportsViewTimeline && prefersNoMotion()) {
      document.documentElement.classList.add('js-reveal-pending');
      const targets = document.querySelectorAll('.reveal-on-scroll');

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.05, rootMargin: '0px 0px -16px 0px' }
      );

      targets.forEach((el) => observer.observe(el));

      const timeline = document.getElementById('experience-timeline');
      const timelineProgress = document.getElementById('timeline-progress');
      if (timeline && timelineProgress) {
        const updateTimeline = () => {
          const rect = timeline.getBoundingClientRect();
          const start = window.innerHeight * 0.78;
          const progressed = Math.min(
            1,
            Math.max(0, (start - rect.top) / Math.max(1, rect.height))
          );
          timelineProgress.style.transform = `scaleY(${progressed})`;
        };
        updateTimeline();
        window.addEventListener('scroll', updateTimeline, { passive: true });
        window.addEventListener('resize', updateTimeline);
      }
    } else if (!prefersNoMotion()) {
      const timelineProgress = document.getElementById('timeline-progress');
      if (timelineProgress) {
        timelineProgress.style.transform = 'scaleY(1)';
      }
    }
  }

  // 3. Scrollspy
  function initScrollspy() {
    const navLinks = document.querySelectorAll('#primary-nav a');
    const sections = document.querySelectorAll('main section[id]');
    if (!navLinks.length || !sections.length) return;

    if (CSS.supports('scroll-target-group: auto')) {
      const syncAriaCurrent = () => {
        const currentLink = document.querySelector('#primary-nav a:target-current');
        navLinks.forEach((link) => {
          link.setAttribute('aria-current', link === currentLink ? 'true' : 'false');
        });
      };
      syncAriaCurrent();
      document.addEventListener('scrollend', syncAriaCurrent);
    } else {
      const setActiveLink = (id) => {
        navLinks.forEach((link) => {
          const isActive = link.getAttribute('href') === `#${id}`;
          link.classList.toggle('target-current', isActive);
          link.setAttribute('aria-current', isActive ? 'true' : 'false');
        });
      };

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setActiveLink(entry.target.id);
            }
          }
        },
        { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
      );

      sections.forEach((section) => observer.observe(section));
      setActiveLink(sections[0].id);
    }
  }

  // 4. Interactive 3D Tilt Cards
  function initTiltCards() {
    const cards = document.querySelectorAll('.tilt-card');
    if (!cards.length) return;

    cards.forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        if (!prefersNoMotion() || !isFinePointer()) return;

        const rect = card.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width;
        const relY = (event.clientY - rect.top) / rect.height;

        const rotateY = (relX - 0.5) * 6;
        const rotateX = (0.5 - relY) * 6;

        card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 5. Skills Category Filter
  function initSkillsFilter() {
    const filterButtons = document.querySelectorAll('.filter-chip[data-filter]');
    const blocks = document.querySelectorAll('.skill-block[data-category]');
    if (!filterButtons.length || !blocks.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.dataset.filter;

        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        blocks.forEach((block) => {
          const matches = selected === 'all' || block.dataset.category === selected;
          block.hidden = !matches;
          if (matches) {
            block.classList.add('is-visible');
          }
        });
      });
    });
  }

  // 6. Native <dialog> Project Architecture Details
  const PROJECT_DETAILS = {
    'healthalpha-main': {
      badge: 'Android & iOS • Flagship Consumer App',
      title: 'HealthAlpha (One-for-All Mobile App)',
      summary:
        'Flagship cross-platform consumer healthcare application built for Android and iOS, unifying consultations, diagnostics, bookings, and digital health records into one cohesive mobile experience.',
      deliverables: [
        'Engineered responsive, low-friction mobile flows for patients across Android and iOS.',
        'Integrated real-time booking, lab report retrieval, and live consultation triggers.',
        'Architected modular API integration and resilient state handling for reliable mobile performance.',
      ],
      tags: ['Android', 'Swift / iOS', 'REST APIs', 'Mobile Architecture', 'Healthcare UX'],
    },
    'healthalpha-partners': {
      badge: 'Android & iOS • Partner Ecosystem',
      title: 'HealthAlpha Partners App',
      summary:
        'Dedicated Android and iOS operations platform designed for healthcare providers, clinics, and diagnostic partners to coordinate patient queues, bookings, and live service fulfillment.',
      deliverables: [
        'Built partner-facing mobile workflows for doctors, clinics, and diagnostic staff.',
        'Implemented live status synchronization and instant appointment/order updates.',
        'Optimized partner turnaround time with streamlined status transitions and alert hooks.',
      ],
      tags: ['Android', 'iOS / Swift', 'Real-Time Sync', 'Partner Operations'],
    },
    'healthcare-dashboards': {
      badge: 'Multi-Role Web Platform',
      title: 'Healthcare Dashboards — Doctor, Patient & Labs',
      summary:
        'Full-stack web command centers spanning the Doctor’s Dashboard, Patient Dashboard, and Labs Dashboard—delivering role-based access, clinical insights, and high-clarity data workflows.',
      deliverables: [
        'Doctor’s Dashboard: Patient queue management, clinical history review, e-prescriptions, and consultation launches.',
        'Patient Dashboard: Unified health timeline, test report access, and appointment tracking.',
        'Labs Dashboard: Sample processing queues, report generation, and diagnostic turnaround monitoring.',
      ],
      tags: ['React.js', 'Next.js', 'Node.js', 'MySQL', 'Role-Based Access'],
    },
    'webrtc-video': {
      badge: 'Real-Time Media • WebRTC',
      title: 'Live Video Consultation',
      summary:
        'Browser and mobile-ready real-time video consultation engine built using WebRTC for secure, low-latency doctor-patient virtual care sessions.',
      deliverables: [
        'Implemented WebRTC peer-to-peer media negotiation (SDP/ICE) and signaling channels.',
        'Handled camera/microphone permissions, connection recovery, and adaptive quality transitions.',
        'Embedded live consultation rooms directly inside the HealthAlpha web and mobile workflows.',
      ],
      tags: ['WebRTC', 'Node.js', 'Native JS', 'Peer-to-Peer Media', 'Signaling'],
    },
    'ai-assistant': {
      badge: 'AI & Workflow Automation',
      title: 'AI Assistant & Company Assistance Software + Automated Tasks',
      summary:
        'Custom internal AI assistant and operational automation suite built to accelerate company support, task routing, and repetitive engineering/business workflows.',
      deliverables: [
        'Designed intelligent assistant interfaces to resolve internal operational queries rapidly.',
        'Automated recurring reporting, task routing, and status synchronization pipelines.',
        'Applied a 10x AI-accelerated engineering workflow using ChatGPT, Antigravity, VS Code, and GitHub.',
      ],
      tags: ['AI Assistants', 'Automation', 'Python', 'ChatGPT', 'Antigravity'],
    },
    'inventory-system': {
      badge: 'Enterprise Operations',
      title: 'Inventory Management System',
      summary:
        'End-to-end inventory tracking and operations system engineered to monitor medical supplies, lab consumables, batch levels, and replenishment cycles.',
      deliverables: [
        'Built structured MySQL schemas for SKU tracking, stock movements, and batch auditing.',
        'Implemented threshold-based low-stock alerts and supplier reconciliation views.',
        'Delivered clear operational reporting dashboards for fast procurement decisions.',
      ],
      tags: ['MySQL', 'Full-Stack Web', 'Automated Alerts', 'Audit Reporting'],
    },
  };

  function initProjectDialog() {
    const dialog = document.getElementById('project-dialog');
    const closeBtn = document.getElementById('dialog-close');
    const badgeEl = document.getElementById('dialog-badge');
    const titleEl = document.getElementById('dialog-title');
    const summaryEl = document.getElementById('dialog-summary');
    const listEl = document.getElementById('dialog-deliverables');
    const tagsEl = document.getElementById('dialog-tags');

    if (!dialog) return;

    document.querySelectorAll('.open-project-modal').forEach((btn) => {
      btn.addEventListener('click', () => {
        const data = PROJECT_DETAILS[btn.dataset.projectId];
        if (!data) return;

        badgeEl.textContent = data.badge;
        titleEl.textContent = data.title;
        summaryEl.textContent = data.summary;

        listEl.replaceChildren(
          ...data.deliverables.map((item) => {
            const li = document.createElement('li');
            li.textContent = item;
            return li;
          })
        );

        tagsEl.replaceChildren(
          ...data.tags.map((tag) => {
            const li = document.createElement('li');
            li.textContent = tag;
            return li;
          })
        );

        dialog.showModal();
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => dialog.close());
    }

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  // 7. Copy Buttons
  function showToast(message) {
    const region = document.getElementById('toast-region');
    if (!region) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    region.replaceChildren(toast);

    window.setTimeout(() => {
      if (region.contains(toast)) {
        toast.remove();
      }
    }, 3000);
  }

  function initCopyButtons() {
    document.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const value = btn.dataset.copy;
        const label = btn.dataset.label || 'value';
        if (!value) return;

        try {
          await navigator.clipboard.writeText(value);
          showToast(`Copied ${label}: ${value}`);
        } catch {
          showToast(`${label}: ${value}`);
        }
      });
    });
  }

  // 8. Mobile Navigation Drawer
  function initMobileMenu() {
    const toggleBtn = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (!toggleBtn || !drawer) return;

    const setOpen = (open) => {
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      drawer.hidden = !open;
    };

    toggleBtn.addEventListener('click', () => {
      const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggleBtn.focus();
      }
    });
  }

  initScrollProgressFallback();
  initScrollRevealFallback();
  initScrollspy();
  initTiltCards();
  initSkillsFilter();
  initProjectDialog();
  initCopyButtons();
  initMobileMenu();
})();
