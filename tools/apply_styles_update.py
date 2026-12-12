import re

header_replacement = """/* ==========================================================================
   SITE HEADER & NAVIGATION
   ========================================================================== */
.site-header {
  position: sticky;
  top: 0;
  z-index: 1000;
  height: 80px;
  background-color: var(--secondary);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  transition: background-color 0.25s ease, box-shadow 0.25s ease, height 0.25s ease;
}

.site-header.scrolled {
  background-color: rgba(11, 22, 44, 0.98);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  border-bottom-color: rgba(255, 255, 255, 0.05);
}

.header-container {
  max-width: 1260px;
  margin: 0 auto;
  padding: 0 1.5rem;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

/* Brand Logo */
.brand-logo {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  text-decoration: none;
}

.logo-img {
  width: 112px;
  height: auto;
  max-height: 62px;
  object-fit: contain;
  display: block;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.brand-logo:hover .logo-img {
  transform: scale(1.02);
  opacity: 0.95;
}

/* Main Navigation */
.main-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-width: 0;
}

.nav-list {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.15rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  height: 80px;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: #f1f5f9;
  font-family: var(--font-body);
  font-size: 0.885rem;
  font-weight: 500;
  white-space: nowrap;
  padding: 0.45rem 0.25rem;
  position: relative;
  transition: color 0.2s ease;
  letter-spacing: 0.15px;
  text-decoration: none;
}

.nav-link::after {
  content: '';
  position: absolute;
  bottom: 18px;
  left: 0.25rem;
  right: 0.25rem;
  height: 2px;
  background-color: var(--primary);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.25s ease;
  border-radius: 1px;
}

.nav-link:hover,
.nav-link.active,
.nav-item:hover > .nav-link {
  color: #ffffff;
}

.nav-link:hover::after,
.nav-link.active::after,
.nav-item:hover > .nav-link::after {
  transform: scaleX(1);
}

.nav-arrow {
  font-size: 0.65rem;
  margin-left: 0.35rem;
  opacity: 0.75;
  transition: transform 0.25s ease, opacity 0.2s ease, color 0.2s ease;
  line-height: 1;
}

.nav-item:hover > .nav-link .nav-arrow {
  transform: rotate(180deg);
  opacity: 1;
  color: var(--primary);
}

/* Dropdown Menus */
.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 250px;
  background-color: #0b162c;
  border-radius: 8px;
  box-shadow: 0 14px 35px rgba(0, 0, 0, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-top: 2px solid var(--primary);
  padding: 0.5rem 0;
  opacity: 0;
  visibility: hidden;
  transform: translateY(8px);
  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
  z-index: 1050;
  list-style: none;
}

.nav-item:hover > .dropdown-menu {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-menu li a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.65rem 1.25rem;
  color: #cbd5e1;
  font-size: 0.85rem;
  font-weight: 400;
  white-space: nowrap;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  transition: background-color 0.2s ease, color 0.2s ease, padding-left 0.2s ease;
  text-decoration: none;
}

.dropdown-menu li:last-child a {
  border-bottom: none;
}

.dropdown-menu li a:hover {
  background-color: rgba(208, 19, 19, 0.14);
  color: #ffffff;
  padding-left: 1.45rem;
}

.dropdown-menu li a i {
  font-size: 0.65rem;
  opacity: 0.6;
}

/* Sub-dropdown */
.has-subdropdown {
  position: relative;
}

.subdropdown-menu {
  position: absolute;
  top: 0;
  left: 100%;
  min-width: 230px;
  background-color: #0d1a33;
  border-radius: 8px;
  box-shadow: 0 14px 35px rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-top: 2px solid var(--primary);
  padding: 0.5rem 0;
  opacity: 0;
  visibility: hidden;
  transform: translateX(8px);
  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
  z-index: 1060;
  list-style: none;
}

.has-subdropdown:hover > .subdropdown-menu {
  opacity: 1;
  visibility: visible;
  transform: translateX(0);
}

.subdropdown-menu li a {
  padding: 0.6rem 1.25rem;
  color: #cbd5e1;
  font-size: 0.825rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

.subdropdown-menu li:last-child a {
  border-bottom: none;
}

.subdropdown-menu li a:hover {
  background-color: rgba(208, 19, 19, 0.16);
  color: #ffffff;
  padding-left: 1.45rem;
}

/* Megamenu (Sectors) */
.megamenu {
  min-width: 580px;
  padding: 1.25rem;
  left: 50%;
  transform: translateX(-50%) translateY(8px);
}

.nav-item:hover > .megamenu {
  transform: translateX(-50%) translateY(0);
}

.megamenu-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.4rem 1rem;
}

.megamenu-item {
  display: flex !important;
  align-items: center !important;
  gap: 0.65rem !important;
  padding: 0.55rem 0.75rem !important;
  color: #cbd5e1 !important;
  font-size: 0.825rem !important;
  border-radius: 6px;
  white-space: nowrap !important;
  border-bottom: none !important;
  transition: background-color 0.2s ease, color 0.2s ease !important;
}

.megamenu-item i {
  color: var(--primary);
  font-size: 0.85rem;
  width: 18px;
  text-align: center;
}

.megamenu-item:hover {
  background-color: rgba(208, 19, 19, 0.15) !important;
  color: #ffffff !important;
}

/* Header Action & CTA Button */
.header-action {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

.btn-enquire {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  width: 156px;
  height: 48px;
  background-color: var(--primary);
  color: #ffffff !important;
  font-family: var(--font-body);
  font-size: 0.825rem;
  font-weight: 700;
  letter-spacing: 0.75px;
  text-transform: uppercase;
  white-space: nowrap;
  border-radius: 6px;
  border: 1px solid transparent;
  box-shadow: 0 4px 12px rgba(208, 19, 19, 0.25);
  transition: background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
  text-decoration: none;
  flex-shrink: 0;
}

.btn-enquire:hover {
  background-color: #b00f0f;
  box-shadow: 0 6px 16px rgba(208, 19, 19, 0.35);
  transform: translateY(-1px);
}

.btn-enquire i {
  font-size: 0.8rem;
}

/* Mobile Toggle Button */
.menu-toggle {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 6px;
  cursor: pointer;
  padding: 8px;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.menu-toggle:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.25);
}

.menu-toggle span {
  display: block;
  width: 100%;
  height: 2px;
  background-color: #ffffff;
  border-radius: 2px;
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.menu-toggle.active span:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}

.menu-toggle.active span:nth-child(2) {
  opacity: 0;
}

.menu-toggle.active span:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

/* Mobile Drawer */
.mobile-menu-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(4px);
  z-index: 1050;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.3s ease, visibility 0.3s ease;
}

.mobile-menu-overlay.active {
  opacity: 1;
  visibility: visible;
}

.mobile-drawer {
  position: fixed;
  top: 0;
  right: -340px;
  width: 320px;
  max-width: 85vw;
  height: 100%;
  background-color: var(--secondary);
  z-index: 1100;
  display: flex;
  flex-direction: column;
  transition: right 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  overflow-y: auto;
  box-shadow: -8px 0 24px rgba(0, 0, 0, 0.4);
}

.mobile-drawer.active {
  right: 0;
}

.mobile-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 1.25rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.mobile-logo {
  width: 100px;
  height: auto;
  object-fit: contain;
}

.close-drawer {
  background: transparent;
  border: none;
  color: #ffffff;
  font-size: 1.75rem;
  cursor: pointer;
  line-height: 1;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
}

.close-drawer:hover {
  color: var(--primary);
}

.mobile-drawer-body {
  padding: 1rem 1.25rem;
  flex-grow: 1;
}

.mobile-nav-list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.mobile-nav-link {
  display: block;
  padding: 0.75rem 0.5rem;
  color: #f1f5f9;
  font-size: 0.95rem;
  font-weight: 500;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  text-decoration: none;
  transition: color 0.2s ease, padding-left 0.2s ease;
}

.mobile-nav-link:hover {
  color: var(--primary);
  padding-left: 0.75rem;
}

/* Mobile Dropdowns */
.mobile-dropdown-item {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.mobile-dropdown-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 0.5rem;
  background: transparent;
  border: none;
  color: #f1f5f9;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: color 0.2s ease;
}

.mobile-dropdown-toggle:hover,
.mobile-dropdown-toggle.active {
  color: var(--primary);
}

.mobile-dropdown-toggle i {
  font-size: 0.75rem;
  transition: transform 0.25s ease;
}

.mobile-dropdown-toggle.active i {
  transform: rotate(180deg);
}

.mobile-submenu {
  display: none;
  list-style: none;
  padding: 0.25rem 0 0.5rem 1rem;
  background: rgba(0, 0, 0, 0.15);
  border-radius: 6px;
  margin-bottom: 0.5rem;
}

.mobile-submenu.open {
  display: block;
}

.mobile-sublink {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.5rem;
  color: #cbd5e1;
  font-size: 0.85rem;
  text-decoration: none;
  transition: color 0.2s ease;
}

.mobile-sublink i {
  width: 16px;
  color: var(--primary);
  font-size: 0.75rem;
}

.mobile-sublink:hover {
  color: #ffffff;
}

.mobile-drawer-footer {
  padding: 1.25rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.mobile-enquire-btn {
  width: 100% !important;
  margin-bottom: 1rem;
}

.mobile-contact-info {
  font-size: 0.825rem;
  color: #94a3b8;
}

.mobile-contact-info p {
  margin-bottom: 0.35rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mobile-contact-info i {
  color: var(--primary);
}
"""

