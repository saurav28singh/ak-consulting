/**
 * AK Consulting - Official Interactive Script
 * Powers Navigation, Animated Counters, Project Filters, Modals, Leaflet Map, & Sliders
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileDrawer();
  initAnimatedCounters();
  initProjectFilters();
  initTestimonialsCarousel();
  initInteractiveMap();
  initBackToTop();
  initHero3D();
  initSectorsCraneAssembly();
  init3DProjectCards();
  initScrollReveals();
});

/* ==========================================================================
   1. STICKY HEADER & SCROLL SPY
   ========================================================================== */
function initHeader() {
  const header = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    // Header shadow on scroll
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Scroll spy
    let current = '';
    const scrollPos = window.scrollY + 120;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   2. MOBILE DRAWER NAVIGATION
   ========================================================================== */
function initMobileDrawer() {
  const menuToggle = document.getElementById('menuToggle');
  const closeDrawer = document.getElementById('closeDrawer');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const menuOverlay = document.getElementById('menuOverlay');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-sublink, .mobile-enquire-btn');
  const dropdownToggles = document.querySelectorAll('.mobile-dropdown-toggle');

  function openMenu() {
    if (mobileDrawer) {
      mobileDrawer.classList.add('active');
      mobileDrawer.setAttribute('aria-hidden', 'false');
    }
    if (menuOverlay) menuOverlay.classList.add('active');
    if (menuToggle) {
      menuToggle.classList.add('active');
      menuToggle.setAttribute('aria-expanded', 'true');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    if (mobileDrawer) {
      mobileDrawer.classList.remove('active');
      mobileDrawer.setAttribute('aria-hidden', 'true');
    }
    if (menuOverlay) menuOverlay.classList.remove('active');
    if (menuToggle) {
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
    document.body.style.overflow = '';
  }

  if (menuToggle) menuToggle.addEventListener('click', () => {
    if (mobileDrawer && mobileDrawer.classList.contains('active')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  if (closeDrawer) closeDrawer.addEventListener('click', closeMenu);
  if (menuOverlay) menuOverlay.addEventListener('click', closeMenu);

  // Close drawer on link click
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Touch-friendly accordion toggles for mobile dropdowns
  dropdownToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const submenu = toggle.nextElementSibling;
      const isOpen = submenu && submenu.classList.contains('open');

      // Close sibling submenus for clean accordion behavior
      dropdownToggles.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-expanded', 'false');
        if (t.nextElementSibling) {
          t.nextElementSibling.classList.remove('open');
        }
      });

      // Toggle current submenu
      if (!isOpen && submenu) {
        submenu.classList.add('open');
        toggle.classList.add('active');
        toggle.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Close drawer or any open dialog on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (mobileDrawer && mobileDrawer.classList.contains('active')) {
      closeMenu();
      if (menuToggle) menuToggle.focus();
    }
    if (document.getElementById('projectModal')?.classList.contains('active')) closeProjectModal();
    if (document.getElementById('videoModal')?.classList.contains('active')) closeVideoModal();
    if (document.getElementById('careerModal')?.classList.contains('active')) closeCareerModal();
  });
}

/* ==========================================================================
   3. ANIMATED COUNTERS (COUNT-UP EFFECT)
   ========================================================================== */
function initAnimatedCounters() {
  const counterSection = document.getElementById('counterSection');
  const counters = document.querySelectorAll('.counter-number');
  if (!counterSection || counters.length === 0) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    counters.forEach(c => {
      c.textContent = c.getAttribute('data-target');
    });
    return;
  }

  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        counters.forEach(counter => {
          const target = +counter.getAttribute('data-target');
          const duration = 2000; // ms
          const stepTime = 30;
          const steps = duration / stepTime;
          const increment = target / steps;
          let current = 0;

          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              counter.textContent = target;
              clearInterval(timer);
            } else {
              counter.textContent = Math.ceil(current);
            }
          }, stepTime);
        });
      }
    });
  }, { threshold: 0.3 });

  observer.observe(counterSection);
}

/* ==========================================================================
   4. FEATURED PROJECTS FILTER & MODAL
   ========================================================================== */
const projectData = {
  shadipur: {
    title: "Shadipur Colony Redevelopment Project",
    category: "Real Estate & Urban Infrastructure",
    location: "New Delhi",
    client: "Urban Development Authority / Govt of NCT Delhi",
    duration: "24 Months",
    image: "assets/images/2149661456-1.jpg",
    description: "A marquee urban transformation project involving comprehensive turnkey engineering, structural framing, and turnkey finishing. Engineered with seismic-resistant RCC frameworks and modern community infrastructure.",
    highlights: [
      "Multi-tower residential blocks with seismic zone IV compliance",
      "Integrated rainwater harvesting and modern sewage treatment facility",
      "Dedicated landscaped green buffers and subterranean parking facilities",
      "Self-performed civil construction with zero lost-time incidents"
    ]
  },
  nh727b: {
    title: "NH-727B Highway Corridor Project",
    category: "Highways & Expressways",
    location: "Uttar Pradesh",
    client: "National Highways Authority of India (NHAI)",
    duration: "30 Months",
    image: "assets/images/NH-727B-1.jpg",
    description: "Four-laning of vital economic arterial route connecting key trading towns in Uttar Pradesh. Features heavy-duty rigid pavements, modern drainage systems, vehicular underpasses, and slope stabilization.",
    highlights: [
      "Full depth asphalt pavement laid using automated laser-guided pavers",
      "Reinforced concrete box culverts and major over-bridges",
      "Smart highway management signage and crash barrier installations",
      "Delivered ahead of schedule with NHAI commendation"
    ]
  },
  silos: {
    title: "Scientific Grain Storage Silos of 50,000 MT",
    category: "Agro Infrastructure & Silos",
    location: "Barnala, Punjab",
    client: "Food Corporation of India (FCI) / PUNGRAIN",
    duration: "18 Months",
    image: "assets/images/Sector-Silos.jpeg",
    description: "Pioneering state-of-the-art galvanized corrugated steel silos engineered for scientific preservation of 50,000 MT wheat grains. Features automated grain intake, temperature monitoring, and rapid rail wagon loading.",
    highlights: [
      "Turnkey civil foundations, mechanical conveying, and automation",
      "High-speed 300 TPH bulk truck unloading and pneumatic cleaners",
      "Computerized aeration and temperature sensor telemetry",
      "Direct dedicated railway siding for bulk national transit"
    ]
  },
  hmel: {
    title: "Guru Gobind Singh Refinery Civil & Township Works",
    category: "Oil & Gas Infrastructure",
    location: "Bathinda, Punjab",
    client: "HPCL-Mittal Energy Limited (HMEL)",
    duration: "36 Months",
    image: "assets/images/WhatsApp-Image-2022-10-18-at-3.41.54-PM.jpeg",
    description: "Execution of heavy industrial civil engineering foundations, precast concrete structures, and complete modern township accommodation at the mega Guru Gobind Singh Refinery.",
    highlights: [
      "Precision equipment foundations for catalytic cracking units",
      "High-volume structural concrete casting under stringent quality controls",
      "Complete township civil infrastructure, arterial roads, and utility networks",
      "Recognized with Best Contractor Safety Award by HMEL"
    ]
  },
  dmrc: {
    title: "Delhi Metro Staff Quarters & Depot Works",
    category: "Transit & Railways",
    location: "Vinod Nagar, Delhi",
    client: "Delhi Metro Rail Corporation (DMRC)",
    duration: "22 Months",
    image: "assets/images/Depot-of-Phase-III.jpg",
    description: "Turnkey design-and-build of multi-storey modern staff residential accommodation and technical ancillary buildings for Delhi Metro Phase III development at Vinod Nagar.",
    highlights: [
      "High-rise RCC framed housing blocks with modern passenger lifts",
      "Turnkey MEP (Mechanical, Electrical, and Plumbing) installations",
      "Acoustic noise barrier integration adjacent to operational metro viaducts",
      "Delivered within stringent urban environmental constraints"
    ]
  },
  hotel: {
    title: "Five Star Luxury Hotel Vrindavan",
    category: "Hospitality & Commercial",
    location: "Vrindavan, Uttar Pradesh",
    client: "AK Consulting Hotels Private Limited",
    duration: "28 Months",
    image: "assets/images/Screenshot-2024-08-30-121321-1.png",
    description: "Premier 5-star hospitality landmark blending classic regional architecture with ultra-luxury modern amenities, grand banquet facilities, wellness pavilions, and landscaped courtyards.",
    highlights: [
      "Intricate hand-carved stone facade detailing paired with seismic framing",
      "Over 150 luxury suites, presidential rooms, and multi-cuisine restaurants",
      "Sustainable water recycling and energy-efficient climate control systems",
      "Premier spiritual tourism hospitality destination in North India"
    ]
  }
};

function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.style.display = 'block';
          card.style.animation = 'fadeInUp 0.5s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

function openProjectModal(key) {
  const modal = document.getElementById('projectModal');
  const modalBody = document.getElementById('projectModalBody');
  const data = projectData[key];
  if (!modal || !data) return;

  modalBody.innerHTML = `
    <div class="project-modal-grid">
      <div class="modal-img-wrap">
        <img src="${data.image}" alt="${data.title}">
      </div>
      <div class="modal-info-wrap">
        <span class="modal-project-cat">${data.category}</span>
        <h3 class="modal-project-title">${data.title}</h3>
        <p class="modal-project-desc">${data.description}</p>
        
        <div class="modal-project-meta">
          <p><strong>Location:</strong> ${data.location}</p>
          <p><strong>Client:</strong> ${data.client}</p>
          <p><strong>Execution Duration:</strong> ${data.duration}</p>
        </div>

        <h4 class="modal-highlights-title">Project Highlights</h4>
        <ul class="modal-highlights-list">
          ${data.highlights.map(h => `<li>${h}</li>`).join('')}
        </ul>
      </div>
    </div>
  `;

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modal.querySelector('.modal-close')?.focus();
}

function closeProjectModal() {
  const modal = document.getElementById('projectModal');
  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }
  document.body.style.overflow = '';
}

/* ==========================================================================
   5. VIDEO MODAL
   ========================================================================== */
function openVideoModal() {
  const modal = document.getElementById('videoModal');
  const player = document.getElementById('modalVideoPlayer');
  if (modal) {
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (player) player.play().catch(() => {});
    modal.querySelector('.modal-close')?.focus();
  }
}

function closeVideoModal() {
  const modal = document.getElementById('videoModal');
  const player = document.getElementById('modalVideoPlayer');
  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (player) {
      player.pause();
      player.currentTime = 0;
    }
  }
}

/* ==========================================================================
   6. INTERACTIVE PAN-INDIA MAP (LEAFLET.JS)
   ========================================================================== */
const stateLocations = [
  { name: "Delhi", lat: 28.7406, lng: 77.2150, info: "Corporate HQ, DMRC Staff Quarters & Urban Housing", tag: "Headquarters" },
  { name: "Punjab", lat: 31.0296, lng: 75.6038, info: "HMEL Bathinda Refinery, 50,000 MT Silos & Highway Corridors", tag: "Refinery & Silos" },
  { name: "Haryana", lat: 29.2904, lng: 76.0748, info: "Rohtak-Jind Highway, Dabwali-Chautala Expressway", tag: "Highways" },
  { name: "Uttar Pradesh", lat: 27.3028, lng: 80.7027, info: "NH-727B, Namami Gange Riverfront Ghats, Vrindavan Luxury Hotel", tag: "Multi-sector" },
  { name: "Rajasthan", lat: 26.6753, lng: 73.7104, info: "BHEL Suratgarh Power Plant, NFC Kota Civil Complex, Highway Links", tag: "Power & Highways" },
  { name: "Gujarat", lat: 22.4506, lng: 72.0379, info: "Border Slope Protection, Marine Infra at Koteshwar, Mundra Civil Works", tag: "Border & Marine" },
  { name: "Madhya Pradesh", lat: 24.3142, lng: 79.4266, info: "Bina Petchem Expansion Projects, Bhopal-Vidisha Highway Corridor", tag: "Petchem & Roads" },
  { name: "Bihar", lat: 25.9673, lng: 86.0700, info: "NIELIT Permanent Campus at Bihta, Aurangabad Border Corridors", tag: "Institutional" },
  { name: "Odisha", lat: 20.5431, lng: 84.6897, info: "Bilipada-Gobindpur Highway Project & State Connectivity Infrastructure", tag: "Highways" },
  { name: "Jammu & Kashmir", lat: 33.6638, lng: 75.1169, info: "Border Security Infrastructure, Command Hospital Udhampur", tag: "Defense & Healthcare" },
  { name: "Manipur", lat: 24.7208, lng: 93.9229, info: "Frontier Highway Connectivity & Slope Erosion Engineering", tag: "Frontier Infra" },
  { name: "Goa", lat: 15.3743, lng: 74.0984, info: "ONGC Convention Center & Specialized Coastal Structures", tag: "Commercial" }
];

let mapInstance = null;
let markersMap = {};