media_queries_replacement = """/* ==========================================================================
   RESPONSIVE DESIGN (MEDIA QUERIES)
   ========================================================================== */
/* Tablet & Small Desktop Scaling (1024px to 1220px) */
@media (max-width: 1220px) and (min-width: 1024px) {
  .header-container {
    padding: 0 1rem;
    gap: 0.75rem;
  }
  .logo-img {
    width: 102px;
  }
  .nav-list {
    gap: 0.75rem;
  }
  .nav-link {
    font-size: 0.835rem;
    padding: 0.4rem 0.15rem;
  }
  .nav-arrow {
    margin-left: 0.2rem;
  }
  .btn-enquire {
    width: 142px;
    height: 46px;
    font-size: 0.785rem;
    gap: 0.45rem;
  }
}

@media (max-width: 1100px) {
  .hero-title {
    font-size: 3rem;
  }
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
  }
  .stat-card:nth-child(2) {
    border-right: none;
  }
  .pillars-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .counters-row {
    grid-template-columns: repeat(3, 1fr);
    gap: 2rem;
  }
  .counter-box:nth-child(3) {
    border-right: none;
  }
  .projects-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .footer-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 2.5rem;
  }
}

/* Tablet & Mobile Switch to Hamburger (<= 1023px) */
@media (max-width: 1023px) {
  .main-nav {
    display: none;
  }
  .menu-toggle {
    display: flex;
  }
  .site-header {
    height: 76px;
  }
  .header-container {
    height: 76px;
    padding: 0 1.25rem;
  }
  .logo-img {
    width: 100px;
    max-height: 54px;
  }
  .about-grid, .cfo-grid, .sustainability-grid, .presence-layout, .contact-grid {
    grid-template-columns: 1fr;
    gap: 3rem;
  }
  .float-visual {
    right: 0;
  }
  .career-perks-grid {
    grid-template-columns: 1fr;
  }
  .d-none-mobile {
    display: none !important;
  }
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 2.35rem;
  }
  .hero-subtitle {
    font-size: 1.05rem;
  }
  .stats-grid {
    grid-template-columns: 1fr;
  }
  .stat-card {
    border-right: none;
    padding-right: 0;
  }
  .pillars-grid {
    grid-template-columns: 1fr;
  }
  .counters-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .counter-box:nth-child(2) {
    border-right: none;
  }
  .projects-grid {
    grid-template-columns: 1fr;
  }
  .states-grid {
    grid-template-columns: 1fr;
  }
  .form-row {
    flex-direction: column;
    gap: 0;
  }
  .footer-grid {
    grid-template-columns: 1fr;
  }
  .testimonial-card {
    padding: 2rem 1.5rem;
  }
  .footer-bottom-content {
    flex-direction: column;
    text-align: center;
  }
}

@media (max-width: 540px) {
  .header-action .btn-enquire {
    display: none;
  }
  .header-container {
    padding: 0 1rem;
  }
  .logo-img {
    width: 95px;
  }
}
"""

with open('styles.css', 'r', encoding='utf-8') as f:
    css = f.read()

# 1. Replace header section
start_hdr = css.find('/* ==========================================================================\n   SITE HEADER & NAVIGATION')
end_hdr = css.find('/* ==========================================================================\n   HERO SECTION')
if start_hdr != -1 and end_hdr != -1:
    css = css[:start_hdr] + header_replacement + '\n\n' + css[end_hdr:]
    print("Replaced header section successfully!")
else:
    print("Could not find header boundaries!", start_hdr, end_hdr)

# 2. Replace media queries section
start_mq = css.find('/* ==========================================================================\n   RESPONSIVE DESIGN (MEDIA QUERIES)')
if start_mq != -1:
    css = css[:start_mq] + media_queries_replacement.strip() + '\n'
    print("Replaced media queries section successfully!")
else:
    print("Could not find media queries boundary!", start_mq)

with open('styles.css', 'w', encoding='utf-8') as f:
    f.write(css)

print("styles.css written successfully, total length:", len(css))