function initInteractiveMap() {
  const mapElement = document.getElementById('vrcMap');
  const statesGrid = document.getElementById('statesGrid');
  if (!mapElement || typeof L === 'undefined') return;

  // Initialize Leaflet Map centered over India
  mapInstance = L.map('vrcMap', {
    scrollWheelZoom: false,
    zoomControl: true
  }).setView([23.5937, 78.9629], 5);

  // OpenStreetMap Tile Layer (Clean, reliable, no API key required)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18
  }).addTo(mapInstance);

  // Custom Pin Icon
  const createCustomIcon = (name) => {
    return L.divIcon({
      className: 'custom-map-marker',
      html: `
        <div class="marker-pin">
          <div class="marker-inner"></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });
  };

  // Add markers and build state cards list
  stateLocations.forEach((loc, index) => {
    const marker = L.marker([loc.lat, loc.lng], {
      icon: createCustomIcon(loc.name)
    }).addTo(mapInstance);

    const popupContent = `
      <div class="map-popup-card">
        <h4 class="map-popup-title">${loc.name}</h4>
        <span style="display:inline-block; font-size:0.75rem; color:#d01313; font-weight:600; margin-bottom:0.4rem;">${loc.tag}</span>
        <p class="map-popup-text">${loc.info}</p>
      </div>
    `;

    marker.bindPopup(popupContent);
    markersMap[loc.name] = marker;

    // Build right side state chips
    if (statesGrid) {
      const chip = document.createElement('div');
      chip.className = `state-chip ${index === 0 ? 'active' : ''}`;
      chip.innerHTML = `
        <div>
          <span class="state-chip-name">${loc.name}</span>
          <span style="display:block; font-size:0.725rem; color:#64748b;">${loc.tag}</span>
        </div>
        <i class="fa-solid fa-arrow-right state-chip-icon"></i>
      `;

      chip.addEventListener('click', () => {
        document.querySelectorAll('.state-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        mapInstance.flyTo([loc.lat, loc.lng], 7, {
          duration: 1.2
        });
        marker.openPopup();
      });

      statesGrid.appendChild(chip);
    }
  });

  // Nationwide Infrastructure Connection Network Arcs (radiating from Delhi HQ)
  const hqLoc = stateLocations.find(l => l.name === 'Delhi');
  if (hqLoc) {
    stateLocations.forEach(loc => {
      if (loc.name === 'Delhi') return;
      // Slight arc curvature
      const midLat = (hqLoc.lat + loc.lat) / 2 + (loc.lng - hqLoc.lng) * 0.1;
      const midLng = (hqLoc.lng + loc.lng) / 2 - (loc.lat - hqLoc.lat) * 0.1;
      const arcPoints = [
        [hqLoc.lat, hqLoc.lng],
        [midLat, midLng],
        [loc.lat, loc.lng]
      ];
      L.polyline(arcPoints, {
        color: '#d01313',
        weight: 1.5,
        opacity: 0.5,
        dashArray: '6, 8'
      }).addTo(mapInstance);
    });
  }
}

/* ==========================================================================
   7. TESTIMONIALS CAROUSEL
   ========================================================================== */
function initTestimonialsCarousel() {
  const cards = document.querySelectorAll('.testimonial-card');
  const dots = document.querySelectorAll('.test-dots .dot');
  const prevBtn = document.getElementById('prevTest');
  const nextBtn = document.getElementById('nextTest');
  if (cards.length === 0) return;

  let currentIndex = 0;
  let autoplayTimer = null;

  function showSlide(index) {
    cards.forEach((card, i) => {
      card.classList.toggle('active', i === index);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
      dot.setAttribute('aria-pressed', i === index ? 'true' : 'false');
    });
    currentIndex = index;
  }

  function nextSlide() {
    let next = (currentIndex + 1) % cards.length;
    showSlide(next);
  }

  function prevSlide() {
    let prev = (currentIndex - 1 + cards.length) % cards.length;
    showSlide(prev);
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (nextBtn) nextBtn.addEventListener('click', () => {
    nextSlide();
    if (!prefersReduced) resetTimer();
  });

  if (prevBtn) prevBtn.addEventListener('click', () => {
    prevSlide();
    if (!prefersReduced) resetTimer();
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      showSlide(i);
      if (!prefersReduced) resetTimer();
    });
  });

  function startTimer() {
    if (prefersReduced) return;
    autoplayTimer = setInterval(nextSlide, 6000);
  }

  function resetTimer() {
    clearInterval(autoplayTimer);
    startTimer();
  }

  startTimer();
}

/* ==========================================================================
   8. CAREER MODAL
   ========================================================================== */
function openCareerModal() {
  const modal = document.getElementById('careerModal');
  if (modal) {
    const status = document.getElementById('careerStatus');
    if (status) {
      status.className = 'form-status';
      status.textContent = '';
    }
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modal.querySelector('input, .modal-close')?.focus();
  }
}

function closeCareerModal() {
  const modal = document.getElementById('careerModal');
  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }
  document.body.style.overflow = '';
}

function showFormError(statusEl, message, invalidField) {
  if (!statusEl) return;
  statusEl.className = 'form-status error';
  statusEl.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;
  if (invalidField) invalidField.focus();
}

function validatePhone(val) {
  const digits = (val || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function validateEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((val || '').trim());
}

function handleCareerSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const status = document.getElementById('careerStatus');
  const nameField = form.querySelector('input[type="text"]');
  const emailField = form.querySelector('input[type="email"]');
  const phoneField = form.querySelector('input[type="tel"]');
  const selectField = form.querySelector('select');
  const expField = form.querySelector('input[type="number"]');

  if (!nameField?.value.trim()) {
    return showFormError(status, 'Please enter your full name.', nameField);
  }
  if (!validateEmail(emailField?.value)) {
    return showFormError(status, 'Please provide a valid email address.', emailField);
  }
  if (!validatePhone(phoneField?.value)) {
    return showFormError(status, 'Please enter a valid 10-digit phone number.', phoneField);
  }
  if (!selectField?.value) {
    return showFormError(status, 'Please select a domain of interest.', selectField);
  }
  if (expField && (expField.value === '' || Number(expField.value) < 0)) {
    return showFormError(status, 'Please enter your years of experience.', expField);
  }

  if (status) {
    status.className = 'form-status success';
    status.innerHTML = '<i class="fa-solid fa-circle-check"></i> Thank you! Your application has been submitted to the AK Consulting HR team.';
    form.reset();
    setTimeout(() => {
      closeCareerModal();
      status.className = 'form-status';
    }, 2400);
  }
}

/* ==========================================================================
   9. CONTACT FORM SUBMISSION
   ========================================================================== */
function handleContactSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const status = document.getElementById('formStatus');
  const nameField = document.getElementById('contactName');
  const emailField = document.getElementById('contactEmail');
  const phoneField = document.getElementById('contactPhone');
  const msgField = document.getElementById('contactMessage');

  if (!nameField?.value.trim()) {
    return showFormError(status, 'Please enter your full name.', nameField);
  }
  if (!validateEmail(emailField?.value)) {
    return showFormError(status, 'Please enter a valid corporate or personal email address.', emailField);
  }
  if (!validatePhone(phoneField?.value)) {
    return showFormError(status, 'Please enter a valid contact phone number (at least 10 digits).', phoneField);
  }
  if (msgField && !msgField.value.trim()) {
    return showFormError(status, 'Please include your project details or message.', msgField);
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;

  if (status) {
    status.className = 'form-status success';
    status.innerHTML = '<i class="fa-solid fa-circle-check"></i> Inquiry received! Our project coordination desk will get in touch with you shortly.';
    form.reset();
  }
  setTimeout(() => {
    if (submitBtn) submitBtn.disabled = false;
  }, 600);
}

/* ==========================================================================
   10. BACK TO TOP BUTTON
   ========================================================================== */
function initBackToTop() {
  const backToTop = document.getElementById('backToTop');
  if (!backToTop) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTop.classList.add('active');
    } else {
      backToTop.classList.remove('active');
    }
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

// Global modal closer when clicking overlay
window.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
    e.target.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    const video = e.target.querySelector('video');
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
  }
});

/* ==========================================================================
   11. PREMIUM 3D HERO: CONTINUOUS MOVING HEAVY-HAUL TRUCK & CONCRETE MONOLITHS
   ========================================================================== */
function initHero3D() {
  const canvas = document.getElementById('hero3dCanvas');
  const heroSection = document.getElementById('hero');
  if (!canvas || !heroSection || typeof THREE === 'undefined') return;

  function checkWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) {
      return false;
    }
  }
  if (!checkWebGL()) return;

  let width = heroSection.clientWidth || window.innerWidth;
  let height = heroSection.clientHeight || window.innerHeight;
  let isMobile = width <= 768;
  let isTablet = width > 768 && width <= 1100;

  // 1. Scene & Atmospheric Architectural Haze
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060d1c, 0.0115);

  // 2. Camera Framing (Upper-left clean for text; full lower corridor & right stage for 3D convoy)
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 400);
  function getCameraDefaults() {
    isMobile = width <= 768;
    isTablet = width > 768 && width <= 1100;
    if (isMobile) {
      return {
        x: 3.0,
        y: 7.4,
        z: 74.0,
        lookX: 3.0,
        lookY: 4.6,
        lookZ: 0.5
      };
    }
    if (isTablet) {
      return {
        x: 2.0,
        y: 7.6,
        z: 49.0,
        lookX: 4.5,
        lookY: 4.4,
        lookZ: 0.5
      };
    }
    return {
      x: -1.5,
      y: 7.8,
      z: 38.0,
      lookX: 2.8,
      lookY: 4.5,
      lookZ: 0.5
    };
  }

  let camDefaults = getCameraDefaults();
  camera.position.set(camDefaults.x, camDefaults.y, camDefaults.z);

  // 3. Renderer with Soft Architectural Shadows
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.shadowMap.enabled = !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    canvas.classList.add('loaded');
  } catch (err) {
    console.warn('WebGL init failed:', err);
    return;
  }

  // 4. Cinematic Architectural Lighting
  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x070d1a, 0.85);
  scene.add(hemiLight);

  const sunKeyLight = new THREE.DirectionalLight(0xfffbeb, 2.35);
  sunKeyLight.position.set(24, 36, 26);
  if (!isMobile) {
    sunKeyLight.castShadow = true;
    sunKeyLight.shadow.mapSize.width = 2048;
    sunKeyLight.shadow.mapSize.height = 2048;
    sunKeyLight.shadow.camera.near = 5;
    sunKeyLight.shadow.camera.far = 110;
    sunKeyLight.shadow.camera.left = -40;
    sunKeyLight.shadow.camera.right = 40;
    sunKeyLight.shadow.camera.top = 26;
    sunKeyLight.shadow.camera.bottom = -12;
    sunKeyLight.shadow.bias = -0.0005;
  }
  scene.add(sunKeyLight);

  const skyRimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
  skyRimLight.position.set(-28, 18, -20);
  scene.add(skyRimLight);

  // Subtle balanced front light for concrete text relief legibility
  const frontFillLight = new THREE.DirectionalLight(0xf1f5f9, 1.05);
  frontFillLight.position.set(0, 10, 30);
  scene.add(frontFillLight);

  // 5. Procedural PBR Textures (Concrete, Stone Relief, Tire Treads)
  function createConcreteMaps() {
    const size = 512;
    const dc = document.createElement('canvas');
    dc.width = size;
    dc.height = size;
    const dctx = dc.getContext('2d');

    const bc = document.createElement('canvas');
    bc.width = size;
    bc.height = size;
    const bctx = bc.getContext('2d');

    dctx.fillStyle = '#4f5866';
    dctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 7500; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = Math.random() * 3.0 + 0.5;
      const tone = Math.random() > 0.5;
      dctx.fillStyle = tone ? 'rgba(220,228,238,0.08)' : 'rgba(15,23,42,0.13)';
      dctx.fillRect(x, y, r, r);

      const bv = tone ? 150 : 95;
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x, y, r, r);
    }

    dctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    dctx.lineWidth = 2;
    for (let y = 128; y < size; y += 128) {
      dctx.beginPath();
      dctx.moveTo(0, y);
      dctx.lineTo(size, y);
      dctx.stroke();
    }

    const diffTex = new THREE.CanvasTexture(dc);
    const bumpTex = new THREE.CanvasTexture(bc);
    diffTex.wrapS = diffTex.wrapT = THREE.RepeatWrapping;
    bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
    return { diffTex, bumpTex };
  }

  function createTireTreadTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#606060';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#e5e5e5';
    for (let y = 0; y < 256; y += 16) {
      ctx.fillRect(10, y, 65, 8);
      ctx.fillRect(92, y + 6, 72, 8);
      ctx.fillRect(180, y, 65, 8);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 2);
    return tex;
  }

  const concreteMaps = createConcreteMaps();
  const tireTreadBump = createTireTreadTexture();

  function createTileFaceTextures(label, subcode, accentHex) {
    const w = 1536;
    const h = 448;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    const bc = document.createElement('canvas');
    bc.width = w;
    bc.height = h;
    const bctx = bc.getContext('2d');

    // Architectural concrete gradient base
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#364152');
    grad.addColorStop(0.5, '#475467');
    grad.addColorStop(1, '#2b3545');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    bctx.fillStyle = '#757575';
    bctx.fillRect(0, 0, w, h);

    // Fine stone aggregate pores
    for (let i = 0; i < 9500; i++) {
      const px = Math.random() * w;
      const py = Math.random() * h;
      const a = Math.random() * 0.1;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a * 0.55})` : `rgba(8,14,26,${a})`;
      ctx.fillRect(px, py, 3, 3);

      const bv = Math.random() > 0.5 ? 145 : 95;
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(px, py, 3, 3);
    }

    // Formwork recessed border & corner tie bolts
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, w - 52, h - 52);

    [[46, 46], [w - 46, 46], [46, h - 46], [w - 46, h - 46]].forEach(([bx, by]) => {
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(bx, by, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });

    // Brand metallic accent bar
    ctx.fillStyle = accentHex;
    ctx.fillRect(26, 26, 12, h - 52);
    ctx.fillRect(26, h - 34, w - 52, 8);

    // Subtle embossed spec stamp
    ctx.font = '600 20px Montserrat, sans-serif';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.textAlign = 'left';
    ctx.fillText(subcode, 64, 68);

    ctx.textAlign = 'right';
    ctx.fillStyle = accentHex === '#d01313' ? '#fca5a5' : '#fde68a';
    ctx.fillText('AK CONSULTING // PRECAST GRADE M60', w - 56, 68);

    // Monumental Embossed Concrete Typography
    const fontSize = label.length > 12 ? 124 : 136;
    ctx.font = `800 ${fontSize}px Montserrat, Poppins, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tx = w / 2 + 4;
    const ty = h / 2 + 12;

    // Carved shadow bevel
    ctx.fillStyle = 'rgba(4, 9, 20, 0.85)';
    ctx.fillText(label, tx + 6, ty + 7);
    ctx.fillStyle = 'rgba(4, 9, 20, 0.45)';
    ctx.fillText(label, tx + 2, ty + 3);

    // Brushed light architectural face
    const txtGrad = ctx.createLinearGradient(0, ty - 65, 0, ty + 65);
    txtGrad.addColorStop(0, '#ffffff');
    txtGrad.addColorStop(0.55, '#f1f5f9');
    txtGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = txtGrad;
    ctx.fillText(label, tx, ty);

    // Raised relief in bumpMap
    bctx.font = `800 ${fontSize}px Montserrat, Poppins, Arial, sans-serif`;
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillStyle = '#ffffff';
    bctx.fillText(label, tx, ty);

    const map = new THREE.CanvasTexture(c);
    const bumpMap = new THREE.CanvasTexture(bc);
    map.anisotropy = 4;
    return { map, bumpMap };
  }

  // 6. Physically Based Materials
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.56,
    metalness: 0.18,
    bumpMap: concreteMaps.bumpTex,
    bumpScale: 0.04
  });

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    map: concreteMaps.diffTex,
    bumpMap: concreteMaps.bumpTex,
    bumpScale: 0.09,
    roughness: 0.84,
    metalness: 0.08
  });

  const blackChassisMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.55,
    metalness: 0.65
  });

  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.36,
    metalness: 0.86
  });

  const brushedSteelMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.25,
    metalness: 0.92
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.12,
    metalness: 0.97
  });

  const industrialYellowMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.28,
    metalness: 0.42
  });

  const akRedMat = new THREE.MeshStandardMaterial({
    color: 0xd01313,
    roughness: 0.34,
    metalness: 0.48
  });

  const tireRubberMat = new THREE.MeshStandardMaterial({
    color: 0x0f1217,
    roughness: 0.88,
    metalness: 0.06,
    bumpMap: tireTreadBump,
    bumpScale: 0.05
  });

  const cabGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0b172a,
    roughness: 0.06,
    metalness: 0.94,
    transparent: true,
    opacity: 0.88
  });

  const mirrorGlassMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.05,
    metalness: 0.98
  });

  const amberGlowMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const headlightGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const redLightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const warmSiteLampMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });

  // 7. Construction Site Environment (Asphalt Road, Barriers, Overpass, Lattice Cranes, Buildings)
  const siteGroup = new THREE.Group();

  const groundPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 140),
    new THREE.MeshStandardMaterial({ color: 0x060d1c, roughness: 0.92, metalness: 0.08 })
  );
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.05;
  groundPlane.receiveShadow = true;
  siteGroup.add(groundPlane);

  const subtleGrid = new THREE.GridHelper(180, 72, 0x162b4d, 0x0d1b33);
  subtleGrid.position.y = -0.02;
  siteGroup.add(subtleGrid);

  // Compacted Site Haul Roadway
  const roadSlab = new THREE.Mesh(new THREE.BoxGeometry(160, 0.14, 9.2), asphaltMat);
  roadSlab.position.set(6, 0.02, 1.4);
  roadSlab.receiveShadow = true;
  siteGroup.add(roadSlab);

  // Dashed Center Road Striping
  for (let rx = -48; rx <= 58; rx += 5.2) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.02, 0.16), amberGlowMat);
    dash.position.set(rx, 0.1, 1.4);
    siteGroup.add(dash);
  }

  // Concrete Jersey Barriers along Road Shoulder
  for (let jx = -26; jx <= 40; jx += 4.6) {
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.92, 0.62), concreteMat);
    barrier.position.set(jx, 0.48, -3.5);
    barrier.castShadow = true;
    barrier.receiveShadow = true;
    siteGroup.add(barrier);

    if (Math.abs(Math.round(jx)) % 2 === 0) {
      const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.65), akRedMat);
      reflector.position.set(jx, 0.8, -3.5);
      siteGroup.add(reflector);
    }
  }
  scene.add(siteGroup);

  const envGroup = new THREE.Group();

  // A) Partially Constructed Commercial Building with Steel H-Columns & Scaffolding (Right Mid-Background)
  const buildingGroup = new THREE.Group();
  buildingGroup.position.set(17.5, 0, -14.5);

  const bFloors = 7;
  const bFloorH = 2.35;
  for (let f = 0; f < bFloors; f++) {
    const fy = f * bFloorH;
    const fSlab = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.3, 9.2), concreteMat);
    fSlab.position.y = fy + 0.15;
    fSlab.castShadow = true;
    fSlab.receiveShadow = true;
    buildingGroup.add(fSlab);

    if (f < 4) {
      const coreGlass = new THREE.Mesh(new THREE.BoxGeometry(11.8, bFloorH - 0.34, 7.6), cabGlassMat);
      coreGlass.position.y = fy + bFloorH / 2;
      buildingGroup.add(coreGlass);

      const lamp = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.65), warmSiteLampMat);
      lamp.position.set(-2.2, fy + bFloorH * 0.58, 3.85);
      buildingGroup.add(lamp);
    }

    for (let cx = -6.0; cx <= 6.0; cx += 3.0) {
      for (let cz = -4.0; cz <= 4.0; cz += 8.0) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, bFloorH, 0.32), darkSteelMat);
        col.position.set(cx, fy + bFloorH / 2, cz);
        col.castShadow = true;
        buildingGroup.add(col);
      }
    }
  }

  // Structural Scaffolding Poles & Ledgers
  const scaffH = bFloors * bFloorH - 1.2;
  for (let sx = -6.4; sx <= 6.4; sx += 2.1) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, scaffH, 6), brushedSteelMat);
    pole.position.set(sx, scaffH / 2, 5.05);
    buildingGroup.add(pole);
  }
  for (let sy = 2.35; sy <= scaffH; sy += 2.35) {
    const ledger = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.075, 0.075), brushedSteelMat);
    ledger.position.set(0, sy, 5.05);
    buildingGroup.add(ledger);
    if (sy > 7) {
      const safetyNet = new THREE.Mesh(
        new THREE.PlaneGeometry(12.6, 0.85),
        new THREE.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
      );
      safetyNet.position.set(0, sy - 0.85, 5.08);
      buildingGroup.add(safetyNet);
    }
  }
  envGroup.add(buildingGroup);

  // B) Elevated Highway Overpass & Concrete Bridge Piers
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(1.5, 0, -10.5);

  const viaductDeck = new THREE.Mesh(new THREE.BoxGeometry(30, 0.72, 4.4), concreteMat);
  viaductDeck.position.y = 7.6;
  viaductDeck.castShadow = true;
  bridgeGroup.add(viaductDeck);

  [-10.5, -2.0, 6.5].forEach(px => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.45, 7.6, 2.2), concreteMat);
    pier.position.set(px, 3.8, 0);
    pier.castShadow = true;
    bridgeGroup.add(pier);

    const pierCap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 3.8), concreteMat);
    pierCap.position.set(px, 7.15, 0);
    bridgeGroup.add(pierCap);
  });

  for (let tx = -12; tx <= 12; tx += 3.0) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.4, 0.2), brushedSteelMat);
    post.position.set(tx, 9.1, 1.9);
    bridgeGroup.add(post);
  }
  const bridgeTopRail = new THREE.Mesh(new THREE.BoxGeometry(26, 0.22, 0.22), akRedMat);
  bridgeTopRail.position.set(0, 10.3, 1.9);
  bridgeGroup.add(bridgeTopRail);
  envGroup.add(bridgeGroup);

  // C) Open Structural Lattice Tower Cranes (True Lattice Truss Chords + Cross Bracing)
  function buildLatticeTowerCrane(x, z, mastH, jibLen, scale) {
    const cGroup = new THREE.Group();
    cGroup.position.set(x, 0, z);
    cGroup.scale.setScalar(scale);

    // 4 Corner Vertical Mast Chords
    const halfW = 0.56;
    [[-halfW, -halfW], [halfW, -halfW], [-halfW, halfW], [halfW, halfW]].forEach(([cx, cz]) => {
      const chord = new THREE.Mesh(new THREE.BoxGeometry(0.16, mastH, 0.16), industrialYellowMat);
      chord.position.set(cx, mastH / 2, cz);
      chord.castShadow = true;
      cGroup.add(chord);
    });

    // Horizontal Mast Ties & Red Collar Frames
    const tieMat = new THREE.BoxGeometry(1.22, 0.1, 1.22);
    for (let y = 1.6; y < mastH; y += 2.2) {
      const tie = new THREE.Mesh(tieMat, (Math.round(y) % 4 === 0) ? akRedMat : industrialYellowMat);
      tie.position.y = y;
      cGroup.add(tie);

      // Diagonal truss struts
      const diag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.35, 0.08), industrialYellowMat);
      diag.position.set(0, y + 1.0, halfW);
      diag.rotation.z = 0.48;
      cGroup.add(diag);
    }

    // Operator Cab
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.75, 1.45), cabGlassMat);
    cab.position.set(0.75, mastH + 0.85, 0.35);
    cGroup.add(cab);

    const jibPivot = new THREE.Group();
    jibPivot.position.set(0, mastH + 1.15, 0);

    // Apex A-frame spire
    const apex = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.6, 4), akRedMat);
    apex.position.y = 1.8;
    jibPivot.add(apex);

    // Open Truss Working Jib (Top & Bottom chords + struts)
    const jibTop = new THREE.Mesh(new THREE.BoxGeometry(jibLen, 0.18, 0.18), industrialYellowMat);
    jibTop.position.set(-jibLen / 2 + 1.5, 0.72, 0);
    const jibBotL = new THREE.Mesh(new THREE.BoxGeometry(jibLen, 0.16, 0.16), industrialYellowMat);
    jibBotL.position.set(-jibLen / 2 + 1.5, 0.1, 0.38);
    const jibBotR = jibBotL.clone();
    jibBotR.position.z = -0.38;
    jibPivot.add(jibTop, jibBotL, jibBotR);

    for (let bx = -jibLen + 2.5; bx <= 1.0; bx += 1.6) {
      const web = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), industrialYellowMat);
      web.position.set(bx, 0.4, 0.18);
      web.rotation.z = 0.55;
      jibPivot.add(web);
    }

    // Counter-Jib + Concrete Counterweights
    const counterJib = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.55, 0.78), industrialYellowMat);
    counterJib.position.set(3.4, 0.35, 0);
    jibPivot.add(counterJib);

    const cwBlock = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.45, 1.35), concreteMat);
    cwBlock.position.set(5.4, 0.18, 0);
    jibPivot.add(cwBlock);

    const stayMat = new THREE.LineBasicMaterial({ color: 0x94a3b8 });
    const stay1 = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 3.6, 0), new THREE.Vector3(-jibLen + 3, 0.75, 0)]),
      stayMat
    );
    const stay2 = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 3.6, 0), new THREE.Vector3(5.6, 0.65, 0)]),
      stayMat
    );
    jibPivot.add(stay1, stay2);

    const trolley = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.38, 0.9), akRedMat);
    trolley.position.set(-9.5, -0.1, 0);
    jibPivot.add(trolley);

    const hoistCable = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-9.5, -0.1, 0), new THREE.Vector3(-9.5, -6.8, 0)]),
      stayMat
    );
    jibPivot.add(hoistCable);

    const hookBlock = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.62, 0.55), industrialYellowMat);
    hookBlock.position.set(-9.5, -7.0, 0);
    jibPivot.add(hookBlock);

    const beaconOrb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), redLightMat);
    beaconOrb.position.set(0, 3.7, 0);
    jibPivot.add(beaconOrb);

    cGroup.add(jibPivot);
    return { cGroup, jibPivot, beaconOrb };
  }

  const primaryCrane = buildLatticeTowerCrane(10.5, -9.5, 22, 18.5, 0.95);
  primaryCrane.jibPivot.rotation.y = 0.25;
  envGroup.add(primaryCrane.cGroup);

  const secondaryCrane = buildLatticeTowerCrane(-10.0, -22, 26, 17.5, 0.85);
  secondaryCrane.jibPivot.rotation.y = -0.5;
  envGroup.add(secondaryCrane.cGroup);

  scene.add(envGroup);

  // 8. Helper: 3D Catenary Steel Link Chain
  function createSteelChain(startVec, endVec, sag, links, mat) {
    const chainGroup = new THREE.Group();
    const linkGeom = new THREE.TorusGeometry(0.11, 0.036, 6, 12);
    const mid = startVec.clone().lerp(endVec, 0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(startVec, mid, endVec);

    for (let i = 0; i <= links; i++) {
      const t = i / links;
      const pt = curve.getPoint(t);
      const tangent = curve.getTangent(t);
      const linkMesh = new THREE.Mesh(linkGeom, mat);
      linkMesh.position.copy(pt);

      const up = new THREE.Vector3(0, 1, 0);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, tangent.clone().normalize());
      linkMesh.quaternion.copy(quat);
      if (i % 2 === 1) linkMesh.rotateY(Math.PI / 2);
      linkMesh.scale.set(1, 1.35, 1);
      chainGroup.add(linkMesh);
    }
    return chainGroup;
  }

  // 9. Helper: Anatomically Sculpted Heavy-Duty Wheel & Tire (LatheGeometry + Deep Dish Rim + 10 Lug Bolts)
  const animatedWheels = [];
  function createRealisticWheel(radius, tireWidth) {
    const wGroup = new THREE.Group();

    // Sculpted Tire Carcass Profile via LatheGeometry (curved sidewalls + flat shoulder crown)
    const hw = tireWidth / 2;
    const innerR = radius * 0.55;
    const midR = radius * 0.78;
    const pts = [
      new THREE.Vector2(innerR, -hw * 0.88),
      new THREE.Vector2(midR, -hw),
      new THREE.Vector2(radius * 0.96, -hw * 0.92),
      new THREE.Vector2(radius, -hw * 0.75),
      new THREE.Vector2(radius, hw * 0.75),
      new THREE.Vector2(radius * 0.96, hw * 0.92),
      new THREE.Vector2(midR, hw),
      new THREE.Vector2(innerR, hw * 0.88)
    ];
    const tireGeom = new THREE.LatheGeometry(pts, 28);
    tireGeom.rotateX(Math.PI / 2);
    const tireMesh = new THREE.Mesh(tireGeom, tireRubberMat);
    tireMesh.castShadow = true;
    wGroup.add(tireMesh);

    // Deep-dish Brushed Steel Rim & Brake Drum
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(innerR * 1.02, innerR * 1.02, tireWidth * 0.86, 20),
      brushedSteelMat
    );
    rim.rotation.x = Math.PI / 2;
    wGroup.add(rim);

    // Planetary Yellow Hub Cap
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.24, radius * 0.26, tireWidth * 0.96, 14),
      industrialYellowMat
    );
    hub.rotation.x = Math.PI / 2;
    wGroup.add(hub);

    // 10 Chrome Lug Bolts on Outer Rim
    for (let b = 0; b < 10; b++) {
      const angle = (b / 10) * Math.PI * 2;
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, tireWidth * 0.92, 6), chromeMat);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(Math.cos(angle) * radius * 0.39, Math.sin(angle) * radius * 0.39, 0);
      wGroup.add(bolt);
    }

    animatedWheels.push({ mesh: wGroup, radius: radius });
    return wGroup;
  }

  // 10. Helper: Massive Bevelled Extruded Concrete Text Tile + Metallic Edges + Shackles
  function createBevelledConcreteTile(label, subcode, w, h, d, accentHex) {
    const tileGroup = new THREE.Group();

    // Chamfered Outer Architectural Concrete Slab via ExtrudeGeometry
    const hw = w / 2;
    const hh = h / 2;
    const chamf = 0.14;
    const slabShape = new THREE.Shape();
    slabShape.moveTo(-hw + chamf, -hh);
    slabShape.lineTo(hw - chamf, -hh);
    slabShape.lineTo(hw, -hh + chamf);
    slabShape.lineTo(hw, hh - chamf);
    slabShape.lineTo(hw - chamf, hh);
    slabShape.lineTo(-hw + chamf, hh);
    slabShape.lineTo(-hw, hh - chamf);
    slabShape.lineTo(-hw, -hh + chamf);
    slabShape.closePath();

    const slabGeom = new THREE.ExtrudeGeometry(slabShape, {
      depth: d,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.08,
      bevelSegments: 2
    });
    slabGeom.translate(0, 0, -d / 2);

    const concreteBody = new THREE.Mesh(slabGeom, concreteMat);
    concreteBody.castShadow = true;
    concreteBody.receiveShadow = true;
    tileGroup.add(concreteBody);

    // Flush Normalized-UV Architectural Concrete Relief Face Plate (+Z side facing camera)
    const textures = createTileFaceTextures(label, subcode, accentHex);
    const faceMat = new THREE.MeshStandardMaterial({
      map: textures.map,
      bumpMap: textures.bumpMap,
      bumpScale: 0.14,
      roughness: 0.72,
      metalness: 0.14
    });
    const facePlate = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.24, h - 0.24), faceMat);
    facePlate.position.z = d / 2 + 0.105;
    tileGroup.add(facePlate);

    // Metallic Structural Steel Clamping Trim Frame (Top/Bottom C-channels)
    const topChannel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.14, d + 0.24), darkSteelMat);
    topChannel.position.y = h / 2 + 0.08;
    const botChannel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.16, d + 0.24), darkSteelMat);
    botChannel.position.y = -h / 2 - 0.08;
    tileGroup.add(topChannel, botChannel);

    // Brand Metallic Edge Strip
    const accentMat = accentHex === '#d01313' ? akRedMat : industrialYellowMat;
    const edgeAccent = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.065, d + 0.28), accentMat);
    edgeAccent.position.y = h / 2 + 0.15;
    tileGroup.add(edgeAccent);

    // Forged Industrial Lifting Shackles on Top
    [-w * 0.36, w * 0.36].forEach(lx => {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.42), brushedSteelMat);
      bracket.position.set(lx, h / 2 + 0.2, 0);
      tileGroup.add(bracket);

      const dRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.048, 8, 16), chromeMat);
      dRing.position.set(lx, h / 2 + 0.36, 0);
      tileGroup.add(dRing);
    });

    return tileGroup;
  }

  // 11. ASSEMBLE REALISTIC YELLOW-AND-BLACK TRACTOR-TRAILER + 3 GROUNDED CONCRETE TILES
  const rigGroup = new THREE.Group();
  rigGroup.position.set(12.5, 0.08, 1.4);

  // --- A) Sculpted Yellow-and-Black Heavy-Duty Construction Tractor Cab (local x: 0 to +7.8) ---
  const tractorGroup = new THREE.Group();
  const suspensionGroup = new THREE.Group();

  // Heavy Black Steel Main Chassis Frame Rails + Crossmembers
  [-0.86, 0.86].forEach(rz => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.36, 0.22), blackChassisMat);
    rail.position.set(3.8, 1.02, rz);
    rail.castShadow = true;
    suspensionGroup.add(rail);
  });

  // Heavy Black Steel Front Bumper + Red Tow Shackles + Recessed Fog Lamps
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 2.72), blackChassisMat);
  frontBumper.position.set(7.52, 1.04, 0);
  frontBumper.castShadow = true;
  suspensionGroup.add(frontBumper);

  const bumperAccent = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 2.4), akRedMat);
  bumperAccent.position.set(7.78, 1.16, 0);
  suspensionGroup.add(bumperAccent);

  [-0.95, 0.95].forEach(fz => {
    const fog = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.32), headlightGlowMat);
    fog.position.set(7.8, 1.02, fz);
    suspensionGroup.add(fog);
  });

  // Sculpted Aerodynamic Sloped Yellow Bonnet Hood (ExtrudeGeometry with wheel-arch cutout!)
  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(4.65, 1.15);
  hoodShape.lineTo(5.05, 1.15);
  hoodShape.absarc(6.0, 1.15, 0.92, Math.PI, 0, true); // Front steer wheel arch cutout!
  hoodShape.lineTo(7.35, 1.15);
  hoodShape.lineTo(7.32, 2.38); // Vertical radiator face
  hoodShape.quadraticCurveTo(7.1, 2.75, 6.2, 2.82); // Smooth contoured nose curve
  hoodShape.lineTo(4.65, 2.92); // Hood slopes upward to cowl
  hoodShape.closePath();

  const hoodGeom = new THREE.ExtrudeGeometry(hoodShape, {
    depth: 2.36,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 4
  });
  hoodGeom.translate(0, 0, -1.18);
  const sculptedHood = new THREE.Mesh(hoodGeom, industrialYellowMat);
  sculptedHood.castShadow = true;
  suspensionGroup.add(sculptedHood);

  // Matte Black Wheel-Arch Flares over Front Steer Axle
  const flareGeom = new THREE.TorusGeometry(0.95, 0.12, 8, 20, Math.PI);
  [-1.22, 1.22].forEach(fz => {
    const flare = new THREE.Mesh(flareGeom, blackChassisMat);
    flare.position.set(6.0, 1.15, fz);
    suspensionGroup.add(flare);
  });

  // Detailed Chrome & Black Slatted Radiator Grille + Headlight Bezels
  const grilleRecess = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 1.62), blackChassisMat);
  grilleRecess.position.set(7.38, 1.98, 0);
  suspensionGroup.add(grilleRecess);

  for (let gy = -0.4; gy <= 0.4; gy += 0.16) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 1.48), chromeMat);
    slat.position.set(7.45, 1.98 + gy, 0);
    suspensionGroup.add(slat);
  }

  // Twin Projector Headlights in Black Housings
  [-0.98, 0.98].forEach(hz => {
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 0.44), blackChassisMat);
    bezel.position.set(7.35, 1.62, hz);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.34), headlightGlowMat);
    lens.position.set(7.41, 1.62, hz);
    suspensionGroup.add(bezel, lens);
  });

  // Headlight Road Spot Beam
  const headlightBeam = new THREE.SpotLight(0xfef3c7, 2.4, 28, Math.PI / 5, 0.55);
  headlightBeam.position.set(7.5, 1.65, 0.5);
  const beamTarget = new THREE.Object3D();
  beamTarget.position.set(22, 0.2, 0.5);
  rigGroup.add(beamTarget);
  headlightBeam.target = beamTarget;
  suspensionGroup.add(headlightBeam);

  // Sculpted Yellow-and-Black Day/Sleeper Cab (ExtrudeGeometry with raked A-pillar & roof)
  const cabShape = new THREE.Shape();
  cabShape.moveTo(2.35, 1.25);
  cabShape.lineTo(4.75, 1.25);
  cabShape.lineTo(4.75, 2.85);
  cabShape.lineTo(4.42, 3.88); // Raked A-pillar windshield slope
  cabShape.quadraticCurveTo(4.2, 4.02, 3.6, 4.05); // Smooth aero roofline
  cabShape.lineTo(2.45, 4.0);
  cabShape.closePath();

  const cabGeom = new THREE.ExtrudeGeometry(cabShape, {
    depth: 2.48,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 4
  });
  cabGeom.translate(0, 0, -1.24);
  const cabMesh = new THREE.Mesh(cabGeom, industrialYellowMat);
  cabMesh.castShadow = true;
  suspensionGroup.add(cabMesh);

  // Matte Black Lower Cab Skirt + AK Red Corporate Pinstripe
  const cabSkirt = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.55, 2.74), blackChassisMat);
  cabSkirt.position.set(3.55, 1.48, 0);
  const doorRedStripe = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.14, 2.76), akRedMat);
  doorRedStripe.position.set(3.55, 1.85, 0);
  suspensionGroup.add(cabSkirt, doorRedStripe);

  // Tinted Raked Windshield + Sun Visor + Side Windows
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.96, 2.18), cabGlassMat);
  windshield.position.set(4.56, 3.36, 0);
  windshield.rotation.z = 0.28;
  suspensionGroup.add(windshield);

  const sunVisor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 2.52), blackChassisMat);
  sunVisor.position.set(4.52, 3.88, 0);
  sunVisor.rotation.z = -0.15;
  suspensionGroup.add(sunVisor);

  [-1.34, 1.34].forEach(wz => {
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.85, 0.08), cabGlassMat);
    sideWin.position.set(3.65, 3.32, wz);
    suspensionGroup.add(sideWin);
  });

  // Realistic Heavy-Duty Wing Mirrors on Twin Tubular Brackets
  [-1.56, 1.56].forEach(mz => {
    const sign = Math.sign(mz);
    const armTop = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6), blackChassisMat);
    armTop.rotation.x = Math.PI / 2;
    armTop.position.set(4.35, 3.55, mz - sign * 0.15);

    const armBot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6), blackChassisMat);
    armBot.rotation.x = Math.PI / 2;
    armBot.position.set(4.35, 2.95, mz - sign * 0.15);

    const mirrorHousing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.24), blackChassisMat);
    mirrorHousing.position.set(4.35, 3.25, mz);

    const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.58), mirrorGlassMat);
    mirrorGlass.rotation.y = -Math.PI / 2;
    mirrorGlass.position.set(4.26, 3.25, mz);

    suspensionGroup.add(armTop, armBot, mirrorHousing, mirrorGlass);
  });

  // Aluminum Perforated Entry Steps & Chrome Grab Rails
  [-1.32, 1.32].forEach(sz => {
    const stepBox = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.28), brushedSteelMat);
    stepBox.position.set(3.85, 0.85, sz);
    const grabRail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.25, 6), chromeMat);
    grabRail.position.set(3.15, 2.35, sz + Math.sign(sz) * 0.05);
    suspensionGroup.add(stepBox, grabRail);
  });

  // Roof Beacon Bar + Air Horns
  const beaconBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 1.55), amberGlowMat);
  beaconBar.position.set(3.55, 4.14, 0);
  suspensionGroup.add(beaconBar);

  // Dual Vertical Chrome Exhaust Stacks with Heat Guards + Heavy Black Winch Rack behind Cab
  [-1.12, 1.12].forEach(ez => {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.4, 10), chromeMat);
    stack.position.set(2.15, 2.85, ez);
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.6, 10), blackChassisMat);
    guard.position.set(2.15, 2.25, ez);
    suspensionGroup.add(stack, guard);
  });

  const headacheRack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 2.32), blackChassisMat);
  headacheRack.position.set(1.85, 2.3, 0);
  headacheRack.castShadow = true;
  suspensionGroup.add(headacheRack);

  const winchDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.35, 14), brushedSteelMat);
  winchDrum.rotation.x = Math.PI / 2;
  winchDrum.position.set(1.5, 1.82, 0);
  suspensionGroup.add(winchDrum);

  // Aluminum Cylindrical Fuel Tanks + Black Mounting Straps
  [-1.12, 1.12].forEach(tz => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.75, 14), chromeMat);
    tank.rotation.z = Math.PI / 2;
    tank.position.set(3.15, 0.96, tz);
    suspensionGroup.add(tank);
  });

  // Black Rear Tandem Axle Fenders + Mudflaps
  const rearFender = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.14, 2.75), blackChassisMat);
  rearFender.position.set(1.05, 1.52, 0);
  suspensionGroup.add(rearFender);

  // Fifth-Wheel Hitch Plate
  const fifthWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.18, 16), brushedSteelMat);
  fifthWheel.position.set(0.95, 1.3, 0);
  suspensionGroup.add(fifthWheel);

  tractorGroup.add(suspensionGroup);

  // Tractor Truck Wheels (6 large deep-tread wheels: Front Steer + Dual Rear Drive)
  [6.0, 1.8, 0.25].forEach(wx => {
    const wL = createRealisticWheel(0.7, 0.44);
    wL.position.set(wx, 0.7, 1.24);
    const wR = createRealisticWheel(0.7, 0.44);
    wR.position.set(wx, 0.7, -1.24);
    tractorGroup.add(wL, wR);
  });
  rigGroup.add(tractorGroup);

  // --- B) Heavy Low-Boy Gooseneck Flatbed Trailer (local x: -14.8 to +1.1) ---
  const trailerGroup = new THREE.Group();

  // Articulated Gooseneck Frame + Hydraulic Cylinders
  const gooseneck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.36, 2.35), blackChassisMat);
  gooseneck.position.set(0.25, 1.38, 0);
  trailerGroup.add(gooseneck);

  const deckLength = 15.2;
  const trailerDeck = new THREE.Mesh(new THREE.BoxGeometry(deckLength, 0.42, 3.18), blackChassisMat);
  trailerDeck.position.set(-7.6, 1.18, 0);
  trailerDeck.castShadow = true;
  trailerDeck.receiveShadow = true;
  trailerGroup.add(trailerDeck);

  // DOT Red & Yellow Reflective Chevron Side Rails
  for (let sx = -14.6; sx <= -0.6; sx += 1.45) {
    const stripMat = Math.floor(Math.abs(sx) / 1.45) % 2 === 0 ? amberGlowMat : akRedMat;
    const chevron = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 3.24), stripMat);
    chevron.position.set(sx, 1.24, 0);
    trailerGroup.add(chevron);
  }

  // Trailer Rear LED Brake Lights
  [-1.18, 1.18].forEach(tz => {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.38), redLightMat);
    tail.position.set(-15.25, 1.14, tz);
    trailerGroup.add(tail);
  });

  // Triple Tandem Rear Heavy-Haul Axles (6 wheels)
  [-13.8, -12.3, -10.8].forEach(tx => {
    const twL = createRealisticWheel(0.58, 0.4);
    twL.position.set(tx, 0.58, 1.32);
    const twR = createRealisticWheel(0.58, 0.4);
    twR.position.set(tx, 0.58, -1.32);
    trailerGroup.add(twL, twR);
  });
  rigGroup.add(trailerGroup);

  // --- C) Rear Towed Heavy-Haul Bogie Dolly (local x: -23.6 to -16.8) ---
  const towedDollyGroup = new THREE.Group();
  towedDollyGroup.position.set(-20.2, 0, 0.1);

  const dollyBed = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.36, 2.95), blackChassisMat);
  dollyBed.position.y = 0.88;
  dollyBed.castShadow = true;
  towedDollyGroup.add(dollyBed);

  const dollyTrim = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.12, 3.0), industrialYellowMat);
  dollyTrim.position.y = 0.94;
  towedDollyGroup.add(dollyTrim);

  // Dolly Tandem Axles (4 wheels)
  [-2.2, 2.2].forEach(dx => {
    const dwL = createRealisticWheel(0.5, 0.36);
    dwL.position.set(dx, 0.5, 1.26);
    const dwR = createRealisticWheel(0.5, 0.36);
    dwR.position.set(dx, 0.5, -1.26);
    towedDollyGroup.add(dwL, dwR);
  });
  rigGroup.add(towedDollyGroup);

  // --- D) THREE SEPARATE GROUNDED BEVELLED 3D CONCRETE ARCHITECTURAL TILES ---
  // 1. "AK CONSULTING" on Forward Flatbed A-Frame Cradle
  const tileAK = createBevelledConcreteTile('AK CONSULTING', 'STRUCTURAL MONOLITH // 01', 7.2, 2.15, 1.05, '#d01313');
  tileAK.position.set(-3.8, 2.55, 0.18);
  tileAK.rotation.y = -0.1;
  rigGroup.add(tileAK);

  // Heavy Yellow Steel A-Frame Support Crutches anchored to Trailer Deck
  [-2.2, 2.2].forEach(ax => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.9, 0.2), industrialYellowMat);
    strut.position.set(-3.8 + ax, 2.15, -0.58);
    strut.rotation.x = 0.2;
    rigGroup.add(strut);
  });

  // 2. "CONSULTING" on Rear Flatbed Steel Saddles (clearly separated horizontally from Tile 1!)
  const tileConsulting = createBevelledConcreteTile('CONSULTING', 'ENGINEERING MONOLITH // 02', 6.1, 1.95, 1.0, '#eab308');
  tileConsulting.position.set(-11.4, 2.42, 0.25);
  tileConsulting.rotation.y = -0.09;
  rigGroup.add(tileConsulting);

  [-1.9, 1.9].forEach(ax => {
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.7, 0.2), darkSteelMat);
    saddle.position.set(-11.4 + ax, 2.05, -0.5);
    saddle.rotation.x = 0.2;
    rigGroup.add(saddle);
  });

  // 3. "CONSTRUCTION" on Towed Heavy-Haul Bogie Dolly
  const tileConstruction = createBevelledConcreteTile('CONSTRUCTION', 'INFRASTRUCTURE MONOLITH // 03', 6.4, 1.95, 1.0, '#d01313');
  tileConstruction.position.set(0, 2.1, 0.15);
  tileConstruction.rotation.y = -0.08;
  towedDollyGroup.add(tileConstruction);

  // --- E) CONTINUOUS LINKED 3D INDUSTRIAL TOW CHAINS ---
  // Tractor Winch Tower -> "AK CONSULTING" Forward Lugs
  const chainWinch1 = createSteelChain(
    new THREE.Vector3(1.5, 2.05, 0.65),
    new THREE.Vector3(-0.6, 3.65, 0.45),
    0.26,
    18,
    chromeMat
  );
  const chainWinch2 = createSteelChain(
    new THREE.Vector3(1.5, 1.72, -0.55),
    new THREE.Vector3(-0.3, 1.85, 0.15),
    0.2,
    14,
    brushedSteelMat
  );
  rigGroup.add(chainWinch1, chainWinch2);

  // "AK CONSULTING" -> "CONSULTING" Coupling Restraint Chain
  const chainInterTiles = createSteelChain(
    new THREE.Vector3(-7.3, 2.2, 0.22),
    new THREE.Vector3(-8.4, 2.2, 0.28),
    0.2,
    10,
    chromeMat
  );
  rigGroup.add(chainInterTiles);

  // Main Flatbed Hitch -> Towed Bogie Dolly ("CONSTRUCTION") Heavy Tow Chains
  const towChain1 = createSteelChain(
    new THREE.Vector3(-15.1, 1.12, 0.72),
    new THREE.Vector3(-16.6, 1.18, 0.72),
    0.3,
    12,
    chromeMat
  );
  const towChain2 = createSteelChain(
    new THREE.Vector3(-15.1, 1.12, -0.72),
    new THREE.Vector3(-16.6, 1.18, -0.45),
    0.3,
    12,
    chromeMat
  );
  rigGroup.add(towChain1, towChain2);

  scene.add(rigGroup);

  // 12. Subtle Atmospheric Construction Dust Motes
  const dustCount = isMobile ? 80 : 160;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.35) * 62;
    dustPos[i * 3 + 1] = Math.random() * 16 + 0.3;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 26;
  }
  const dustGeom = new THREE.BufferGeometry();
  dustGeom.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xfde68a,
    size: 0.2,
    transparent: true,
    opacity: 0.38,
    blending: THREE.AdditiveBlending
  });
  const dustParticles = new THREE.Points(dustGeom, dustMat);
  scene.add(dustParticles);

  // 13. Mouse & Scroll Interaction State + Performance Observer
  let mouseX = 0;
  let mouseY = 0;
  let scrollProgress = 0;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  heroSection.addEventListener('mousemove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  });

  heroSection.addEventListener('mouseleave', () => {
    mouseX = 0;
    mouseY = 0;
  });

  window.addEventListener('scroll', () => {
    const h = heroSection.offsetHeight || 800;
    scrollProgress = Math.max(0, Math.min(1, window.scrollY / h));
  }, { passive: true });

  let isHeroVisible = true;
  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      isHeroVisible = entry.isIntersecting;
      if (isHeroVisible) requestAnimationFrame(renderLoop);
    });
  }, { threshold: 0.02 });
  heroObserver.observe(heroSection);

  window.addEventListener('resize', () => {
    if (!heroSection || !renderer) return;
    width = heroSection.clientWidth || window.innerWidth;
    height = heroSection.clientHeight || window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    camDefaults = getCameraDefaults();
  });

  // 14. CONTINUOUS SEAMLESS MOVING HAUL LOOP WITH ACCELERATION, CRUISE & DECELERATION
  const clock = new THREE.Clock();
  const cycleDuration = 26.0;
  const startOffsetSec = 5.0; // Opens smoothly entering & cruising right across lower-center & right
  const minWorldX = -24.0;    // Offscreen left approach
  const maxWorldX = 48.0;     // Offscreen right exit
  let prevRigX = null;

  function computeRigX(phase) {
    // 0.00 -> 0.14: Smooth acceleration from left (-24 to +4)
    // 0.14 -> 0.80: Long steady loaded cruise across showcase (+4 to +24)
    // 0.80 -> 1.00: Smooth acceleration off right horizon (+24 to +48)
    if (phase < 0.14) {
      const p = phase / 0.14;
      const easeIn = p * p;
      return minWorldX + (4.0 - minWorldX) * easeIn;
    }
    if (phase < 0.80) {
      const p = (phase - 0.14) / 0.66;
      return 4.0 + (24.0 - 4.0) * p;
    }
    const p = (phase - 0.80) / 0.20;
    const easeOut = p * p;
    return 24.0 + (maxWorldX - 24.0) * easeOut;
  }

  function renderLoop() {
    if (!isHeroVisible) return;
    requestAnimationFrame(renderLoop);

    const elapsed = clock.getElapsedTime();

    if (prefersReduced) {
      rigGroup.position.x = 13.5;
      camera.position.set(camDefaults.x, camDefaults.y, camDefaults.z);
      camera.lookAt(camDefaults.lookX, camDefaults.lookY, camDefaults.lookZ);
      renderer.render(scene, camera);
      return;
    }

    // 1. Continuous Horizontal Physical Translation of the Entire Convoy
    const cyclePos = (elapsed + startOffsetSec) % cycleDuration;
    const phase = cyclePos / cycleDuration;
    const currentRigX = computeRigX(phase);

    if (prevRigX === null) prevRigX = currentRigX;
    const deltaX = currentRigX - prevRigX;
    const isWrapFrame = deltaX < -10;
    rigGroup.position.x = currentRigX;
    prevRigX = currentRigX;

    // 2. Synchronized Physical Rotation of All 20 Truck, Trailer & Dolly Wheels
    if (!isWrapFrame) {
      animatedWheels.forEach(w => {
        w.mesh.rotation.z -= deltaX / w.radius;
      });
    }

    // 3. Realistic Suspension Pitch, Towed Dolly Bounce & Load Sway
    const speedFactor = isWrapFrame ? 0 : Math.min(1.5, Math.abs(deltaX) * 35);
    suspensionGroup.position.y = Math.sin(elapsed * 8.5) * 0.032 * (0.4 + speedFactor);
    suspensionGroup.rotation.z = Math.cos(elapsed * 4.2) * 0.004 * speedFactor;
    towedDollyGroup.position.y = Math.sin(elapsed * 7.8 + 1.1) * 0.025 * (0.4 + speedFactor);
    towedDollyGroup.rotation.z = Math.sin(elapsed * 2.4) * 0.007;

    tileAK.rotation.z = Math.sin(elapsed * 1.8) * 0.005;
    tileConsulting.rotation.z = Math.sin(elapsed * 1.9 + 0.5) * 0.005;
    tileConstruction.rotation.z = Math.sin(elapsed * 2.1 + 1.0) * 0.006;

    // 4. Lattice Tower Crane Slewing & Aviation Warning Beacons
    primaryCrane.jibPivot.rotation.y = 0.25 + Math.sin(elapsed * 0.22) * 0.18;
    secondaryCrane.jibPivot.rotation.y = -0.5 + Math.cos(elapsed * 0.18) * 0.14;
    primaryCrane.beaconOrb.scale.setScalar(Math.sin(elapsed * 4.0) > 0 ? 1.25 : 0.75);

    // 5. Atmospheric Dust Drift
    dustParticles.rotation.y = elapsed * 0.01;
    dustParticles.position.x = Math.sin(elapsed * 0.2) * 0.5;

    // 6. Subtle Mouse-Responsive & Scroll-Responsive Camera Parallax
    const desiredCamX = camDefaults.x + mouseX * 1.8 + scrollProgress * 1.2;
    const desiredCamY = camDefaults.y + mouseY * 0.9 + scrollProgress * 1.8;
    const desiredCamZ = camDefaults.z - Math.abs(mouseX) * 0.6 + scrollProgress * 2.0;

    camera.position.x += (desiredCamX - camera.position.x) * 0.05;
    camera.position.y += (desiredCamY - camera.position.y) * 0.05;
    camera.position.z += (desiredCamZ - camera.position.z) * 0.05;
    camera.lookAt(camDefaults.lookX, camDefaults.lookY - scrollProgress * 0.7, camDefaults.lookZ);

    renderer.render(scene, camera);
  }

  requestAnimationFrame(renderLoop);
}

/* ==========================================================================
   12. INTERACTIVE 3D PROJECT CARDS (TILT & DYNAMIC LIGHT GLARE)
   ========================================================================== */
function init3DProjectCards() {
  const cards = document.querySelectorAll('.project-card');
  if (cards.length === 0) return;

  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  if (isTouchDevice) return; // Touch devices retain standard clean tap behavior

  cards.forEach(card => {
    // Inject dynamic glare sheen element if not already present
    let glare = card.querySelector('.card-glare');
    if (!glare) {
      glare = document.createElement('div');
      glare.className = 'card-glare';
      card.appendChild(glare);
    }

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Calculate subtle 3D rotational tilt
      const rotateX = ((y - centerY) / centerY) * -9;
      const rotateY = ((x - centerX) / centerX) * 9;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-8px) scale3d(1.02, 1.02, 1.02)`;

      // Dynamic light reflection sheen moving across the card
      glare.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0) 65%)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      glare.style.background = '';
    });
  });
}

/* ==========================================================================
   13. SCROLL-TRIGGERED REVEAL ANIMATIONS
   ========================================================================== */
function initScrollReveals() {
  const revealElements = document.querySelectorAll(
    '.reveal-on-scroll, .subsidiary-card, .pillar-card, .stat-card, .sust-item'
  );

  if (revealElements.length === 0 || typeof IntersectionObserver === 'undefined') return;

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => {
    if (!el.classList.contains('reveal-on-scroll')) {
      el.classList.add('reveal-on-scroll');
    }
    revealObserver.observe(el);
  });
}


/* ==========================================================================
   14. SECTORS SECTION — 3D CRANE INSTALLING ARCHITECTURAL SECTOR CARDS
   ========================================================================== */
function initSectorsCraneAssembly() {
  const section = document.getElementById('sectors');
  const bgCanvas = document.getElementById('sectorsCraneBgCanvas');
  const canvas = document.getElementById('sectorsCraneCanvas');
  const grid = document.getElementById('sectorsGrid');
  const cards = Array.from(document.querySelectorAll('#sectorsGrid .sector-card'));

  if (!section || !grid || cards.length === 0) return;

  // Force eager decode of sector photography so 3D slabs match card imagery
  cards.forEach(c => {
    const img = c.querySelector('.sector-media img');
    if (img) img.loading = 'eager';
  });

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function hasWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) {
      return false;
    }
  }

  // Graceful fallback only if reduced-motion or WebGL unavailable
  if (prefersReduced || !hasWebGL() || typeof THREE === 'undefined' || !canvas) {
    cards.forEach(c => c.classList.remove('crane-pending'));
    if (bgCanvas) bgCanvas.style.display = 'none';
    if (canvas) canvas.style.display = 'none';
    return;
  }

  // Place cards in crisp footprint waiting state with zero layout shift
  cards.forEach(c => c.classList.add('crane-pending'));

  let width = section.clientWidth || window.innerWidth;
  let height = section.clientHeight || 900;
  let isMobile = width <= 768;

  // 1. Synchronized Dual Scenes & Shared Camera (1 world unit at z = 0 == 1 CSS pixel!)
  const bgScene = new THREE.Scene(); // z-index: 2 -> Tall vertical mast & concrete foundation behind cards
  const scene = new THREE.Scene();   // z-index: 6 -> Massive upper turret, jib, trolley, cables, hook & lifted box
  const fov = 34;
  const camera = new THREE.PerspectiveCamera(fov, width / height, 10, 12000);

  function computeCamDist(h) {
    return h / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)));
  }
  let camDist = computeCamDist(height);
  camera.position.set(0, 0, camDist);

  let bgRenderer = null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    if (bgCanvas) {
      bgRenderer = new THREE.WebGLRenderer({
        canvas: bgCanvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
      bgRenderer.setSize(width, height);
      bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2));
      bgRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      bgRenderer.toneMappingExposure = 1.1;
    }
  } catch (err) {
    cards.forEach(c => c.classList.remove('crane-pending'));
    return;
  }

  // 2. Identical Architectural Daylight Lighting Across Both Layers
  function addSiteLighting(targetScene) {
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.18);
    const key = new THREE.DirectionalLight(0xfffdf9, 1.55);
    key.position.set(420, 650, 900);
    const rim = new THREE.DirectionalLight(0xe2e8f0, 0.78);
    rim.position.set(-500, 300, 450);
    targetScene.add(hemi, key, rim);
  }
  addSiteLighting(bgScene);
  addSiteLighting(scene);

  // 3. Industrial Engineering Materials
  const craneYellowMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.28,
    metalness: 0.44
  });
  const akRedMat = new THREE.MeshStandardMaterial({
    color: 0xd01313,
    roughness: 0.32,
    metalness: 0.45
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.36,
    metalness: 0.85
  });
  const steelCableMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.28,
    metalness: 0.9
  });
  const concreteLightMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.68,
    metalness: 0.08
  });
  const concreteBallastMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.78,
    metalness: 0.1
  });
  const brushedEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.26,
    metalness: 0.78
  });
  const cabGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.1,
    metalness: 0.92,
    transparent: true,
    opacity: 0.88
  });
  const amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

  // Soft Radial Drop Shadow Texture for Suspended Cards & Pickup Pad
  function createDropShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 25, 128, 128, 126);
    g.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
    g.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
    g.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: createDropShadowTexture(),
      transparent: true,
      opacity: 0.7,
      depthWrite: false
    })
  );
  shadowPlane.visible = false;
  scene.add(shadowPlane);

  // 4. Massive Permanent Yellow Tower Crane (Monumental Full-Section Mast + Upper Working Jib)
  const mastRoot = new THREE.Group(); // Rendered in bgScene behind cards
  const mastGroup = new THREE.Group();
  mastRoot.add(mastGroup);
  bgScene.add(mastRoot);

  const craneRoot = new THREE.Group(); // Rendered in scene above grid & sky bay
  scene.add(craneRoot);

  let craneBaseX = 460;
  let craneBaseY = 400;
  const craneBaseZ = 24;
  let currentMastH = 1200;

  function buildFullHeightMast(mastH) {
    while (mastGroup.children.length > 0) {
      mastGroup.remove(mastGroup.children[0]);
    }
    const halfM = 17;
    [[-halfM, -halfM], [halfM, -halfM], [-halfM, halfM], [halfM, halfM]].forEach(([mx, mz]) => {
      const chord = new THREE.Mesh(new THREE.BoxGeometry(4.6, mastH, 4.6), craneYellowMat);
      chord.position.set(mx, -mastH / 2, mz);
      mastGroup.add(chord);
    });
    const bayStep = isMobile ? 54 : 38;
    for (let my = -18; my > -mastH + 18; my -= bayStep) {
      const collar = new THREE.Mesh(
        new THREE.BoxGeometry(38, 3.2, 38),
        (Math.abs(my) % (bayStep * 3) < 10) ? akRedMat : craneYellowMat
      );
      collar.position.y = my;
      mastGroup.add(collar);

      const diagA = new THREE.Mesh(new THREE.BoxGeometry(2.6, 46, 2.6), craneYellowMat);
      diagA.position.set(0, my - bayStep * 0.45, halfM);
      diagA.rotation.z = 0.68;
      mastGroup.add(diagA);

      const diagB = new THREE.Mesh(new THREE.BoxGeometry(2.4, 46, 2.4), craneYellowMat);
      diagB.position.set(0, my - bayStep * 0.45, -halfM);
      diagB.rotation.z = -0.68;
      mastGroup.add(diagB);
    }

    // Heavy Reinforced Concrete Pier Foundation & Cross Outriggers at Section Base
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(72, 20, 72), brushedEdgeMat);
    basePlinth.position.y = -mastH - 10;
    const baseFooting = new THREE.Mesh(new THREE.BoxGeometry(108, 12, 108), concreteBallastMat);
    baseFooting.position.y = -mastH - 22;
    const mastShoe = new THREE.Mesh(new THREE.BoxGeometry(46, 10, 46), darkSteelMat);
    mastShoe.position.y = -mastH;
    mastGroup.add(basePlinth, baseFooting, mastShoe);
  }

  // Upper Climbing Collar Ring (visible cleanly right below turret in FgScene)
  const collarTop = new THREE.Mesh(new THREE.BoxGeometry(44, 18, 44), darkSteelMat);
  collarTop.position.y = -11;
  const yellowThroat = new THREE.Mesh(new THREE.BoxGeometry(38, 30, 38), craneYellowMat);
  yellowThroat.position.y = -28;
  craneRoot.add(collarTop, yellowThroat);

  // Massive Slewing Turret, Operator Cabin, Counterweights & Lattice Jib Pivot
  const boomPivot = new THREE.Group();
  const slewingRing = new THREE.Mesh(new THREE.CylinderGeometry(20, 22, 12, 24), darkSteelMat);
  boomPivot.add(slewingRing);

  // Detailed Industrial Operator Cabin + Walkway Rail + Catwalk
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(30, 30, 24), cabGlassMat);
  cabBody.position.set(-18, 18, 22);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(33, 5, 27), craneYellowMat);
  cabRoof.position.set(-18, 34, 22);
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(34, 4, 28), darkSteelMat);
  cabFloor.position.set(-18, 3, 22);
  const cabDoorTrim = new THREE.Mesh(new THREE.BoxGeometry(28, 3.5, 25), akRedMat);
  cabDoorTrim.position.set(-18, 30, 22);
  boomPivot.add(cabBody, cabRoof, cabFloor, cabDoorTrim);

  // Tall Red & Yellow Lattice Apex A-Frame Spire
  const apexSpire = new THREE.Mesh(new THREE.ConeGeometry(19, 68, 4), akRedMat);
  apexSpire.position.set(0, 40, 0);
  const apexBase = new THREE.Mesh(new THREE.BoxGeometry(30, 10, 30), craneYellowMat);
  apexBase.position.set(0, 8, 0);
  boomPivot.add(apexBase, apexSpire);

  // Long Counter-Jib + Heavy Concrete Ballast Counterweight Blocks (+X rear side)
  const counterLen = 155;
  const counterJib = new THREE.Mesh(new THREE.BoxGeometry(counterLen, 10, 22), craneYellowMat);
  counterJib.position.set(counterLen / 2, 12, 0);
  const counterRail = new THREE.Mesh(new THREE.BoxGeometry(counterLen - 12, 3, 24), darkSteelMat);
  counterRail.position.set(counterLen / 2, 18, 0);
  boomPivot.add(counterJib, counterRail);
  for (let c = 0; c < 4; c++) {
    const cw = new THREE.Mesh(new THREE.BoxGeometry(16, 30, 28), concreteBallastMat);
    cw.position.set(counterLen - 16 - c * 19, 10, 0);
    const cwBand = new THREE.Mesh(new THREE.BoxGeometry(17, 4, 29), c % 2 === 0 ? craneYellowMat : akRedMat);
    cwBand.position.set(counterLen - 16 - c * 19, 20, 0);
    boomPivot.add(cw, cwBand);
  }

  // Dynamic Sweeping Horizontal Lattice Main Jib (-X front span)
  const workingBoomGroup = new THREE.Group();
  let currentBoomLen = 1080;

  function buildBoomGeometry(len) {
    while (workingBoomGroup.children.length > 0) {
      workingBoomGroup.remove(workingBoomGroup.children[0]);
    }
    const chordTop = new THREE.Mesh(new THREE.BoxGeometry(len, 4.2, 4.2), craneYellowMat);
    chordTop.position.set(-len / 2, 26, 0);
    const chordBotF = new THREE.Mesh(new THREE.BoxGeometry(len, 4, 4), craneYellowMat);
    chordBotF.position.set(-len / 2, 6, 11);
    const chordBotB = chordBotF.clone();
    chordBotB.position.z = -11;
    workingBoomGroup.add(chordTop, chordBotF, chordBotB);

    const step = isMobile ? 42 : 30;
    for (let bx = -16; bx > -len + 12; bx -= step) {
      const strutF = new THREE.Mesh(new THREE.BoxGeometry(2.2, 23, 2.2), craneYellowMat);
      strutF.position.set(bx, 16, 5.5);
      strutF.rotation.z = 0.48;
      strutF.rotation.x = 0.42;
      const strutB = new THREE.Mesh(new THREE.BoxGeometry(2.2, 23, 2.2), craneYellowMat);
      strutB.position.set(bx, 16, -5.5);
      strutB.rotation.z = -0.48;
      strutB.rotation.x = -0.42;
      workingBoomGroup.add(strutF, strutB);
    }

    // Jib Tip Head Sheave Block & AK Red End Cap
    const tipCap = new THREE.Mesh(new THREE.BoxGeometry(16, 22, 24), akRedMat);
    tipCap.position.set(-len, 15, 0);
    workingBoomGroup.add(tipCap);

    // Steel Forestay & Backstay Tension Cables from Apex Spire
    const stayMat = new THREE.LineBasicMaterial({ color: 0x334155 });
    [0.52, 0.85].forEach(frac => {
      const fStay = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 70, 0),
          new THREE.Vector3(-len * frac, 26, 0)
        ]),
        stayMat
      );
      workingBoomGroup.add(fStay);
    });
    const bStay = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 70, 0),
        new THREE.Vector3(counterLen - 12, 18, 0)
      ]),
      stayMat
    );
    workingBoomGroup.add(bStay);
  }
  buildBoomGeometry(currentBoomLen);
  boomPivot.add(workingBoomGroup);

  // Heavy Red Traveling Trolley with Dual Bogie Wheels
  const trolleyGroup = new THREE.Group();
  trolleyGroup.position.set(-220, 4, 0);
  const trolleyBody = new THREE.Mesh(new THREE.BoxGeometry(36, 12, 28), akRedMat);
  trolleyGroup.add(trolleyBody);
  [[-12, 12], [12, 12], [-12, -12], [12, -12]].forEach(([wx, wz]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 3, 12), darkSteelMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 5, wz);
    trolleyGroup.add(wheel);
  });

  // Twin Braided Steel Hoist Cables
  const cableUnitGeom = new THREE.CylinderGeometry(1.5, 1.5, 1, 8);
  const cableL = new THREE.Mesh(cableUnitGeom, steelCableMat);
  const cableR = new THREE.Mesh(cableUnitGeom, steelCableMat);
  cableL.position.set(-6, -20, 0);
  cableR.position.set(6, -20, 0);
  trolleyGroup.add(cableL, cableR);

  // Forged Yellow-and-Black Sheave Hook Block
  const hookBlockGroup = new THREE.Group();
  const sheaveBox = new THREE.Mesh(new THREE.BoxGeometry(22, 18, 12), craneYellowMat);
  const sheaveTrim = new THREE.Mesh(new THREE.BoxGeometry(23, 4.5, 13), darkSteelMat);
  sheaveTrim.position.y = -4.5;
  const hookStem = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 9, 8), darkSteelMat);
  hookStem.position.y = -12;
  const hookCurve = new THREE.Mesh(new THREE.TorusGeometry(6.2, 2.2, 8, 14, Math.PI * 1.35), akRedMat);
  hookCurve.position.set(0, -19, 0);
  hookCurve.rotation.z = Math.PI * 0.7;
  hookBlockGroup.add(sheaveBox, sheaveTrim, hookStem, hookCurve);
  trolleyGroup.add(hookBlockGroup);

  // 2 Angled Steel Rigging Bridle Slings connecting Hook -> Card Top Shackles
  const slingsGroup = new THREE.Group();
  const slingLines = [];
  for (let s = 0; s < 2; s++) {
    const geom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(s === 0 ? -50 : 50, -32, 0)
    ]);
    const line = new THREE.Line(geom, new THREE.LineBasicMaterial({ color: 0x1e293b }));
    slingLines.push(line);
    slingsGroup.add(line);
  }
  hookBlockGroup.add(slingsGroup);

  // Aviation Beacon on Apex
  const beaconOrb = new THREE.Mesh(new THREE.SphereGeometry(4, 10, 10), amberMat);
  beaconOrb.position.set(0, 74, 0);
  boomPivot.add(beaconOrb);

  boomPivot.add(trolleyGroup);
  craneRoot.add(boomPivot);

  // 5. Build High-DPI Architectural Portfolio 3D Block Textures & Mesh Builder
  function createSectorSlabTexture(cardEl, cardW, cardH) {
    const scale = 2;
    const cw = Math.max(256, Math.round(cardW * scale));
    const ch = Math.max(220, Math.round(cardH * scale));
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext('2d');

    // Clean warm-white portfolio card ground
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);

    // Subtle hairline architectural border
    ctx.strokeStyle = '#e5e4de';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, cw - 3, ch - 3);

    // Top 16:10 photographic banner (cover crop)
    const mediaH = Math.round(cw * (10 / 16));
    const imgEl = cardEl.querySelector('.sector-media img');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, cw, mediaH);

    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      try {
        const iw = imgEl.naturalWidth;
        const ih = imgEl.naturalHeight;
        const targetRatio = cw / mediaH;
        const imgRatio = iw / ih;
        let sx = 0, sy = 0, sw = iw, sh = ih;
        if (imgRatio > targetRatio) {
          sw = ih * targetRatio;
          sx = (iw - sw) / 2;
        } else {
          sh = iw / targetRatio;
          sy = (ih - sh) / 2;
        }
        ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, cw, mediaH);
      } catch (e) {}
    }

    // Bottom vignette + index badge
    const scrim = ctx.createLinearGradient(0, mediaH * 0.45, 0, mediaH);
    scrim.addColorStop(0, 'rgba(11, 22, 44, 0)');
    scrim.addColorStop(1, 'rgba(11, 22, 44, 0.52)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, cw, mediaH);

    const indexText = (cardEl.querySelector('.sector-index')?.textContent || '').trim();
    if (indexText) {
      const bx = 14 * scale;
      const by = mediaH - 30 * scale;
      const bw = 34 * scale;
      const bh = 20 * scale;
      ctx.fillStyle = 'rgba(11, 22, 44, 0.72)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#d01313';
      ctx.fillRect(bx, by, 3 * scale, bh);
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${11 * scale}px Montserrat, sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.fillText(indexText, bx + 9 * scale, by + bh / 2);
    }

    const padX = 20 * scale;
    const isCompact = cardEl.classList.contains('sector-compact');
    const titleSize = (isCompact ? 16 : 18) * scale;
    const bodySize = (isCompact ? 12.2 : 13) * scale;
    let curY = mediaH + (isCompact ? 16 : 20) * scale;

    // Sector Title
    const titleText = (cardEl.querySelector('.sector-title')?.textContent || '').trim();
    ctx.fillStyle = '#0b162c';
    ctx.font = `700 ${titleSize}px Montserrat, Poppins, sans-serif`;
    ctx.textBaseline = 'top';
    ctx.fillText(titleText, padX, curY);
    curY += titleSize + 9 * scale;

    // Wrapped Sector Description
    const descText = (cardEl.querySelector('.sector-text')?.textContent || '').trim();
    ctx.fillStyle = '#526072';
    ctx.font = `400 ${bodySize}px Poppins, sans-serif`;
    const maxLineW = cw - padX * 2;
    const words = descText.split(/\s+/);
    let line = '';
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      if (ctx.measureText(testLine).width > maxLineW && n > 0) {
        ctx.fillText(line.trim(), padX, curY);
        line = words[n] + ' ';
        curY += 18 * scale;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), padX, curY);

    // Subtle footer indicator
    ctx.fillStyle = '#0b162c';
    ctx.font = `600 ${10.5 * scale}px Montserrat, sans-serif`;
    ctx.fillText('EXPLORE DOMAIN', padX, ch - 24 * scale);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function buildSuspended3DCardMesh(cardEl, cardW, cardH) {
    const group = new THREE.Group();
    const depth = 26;

    // Extruded chamfered light-concrete slab
    const hw = cardW / 2;
    const hh = cardH / 2;
    const r = 10;
    const shape = new THREE.Shape();
    shape.moveTo(-hw + r, -hh);
    shape.lineTo(hw - r, -hh);
    shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
    shape.lineTo(hw, hh - r);
    shape.quadraticCurveTo(hw, hh, hw - r, hh);
    shape.lineTo(-hw + r, hh);
    shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
    shape.lineTo(-hw, -hh + r);
    shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: true,
      bevelThickness: 4,
      bevelSize: 3,
      bevelSegments: 2
    });
    geom.translate(0, 0, -depth / 2);

    const bodyMesh = new THREE.Mesh(geom, concreteLightMat);
    group.add(bodyMesh);

    // Metallic Side Reinforcement Collar
    const edgeStrip = new THREE.Mesh(new THREE.BoxGeometry(cardW + 4, 5, depth + 6), brushedEdgeMat);
    edgeStrip.position.y = -hh;
    group.add(edgeStrip);

    // Crisp Front Facade Plane (Normalized UVs, calibrated unwashed tone)
    const faceTex = createSectorSlabTexture(cardEl, cardW, cardH);
    if (THREE.SRGBColorSpace) faceTex.colorSpace = THREE.SRGBColorSpace;
    const faceMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(cardW - 4, cardH - 4),
      new THREE.MeshBasicMaterial({ map: faceTex, toneMapped: false })
    );
    faceMesh.position.z = depth / 2 + 4.5;
    group.add(faceMesh);

    // Lifting Shackle Lugs on Top Edge
    [-hw * 0.42, hw * 0.42].forEach(lx => {
      const shackle = new THREE.Mesh(new THREE.TorusGeometry(5.5, 1.8, 6, 12), darkSteelMat);
      shackle.position.set(lx, hh + 6, 0);
      group.add(shackle);
    });

    return group;
  }

  // 6. Crane State Machine & Dynamic Target Measurement
  let targets = [];
  let scaleFactor = 1;
  let activeMesh = null;
  let activeIndex = -1;
  let cardStartTime = 0;
  let isAnimating = false;
  let hasCompleted = false;
  let isVisible = false;
  let mouseX = 0;
  let mouseY = 0;
  let currentYaw = 0.08;
  let currentTrolleyR = 240;
  let currentCableLen = 36;

  function getPerCardDuration() {
    return isMobile ? 0.95 : 1.55; // Slow, smooth, deliberate 7-step crane lift for every card
  }

  function measureTargets() {
    width = section.clientWidth || window.innerWidth;
    height = section.clientHeight || 900;
    isMobile = width <= 768;
    const isPhone = width <= 640;
    scaleFactor = isPhone ? Math.min(0.46, width / 800) : (isMobile ? 0.68 : Math.min(1, width / 1280));

    camDist = computeCamDist(height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    if (bgRenderer) bgRenderer.setSize(width, height);

    const secRect = section.getBoundingClientRect();
    const gridRect = grid.getBoundingClientRect();
    const gridTopOffset = Math.max(115, gridRect.top - secRect.top);
    let maxReach = isPhone ? (width * 0.68) : (isMobile ? 540 : 720);

    targets = cards.map(card => {
      const r = card.getBoundingClientRect();
      const px = (r.left - secRect.left) + r.width / 2;
      const py = (r.top - secRect.top) + r.height / 2;
      const wx = px - width / 2;
      const wy = (height / 2) - py;
      return { card, wx, wy, w: r.width, h: r.height };
    });

    // Anchor crane tower right of header sky bay, keeping counterweights strictly inside viewport
    const gridRightWorld = (gridRect.right - secRect.left) - width / 2;
    craneBaseX = isPhone
      ? width * 0.25
      : (isMobile ? Math.min(width * 0.32, gridRightWorld - 55) : Math.min(width * 0.365, gridRightWorld - 95));

    // Park horizontal jib cleanly inside dedicated sky runway strictly between header border & Row 1
    craneBaseY = (height / 2) - gridTopOffset + (isPhone ? 36 : 38);

    if (isPhone) {
      maxReach = craneBaseX + width * 0.41;
    } else {
      targets.forEach(t => {
        const dist = Math.hypot(craneBaseX - t.wx, 110);
        if (dist + 75 > maxReach) maxReach = dist + 75;
      });
    }

    const unscaledBoom = Math.round(maxReach / scaleFactor);
    if (Math.abs(unscaledBoom - currentBoomLen) > 40) {
      currentBoomLen = unscaledBoom;
      buildBoomGeometry(currentBoomLen);
    }

    // Build tall grounded vertical mast stretching down to section bottom plinth
    const desiredMastH = Math.max(360, Math.round((height / 2 + craneBaseY - 26) / scaleFactor));
    if (Math.abs(desiredMastH - currentMastH) > 45 || mastGroup.children.length === 0) {
      currentMastH = desiredMastH;
      buildFullHeightMast(currentMastH);
    }

    craneRoot.scale.setScalar(scaleFactor);
    mastRoot.scale.setScalar(scaleFactor);
    craneRoot.position.set(craneBaseX, craneBaseY, craneBaseZ);
    mastRoot.position.set(craneBaseX, craneBaseY, craneBaseZ);
  }

  measureTargets();

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function updateRigGeometry(yaw, radius, cableLen, cardW, hasCard) {
    boomPivot.rotation.y = yaw;
    trolleyGroup.position.x = -Math.min(currentBoomLen - 28, Math.max(48, radius));
    const clampedCable = Math.max(22, cableLen);
    cableL.scale.y = clampedCable;
    cableR.scale.y = clampedCable;
    cableL.position.y = -clampedCable / 2;
    cableR.position.y = -clampedCable / 2;
    hookBlockGroup.position.y = -clampedCable;

    slingsGroup.visible = hasCard;
    if (hasCard && cardW) {
      const shackleOffset = (cardW / 2) * 0.42;
      const hookDrop = 28;
      slingLines[0].geometry.setFromPoints([
        new THREE.Vector3(0, -19, 0),
        new THREE.Vector3(-shackleOffset, -hookDrop, 0)
      ]);
      slingLines[1].geometry.setFromPoints([
        new THREE.Vector3(0, -19, 0),
        new THREE.Vector3(shackleOffset, -hookDrop, 0)
      ]);
    }
  }

  // Render standing resting crane immediately upon page load so it is ALWAYS present!
  updateRigGeometry(0.08, currentBoomLen * 0.36, 36, 220, false);
  if (bgRenderer) bgRenderer.render(bgScene, camera);
  renderer.render(scene, camera);

  function startCardLift(idx, nowSec) {
    if (activeMesh) {
      scene.remove(activeMesh);
      activeMesh = null;
    }
    if (idx >= targets.length) {
      // IMPORTANT: Never hide or remove the crane! Transition smoothly into permanent site standing pose.
      isAnimating = false;
      hasCompleted = true;
      shadowPlane.visible = false;
      return;
    }
    activeIndex = idx;
    cardStartTime = nowSec;
    const tgt = targets[idx];
    activeMesh = buildSuspended3DCardMesh(tgt.card, tgt.w, tgt.h);
    scene.add(activeMesh);
  }

  function startAssemblySequence() {
    if (hasCompleted) return; // Preserve installed state permanently
    measureTargets();
    isAnimating = true;
    cards.forEach(c => {
      c.classList.remove('crane-installed');
      c.classList.add('crane-pending');
    });
    if (bgCanvas) bgCanvas.classList.add('active');
    canvas.classList.add('active');
    startCardLift(0, performance.now() / 1000);
    requestAnimationFrame(renderFrame);
  }

  section.addEventListener('mousemove', (e) => {
    if (isMobile) return;
    const r = section.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouseY = -(((e.clientY - r.top) / r.height) * 2 - 1);
  });
  section.addEventListener('mouseleave', () => {
    mouseX = 0;
    mouseY = 0;
  });

  window.addEventListener('resize', () => {
    measureTargets();
    if (!isAnimating) {
      updateRigGeometry(currentYaw, currentTrolleyR, currentCableLen, 220, false);
      if (bgRenderer) bgRenderer.render(bgScene, camera);
      renderer.render(scene, camera);
    }
  });

  // Trigger ONCE when user scrolls to Areas of Expertise; resume permanent crane rendering when returning
  let triggeredOnce = false;
  let rafPending = false;
  function scheduleNextFrame() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      renderFrame();
    });
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      isVisible = entry.isIntersecting;
      if (isVisible && !triggeredOnce) {
        triggeredOnce = true;
        startAssemblySequence();
      } else if (isVisible && (isAnimating || hasCompleted)) {
        scheduleNextFrame();
      }
    });
  }, { threshold: 0.06 });
  observer.observe(section);

  function renderFrame() {
    // Keep advancing installation even if user scrolls briefly near top/bottom of #sectors,
    // and keep permanent idle crane alive whenever #sectors is visible after completion.
    if (!isVisible && !isAnimating) return;

    const nowSec = performance.now() / 1000;
    const perCardDuration = getPerCardDuration();

    if (isAnimating && activeIndex >= 0 && activeIndex < targets.length) {
      const tgt = targets[activeIndex];
      const elapsed = nowSec - cardStartTime;
      const p = Math.min(1, elapsed / perCardDuration);

      // Right-side foreground material pickup pad kept comfortably in view for active row
      const stageX = craneBaseX - (isMobile ? width * 0.16 : Math.min(180, width * 0.15));
      const stageY = Math.min(craneBaseY - (isMobile ? 160 : 195), tgt.wy + 14);
      const stageZ = 64;

      let cardX = stageX;
      let cardY = stageY;
      let cardZ = stageZ;
      let aimX = stageX;
      let aimY = stageY + (tgt.h / 2) + 8;
      let aimZ = stageZ;
      let swingAngle = 0;
      let hookAttached = false;
      let showWaitingOrCarriedBox = true;

      if (p < 0.16) {
        // STEP 1: Next waiting box settles onto pickup pad; empty trolley rolls smoothly along jib toward it
        const sp = easeOutCubic(p / 0.16);
        cardX = stageX + 36 * (1 - sp);
        cardY = stageY;
        cardZ = stageZ;
        aimX = stageX;
        aimY = stageY + (tgt.h / 2) + 56 * (1 - sp * 0.35);
        aimZ = stageZ;
        hookAttached = false;
      } else if (p < 0.30) {
        // STEP 2: Cable pays out slowly and hook lowers onto the box's top shackle lugs
        const dp = easeInOutCubic((p - 0.16) / 0.14);
        cardX = stageX;
        cardY = stageY;
        cardZ = stageZ;
        aimX = stageX;
        aimY = stageY + (tgt.h / 2) + 6 + 36 * (1 - dp);
        aimZ = stageZ;
        hookAttached = dp > 0.85;
      } else if (p < 0.44) {
        // STEP 3: Cable retracts upward, hoisting the box off the pad with realistic heavy pendulum swing
        const hp = easeInOutCubic((p - 0.30) / 0.14);
        cardX = stageX;
        cardY = stageY + 30 * hp;
        cardZ = stageZ + 38 * hp;
        aimX = cardX;
        aimY = cardY + (tgt.h / 2) + 6;
        aimZ = cardZ;
        swingAngle = Math.sin(hp * Math.PI) * 0.048;
        hookAttached = true;
      } else if (p < 0.72) {
        // STEP 4: Trolley traverses smoothly along horizontal jib carrying suspended box to exact grid column
        const tp = easeInOutCubic((p - 0.44) / 0.28);
        cardX = stageX + (tgt.wx - stageX) * tp;
        cardY = (stageY + 30) + ((tgt.wy + 30) - (stageY + 30)) * tp;
        cardZ = (stageZ + 38) - 8 * tp;
        aimX = cardX;
        aimY = cardY + (tgt.h / 2) + 6;
        aimZ = cardZ;
        swingAngle = Math.sin(tp * Math.PI * 2.1) * 0.042 * (1 - tp * 0.4);
        hookAttached = true;
      } else if (p < 0.90) {
        // STEP 5: Slow precision lowering straight down into destination blueprint slot, damping swing to 0
        const lp = easeInOutCubic((p - 0.72) / 0.18);
        cardX = tgt.wx;
        cardY = (tgt.wy + 30) - 30 * lp;
        cardZ = (stageZ + 30) * (1 - lp);
        aimX = cardX;
        aimY = cardY + (tgt.h / 2) + 6;
        aimZ = cardZ;
        swingAngle = Math.sin(lp * Math.PI * 1.5) * 0.014 * (1 - lp);
        hookAttached = true;
      } else if (p < 0.96) {
        // STEP 6: Seamless box settle in exact grid slot, contact shadow merges & hook unlatches
        const rp = (p - 0.90) / 0.06;
        cardX = tgt.wx;
        cardY = tgt.wy;
        cardZ = 0;
        aimX = tgt.wx;
        aimY = tgt.wy + (tgt.h / 2) + 12 + 24 * rp;
        aimZ = 0;
        hookAttached = false;
        showWaitingOrCarriedBox = false;
        if (tgt.card.classList.contains('crane-pending')) {
          tgt.card.classList.remove('crane-pending');
          tgt.card.classList.add('crane-installed');
        }
      } else {
        // STEP 7: Hook retracts upward clear above cards ready to return for next waiting box
        const up = easeOutCubic((p - 0.96) / 0.04);
        aimX = tgt.wx;
        aimY = tgt.wy + (tgt.h / 2) + 36 + 65 * up;
        aimZ = 20 * up;
        hookAttached = false;
        showWaitingOrCarriedBox = false;
      }

      if (activeMesh && showWaitingOrCarriedBox) {
        activeMesh.visible = true;
        activeMesh.position.set(cardX, cardY, cardZ);
        activeMesh.rotation.z = swingAngle;
        activeMesh.rotation.x = Math.abs(swingAngle) * 0.35;

        shadowPlane.visible = true;
        const heightRatio = Math.max(0, Math.min(1, cardZ / 130));
        shadowPlane.position.set(cardX + heightRatio * 12, cardY - heightRatio * 14, 2);
        shadowPlane.scale.set(tgt.w * (1.04 + heightRatio * 0.14), tgt.h * (1.04 + heightRatio * 0.14), 1);
        shadowPlane.material.opacity = 0.56 * (1 - heightRatio * 0.42);
      } else {
        if (activeMesh) activeMesh.visible = false;
        shadowPlane.visible = false;
      }

      // Synchronize boom slew (kept cleanly inside clear sky runway), trolley radius & cable length
      const dx = aimX - craneBaseX;
      const dz = aimZ - craneBaseZ;
      const targetYaw = Math.max(-0.14, Math.min(0.16, Math.atan2(dz, -dx)));
      const targetR = Math.max(48, Math.abs(dx) / Math.max(0.92, Math.cos(targetYaw))) / scaleFactor;
      const targetCableLen = Math.max(24, (craneBaseY - aimY) / scaleFactor - 24);

      if (hookAttached) {
        currentYaw = targetYaw;
        currentTrolleyR = targetR;
        currentCableLen = targetCableLen;
      } else {
        const slewRate = p < 0.16 ? 0.14 : 0.24;
        currentYaw += (targetYaw - currentYaw) * slewRate;
        currentTrolleyR += (targetR - currentTrolleyR) * slewRate;
        currentCableLen += (targetCableLen - currentCableLen) * 0.24;
      }

      updateRigGeometry(currentYaw, currentTrolleyR, currentCableLen, tgt.w / scaleFactor, hookAttached);

      if (p >= 1) {
        startCardLift(activeIndex + 1, nowSec);
      }
    } else if (hasCompleted) {
      // PERMANENT STANDING CONSTRUCTION SITE STATE (NEVER disappears!)
      // Crane rests prominently in open upper-right sky bay with slow living breeze micro-sway
      const parkYaw = 0.08 + Math.sin(nowSec * 0.38) * 0.025;
      const parkR = currentBoomLen * 0.36 + Math.sin(nowSec * 0.28) * 6;
      const parkCable = 34 + Math.sin(nowSec * 0.9) * 1.5;
      currentYaw += (parkYaw - currentYaw) * 0.05;
      currentTrolleyR += (parkR - currentTrolleyR) * 0.05;
      currentCableLen += (parkCable - currentCableLen) * 0.06;
      updateRigGeometry(currentYaw, currentTrolleyR, currentCableLen, 220, false);
    }

    // Gentle Desktop Camera Parallax (keeps z=0 grid coordinates locked cleanly)
    const desiredCamX = isMobile ? 0 : mouseX * 10;
    const desiredCamY = isMobile ? 0 : mouseY * 7;
    camera.position.x += (desiredCamX - camera.position.x) * 0.05;
    camera.position.y += (desiredCamY - camera.position.y) * 0.05;
    camera.position.z = camDist;
    camera.lookAt(0, 0, 0);

    beaconOrb.scale.setScalar(Math.sin(nowSec * 3.8) > 0 ? 1.25 : 0.75);
    if (bgRenderer) bgRenderer.render(bgScene, camera);
    renderer.render(scene, camera);

    if (isAnimating || (hasCompleted && isVisible)) {
      scheduleNextFrame();
    }
  }
}
