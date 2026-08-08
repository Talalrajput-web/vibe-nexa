import React, { useState, useEffect, useRef } from 'react';

// Animated Counter Component
function AnimatedCounter({ end, suffix = '', duration = 1500 }: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const counterRef = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          let startTime: number | null = null;
          const step = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            // Ease out quad
            const easedProgress = progress * (2 - progress);
            setCount(Math.floor(easedProgress * end));
            if (progress < 1) {
              window.requestAnimationFrame(step);
            } else {
              setCount(end);
            }
          };
          window.requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );

    if (counterRef.current) {
      observer.observe(counterRef.current);
    }

    return () => observer.disconnect();
  }, [end, duration, hasAnimated]);

  return (
    <div ref={counterRef} className="font-display-lg text-3xl sm:text-4xl md:text-5xl font-bold text-on-background mb-1">
      {count}{suffix}
    </div>
  );
}

export default function App() {
  // Mobile menu state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Active section for navbar
  const [activeSection, setActiveSection] = useState('home');

  // FAQ Accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Contact form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: 'AI Solutions',
    message: ''
  });
  const [formErrors, setFormErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Case study modal state
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<{
    title: string;
    category: string;
    description: string;
    client: string;
    metric: string;
    image: string;
    details: string[];
  } | null>(null);

  // Smooth scroll handler
  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const offset = 80; // height of fixed navbar
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      setActiveSection(id);
    }
  };

  // Intersection Observer for scroll animations & navbar active section
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'services', 'process', 'case-studies', 'testimonials', 'faq', 'contact'];
      const scrollPosition = window.scrollY + 120;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Timeline animation observer
    const timelineContainer = document.getElementById('timeline-container');
    const timelineObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
          }
        });
      },
      { threshold: 0.15 }
    );

    if (timelineContainer) {
      timelineObserver.observe(timelineContainer);
    }

    // Scroll reveal observer
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
          }
        });
      },
      { threshold: 0.1 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timelineContainer) timelineObserver.unobserve(timelineContainer);
      revealObserver.disconnect();
    };
  }, []);

  // Toggle FAQ accordion
  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  // Handle contact form change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  // Validate and submit contact form
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { name?: string; email?: string; message?: string } = {};

    if (!formData.name.trim()) {
      errors.name = 'Please enter your full name.';
    }

    if (!formData.email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!formData.message.trim()) {
      errors.message = 'Please provide details about your project or inquiry.';
    } else if (formData.message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters long.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFormErrors({});

    // Simulate API submission
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData({
        name: '',
        email: '',
        service: 'AI Solutions',
        message: ''
      });
    }, 1000);
  };

  // Case studies data for modal detail
  const caseStudiesData = [
    {
      title: "Aethel Luxury Storefront",
      category: "Shopify E-commerce",
      description: "Revolutionizing luxury retail with a high-conversion, bespoke Shopify storefront.",
      client: "Aethel Luxury",
      metric: "+185% Conversion Rate",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAMYUzGeCeTdPlrShfQsJRvzPDhp5J-vCsQNnxiRiT6ei2WopUIy9mdFG9WET0OTFcJdtiEcZx0x3ng7pXw4TaLZTO4GIoKxy8UsS_pKdu1oofQrA1-0Pa6VAjjDoYRA2qlZmTxLe1brHZF_LC8zJrrWye9MO4L_5I87BpsKX9R_yOIl4xoQ5xf2ufeE_otAwiY0SLxBlwhxvm-vrdsZaCpePU2sm2uNxNU1jjoT5FdD52Lyc4RjCT8Lw",
      details: [
        "Engineered custom Liquid themes with zero third-party app dependencies for lightning-fast speed.",
        "Implemented immersive 3D product previews and localized multi-currency checkout.",
        "Achieved a 99/100 Google Lighthouse performance score on desktop and mobile."
      ]
    },
    {
      title: "Enterprise Neural Workflows",
      category: "AI Automation",
      description: "Streamlining operations for a global enterprise via custom neural network integrations.",
      client: "Quantum Dynamics",
      metric: "70% Reduction in Processing Time",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD7qWEB5CFHmUhzlgkT2NmV5il4Gt70mQYWTTZqsMkUXzH7sShGjkYhidZaSTssMp06ewartUqhNNlwFW7t7jy5fbu7CYsu51Mfi6dsiTXyWNEpadR-qvihy2ZT6P-D8AhkqkrdLBfr2fepkAjWwpRWuXH9dX0md4vDf_Sgroiig6cm5tGflkCIcP30dSdqjQx14g2Jr5beEeiPP94xPljxsbS-VOUbHiyabyLg2w6N-z7dXhPRwXdJ6Q",
      details: [
        "Built intelligent document parsing and automated decision orchestration pipelines.",
        "Integrated custom fine-tuned LLM agents directly with legacy ERP infrastructure.",
        "Saved over 12,000 human-hours annually while reducing error rates to <0.01%."
      ]
    },
    {
      title: "Fintech Performance Dashboard",
      category: "SaaS Platform",
      description: "Building a scalable, data-driven dashboard for the next generation of fintech.",
      client: "AuraFlow",
      metric: "100k+ Active Daily Users",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBlf_nx7IWfbOXlEriAyx86T4Jf-dUGjKXZT1vXSN48fagGSwmIsA0j-junNFS_eJiMKEScWaT2KvFnJ8sACQff3xZKVpQtnPrcgzjtIu9Ehg22wyxLGDaDq5usjVxrN3WYNzrCmxNxMgpIoFKF4StUFeVwY6tD2moEMd_LSDO6Rej3hE4pB5wz0nII5FTxS-Nh2YTd7-QrWKVGh3apaSP1d-AzRaXiw55Y9-1nxurN9z8J2DYfeltz_A",
      details: [
        "Architected real-time WebSocket data visualization pipelines with sub-50ms latency.",
        "Designed accessible, high-contrast dark mode interfaces tailored for intense multi-screen workflows.",
        "Scaled seamlessly from zero to 100,000+ daily concurrent sessions with zero downtime."
      ]
    }
  ];

  return (
    <div className="bg-[#131313] text-[#e5e2e1] antialiased selection:bg-primary-container selection:text-on-primary-container min-h-screen">
      
      {/* TopNavBar */}
      <nav className="fixed top-0 w-full z-50 bg-[#131313]/90 backdrop-blur-md nav-border transition-all duration-300">
        <div className="flex justify-between items-center max-w-[1280px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16 h-20">
          {/* Brand Logo */}
          <a
            onClick={(e) => { e.preventDefault(); scrollToSection('home'); }}
            className="hover:opacity-80 transition-opacity cursor-pointer flex items-center"
            href="#home"
          >
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCQ87oTfEtOOPX9VMDoNkyINnCxvg1CM0FromkY4rkZT8h4ns0obbCnWlbqH2zJx74YVigKNDZ2X58R1JwLzRf1t7K_t6LxL3UTX2wHiXvLncDDROcmcDmnDKbmG49oo7ny5yvPf4NynBikB95dfD11MsW1oTzz_v6C79Y_KjTyGKgBXUk7IlnMrOqNnIcHDJFMfICFsitkp66ONMSCGL09QFGblAbYix6fsjMRxQeXAUcm6vAd_zmqNQ"
              alt="NexaVibe Logo"
              className="h-14 sm:h-16 md:h-20 max-h-20 w-auto object-contain"
            />
          </a>

          {/* Links (Desktop) */}
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8">
            <a
              onClick={(e) => { e.preventDefault(); scrollToSection('home'); }}
              className={`font-body-lg text-sm lg:text-base transition-colors duration-300 ${activeSection === 'home' ? 'text-primary font-medium' : 'text-on-surface-variant hover:text-primary'}`}
              href="#home"
            >
              Home
            </a>
            <a
              onClick={(e) => { e.preventDefault(); scrollToSection('about'); }}
              className={`font-body-lg text-sm lg:text-base transition-colors duration-300 ${activeSection === 'about' ? 'text-primary font-medium' : 'text-on-surface-variant hover:text-primary'}`}
              href="#about"
            >
              About
            </a>
            <a
              onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}
              className={`font-body-lg text-sm lg:text-base transition-colors duration-300 ${activeSection === 'services' ? 'text-primary font-medium' : 'text-on-surface-variant hover:text-primary'}`}
              href="#services"
            >
              Services
            </a>
            <a
              onClick={(e) => { e.preventDefault(); scrollToSection('case-studies'); }}
              className={`font-body-lg text-sm lg:text-base transition-colors duration-300 ${activeSection === 'case-studies' ? 'text-primary font-medium' : 'text-on-surface-variant hover:text-primary'}`}
              href="#case-studies"
            >
              Case Studies
            </a>
            <a
              onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}
              className={`font-body-lg text-sm lg:text-base transition-colors duration-300 ${activeSection === 'contact' ? 'text-primary font-medium' : 'text-on-surface-variant hover:text-primary'}`}
              href="#contact"
            >
              Contact
            </a>
          </div>

          {/* CTA (Desktop) */}
          <div className="hidden md:block">
            <a
              onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}
              className="inline-flex items-center justify-center px-5 py-2.5 lg:px-6 lg:py-3 text-xs lg:text-body-sm font-medium bg-gradient-to-r from-primary to-secondary text-background rounded-full hover:shadow-[0_0_15px_rgba(173,198,255,0.4)] transition-all cursor-pointer whitespace-nowrap"
              href="#contact"
            >
              Book a Free Consultation
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-on-background p-2 focus:outline-none rounded-lg hover:bg-white/5 transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            <span className="material-symbols-outlined text-[28px]">
              {isMobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#131313]/95 backdrop-blur-xl px-4 sm:px-6 py-6 space-y-4 animate-in max-h-[calc(100vh-80px)] overflow-y-auto">
            <a
              onClick={(e) => { e.preventDefault(); scrollToSection('home'); }}
              className={`block py-2.5 text-lg font-body-lg border-b border-white/5 ${activeSection === 'home' ? 'text-primary font-semibold' : 'text-on-surface-variant'}`}
              href="#home"
            >
              Home
            </a>
            <a
              onClick={(e) => { e.preventDefault(); scrollToSection('about'); }}
              className={`block py-2.5 text-lg font-body-lg border-b border-white/5 ${activeSection === 'about' ? 'text-primary font-semibold' : 'text-on-surface-variant'}`}
              href="#about"
            >
              About
            </a>
            <a
              onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}
              className={`block py-2.5 text-lg font-body-lg border-b border-white/5 ${activeSection === 'services' ? 'text-primary font-semibold' : 'text-on-surface-variant'}`}
              href="#services"
            >
              Services
            </a>
            <a
              onClick={(e) => { e.preventDefault(); scrollToSection('case-studies'); }}
              className={`block py-2.5 text-lg font-body-lg border-b border-white/5 ${activeSection === 'case-studies' ? 'text-primary font-semibold' : 'text-on-surface-variant'}`}
              href="#case-studies"
            >
              Case Studies
            </a>
            <a
              onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}
              className={`block py-2.5 text-lg font-body-lg ${activeSection === 'contact' ? 'text-primary font-semibold' : 'text-on-surface-variant'}`}
              href="#contact"
            >
              Contact
            </a>
            <div className="pt-4">
              <a
                onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}
                className="w-full inline-flex items-center justify-center px-6 py-3 text-body-sm font-medium bg-gradient-to-r from-primary to-secondary text-background rounded-full hover:shadow-[0_0_15px_rgba(173,198,255,0.4)] transition-all"
                href="#contact"
              >
                Book a Free Consultation
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="relative z-10 pt-20">
        {/* Ambient Background Glows */}
        <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[-1] overflow-hidden">
          <div className="glow-bg top-[-200px] left-[-200px]"></div>
          <div className="glow-bg bottom-[-200px] right-[-200px] bg-[radial-gradient(circle,rgba(208,188,255,0.1)_0%,rgba(19,19,19,0)_70%)]"></div>
        </div>

        {/* 1. Hero Section */}
        <section id="home" className="relative min-h-[85vh] sm:min-h-[90vh] flex flex-col justify-center items-center text-center px-4 sm:px-6 md:px-12 lg:px-16 py-16 sm:py-24 md:py-32 overflow-hidden">
          <div
            className="absolute inset-0 z-0 opacity-20"
            style={{
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCklKFtsWmB14e-AZj1RlVMgVxBn5EylFqcxDpXfTrvgDvvp0V3cZVAvhOdO1A04JVZppYgMyd04tW2DNVyFQNf4C9KzhIsT5d2mxxXSd6vtkW1Mo8oZ9VMc4btzLBKhnRL1k-8fLIwpw46Vj_T9P5VgCEA2zZTL-pYznJkmUMplwS3CxVjtncniFJ8zIg-yGaJKO3lMQv4ej2ja86Wc1YyqeCee4vcSnENTbW2fjBF7sdBbKx2UgZKBQ')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          ></div>
          <div className="relative z-10 max-w-4xl mx-auto space-y-6 sm:space-y-8 reveal-on-scroll">
            <div className="flex flex-col items-center justify-center gap-3 mb-3 sm:mb-4">
              <div className="text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-[#adc6ff] bg-[#1a1b23]/90 backdrop-blur-md px-4 py-1.5 rounded-full border border-[#adc6ff]/30 shadow-[0_0_15px_rgba(173,198,255,0.2)] text-center">
                Premium Tech Agency
              </div>
              <div className="inline-flex items-center px-3 py-1 rounded-full border border-white/10 bg-surface/50 backdrop-blur-sm text-xs sm:text-label-caps font-label-caps text-primary tracking-widest uppercase">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse mr-2"></span>
                Next-Gen Digital Agency
              </div>
            </div>
            <h1 className="font-display-lg text-3xl sm:text-5xl md:text-6xl lg:text-[72px] leading-tight md:leading-[1.1] tracking-tighter text-on-background">
              We Build Digital Experiences That <span className="gradient-text">Move Businesses Forward</span>
            </h1>
            <p className="font-body-lg text-base sm:text-lg md:text-xl text-on-surface-variant max-w-2xl mx-auto">
              Transforming complex challenges into elegant solutions across AI, Web, Shopify, and Custom Software.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4 sm:pt-8 w-full max-w-md sm:max-w-none mx-auto">
              <a
                onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 text-body-lg font-medium bg-gradient-to-r from-primary to-secondary text-background rounded-full hover:shadow-[0_0_20px_rgba(173,198,255,0.3)] transition-all cursor-pointer"
                href="#contact"
              >
                Book a Free Consultation
              </a>
              <a
                onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 text-body-lg font-medium border border-white/10 bg-transparent text-on-background rounded-full hover:bg-white/5 transition-all cursor-pointer"
                href="#services"
              >
                Explore Our Services
              </a>
            </div>
          </div>
        </section>

        {/* 2. Trust Strip & Counters */}
        <section className="border-y border-white/5 bg-surface-container-lowest/50 backdrop-blur-sm py-12 sm:py-16 px-4 sm:px-6 md:px-12 lg:px-16">
          <div className="max-w-[1280px] mx-auto">
            <p className="text-center text-xs sm:text-label-caps font-label-caps text-on-surface-variant uppercase tracking-widest mb-8 sm:mb-10">
              Trusted technologies &amp; expertise
            </p>
            {/* Tech Icons */}
            <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-10 md:gap-14 opacity-60 mb-12 sm:mb-16 grayscale">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-2xl sm:text-3xl">smart_toy</span>
                <span className="font-body-sm font-medium text-xs sm:text-sm">AI Solutions</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-2xl sm:text-3xl">terminal</span>
                <span className="font-body-sm font-medium text-xs sm:text-sm">Software</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-2xl sm:text-3xl">language</span>
                <span className="font-body-sm font-medium text-xs sm:text-sm">Web Dev</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-2xl sm:text-3xl">shopping_cart</span>
                <span className="font-body-sm font-medium text-xs sm:text-sm">Shopify</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-2xl sm:text-3xl">search_insights</span>
                <span className="font-body-sm font-medium text-xs sm:text-sm">SEO</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-2xl sm:text-3xl">model_training</span>
                <span className="font-body-sm font-medium text-xs sm:text-sm">Automation</span>
              </div>
            </div>

            {/* Counters */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center">
              <div>
                <AnimatedCounter end={150} suffix="+" />
                <div className="font-label-caps text-xs sm:text-label-caps text-on-surface-variant uppercase tracking-wider">
                  Projects Delivered
                </div>
              </div>
              <div>
                <AnimatedCounter end={85} suffix="+" />
                <div className="font-label-caps text-xs sm:text-label-caps text-on-surface-variant uppercase tracking-wider">
                  Businesses Supported
                </div>
              </div>
              <div>
                <AnimatedCounter end={12} />
                <div className="font-label-caps text-xs sm:text-label-caps text-on-surface-variant uppercase tracking-wider">
                  Core Technologies
                </div>
              </div>
              <div>
                <div className="font-display-lg text-3xl sm:text-4xl md:text-5xl font-bold text-on-background mb-1">24/7</div>
                <div className="font-label-caps text-xs sm:text-label-caps text-on-surface-variant uppercase tracking-wider">
                  Global Reach
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. About Section */}
        <section id="about" className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-12 lg:px-16 relative">
          <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-16 items-center">
            <div className="reveal-on-scroll">
              <h2 className="font-headline-md text-2xl sm:text-3xl md:text-4xl lg:text-[48px] leading-tight font-bold mb-6">
                Technology Meets <span className="text-primary">Strategy</span>
              </h2>
              <p className="font-body-lg text-sm sm:text-base md:text-lg text-on-surface-variant mb-8 leading-relaxed">
                At NexaVibe, we don't just write code; we engineer growth. Our approach combines deep technical expertise with strategic business acumen to deliver solutions that are not only visually stunning but structurally sound and highly scalable.
              </p>
              <a
                onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}
                className="inline-flex items-center gap-2 text-primary font-body-lg hover:text-secondary transition-colors group cursor-pointer text-sm sm:text-base"
                href="#services"
              >
                Discover NexaVibe
                <span className="material-symbols-outlined transform group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </a>
            </div>
            <div className="relative h-[260px] sm:h-[340px] md:h-[400px] rounded-xl overflow-hidden glass-card p-2 reveal-on-scroll">
              <img
                alt="About NexaVibe Technology and Server Room"
                className="w-full h-full object-cover rounded-lg opacity-80"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDWiwH1C6352K9jNdfaB3IB_5VJvzWMXvP2K68A9qS5lfVOOr9WNLc2zTjjeayc3H5OTYid0JXUGyAaFIm43rIKOJOLPCmWzDK1rNYCMEwr7ltXypql0aSmymXCuNqscKwhbBG5lSZFXfkqGX91HhXQjwgSX5tyqJ7fRh1pDqY9Ov6yabmTsaGWWAHmsnDzGQE_Ix6cvGAC5mqoNKHTkBsJjGL4ocg5YqCtJAGJvYZCTbC3-RmX-8mzbw"
              />
            </div>
          </div>
        </section>

        {/* 4. Services Section */}
        <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-12 lg:px-16 relative border-t border-white/5" id="services">
          <div className="max-w-[1280px] mx-auto">
            <div className="text-center mb-12 sm:mb-16 reveal-on-scroll">
              <h2 className="font-headline-md text-2xl sm:text-3xl md:text-4xl lg:text-[48px] leading-tight font-bold mb-4 sm:mb-6">
                Everything You Need to <span className="text-primary">Build, Launch &amp; Grow</span>
              </h2>
              <p className="font-body-lg text-sm sm:text-base md:text-lg text-on-surface-variant max-w-2xl mx-auto">
                End-to-end technology and digital solutions designed to scale your business.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {/* AI Solutions */}
              <div className="glass-card p-6 sm:p-8 rounded-xl space-y-6 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-3xl">smart_toy</span>
                </div>
                <h3 className="font-headline-md text-xl sm:text-[24px] text-on-background font-semibold">AI Solutions</h3>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> AI Automation
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> AI Chatbots
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> AI Integrations
                  </li>
                </ul>
              </div>

              {/* Software Development */}
              <div className="glass-card p-6 sm:p-8 rounded-xl space-y-6 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-3xl">terminal</span>
                </div>
                <h3 className="font-headline-md text-xl sm:text-[24px] text-on-background font-semibold">Software Development</h3>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Custom Software
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> SaaS Development
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> API Development
                  </li>
                </ul>
              </div>

              {/* Web Development */}
              <div className="glass-card p-6 sm:p-8 rounded-xl space-y-6 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-3xl">language</span>
                </div>
                <h3 className="font-headline-md text-xl sm:text-[24px] text-on-background font-semibold">Web Development</h3>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Business Websites
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Responsive Development
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> UI/UX Design
                  </li>
                </ul>
              </div>

              {/* Shopify Development */}
              <div className="glass-card p-6 sm:p-8 rounded-xl space-y-6 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-3xl">shopping_cart</span>
                </div>
                <h3 className="font-headline-md text-xl sm:text-[24px] text-on-background font-semibold">Shopify Development</h3>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Store Development
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Theme Customization
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Speed Optimization
                  </li>
                </ul>
              </div>

              {/* SEO */}
              <div className="glass-card p-6 sm:p-8 rounded-xl space-y-6 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-3xl">search_insights</span>
                </div>
                <h3 className="font-headline-md text-xl sm:text-[24px] text-on-background font-semibold">SEO Services</h3>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Technical SEO
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> On-Page SEO
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Local SEO
                  </li>
                </ul>
              </div>

              {/* N8N Automations */}
              <div className="glass-card p-6 sm:p-8 rounded-xl space-y-6 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-3xl">bolt</span>
                </div>
                <h3 className="font-headline-md text-xl sm:text-[24px] text-on-background font-semibold">N8N Automations</h3>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Workflow Automation
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> System Integrations
                  </li>
                  <li className="flex items-center gap-2 text-on-surface-variant font-body-sm text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Process Automation
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Process Section */}
        <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-12 lg:px-16 relative border-t border-white/5 overflow-hidden" id="process">
          <div className="max-w-[1280px] mx-auto">
            <div className="text-center mb-16 sm:mb-24 reveal-on-scroll">
              <h2 className="font-headline-md text-2xl sm:text-3xl md:text-4xl lg:text-[48px] leading-tight font-bold mb-4 sm:mb-6">
                From Idea to <span className="text-primary">Impact</span>
              </h2>
              <p className="font-body-lg text-sm sm:text-base md:text-lg text-on-surface-variant max-w-2xl mx-auto">
                A clear, structured approach from concept to launch.
              </p>
            </div>
            <div className="relative" id="timeline-container">
              {/* Connecting Line */}
              <div className="absolute left-[23px] sm:left-[27px] top-0 bottom-0 w-0.5 bg-surface-container-high lg:left-0 lg:top-8 lg:bottom-auto lg:w-full lg:h-0.5">
                <div className="timeline-line absolute top-0 left-0 w-full h-full bg-gradient-to-b lg:bg-gradient-to-r from-primary to-secondary"></div>
              </div>
              {/* Steps */}
              <div className="relative grid grid-cols-1 lg:grid-cols-6 gap-8 lg:gap-4 pl-12 sm:pl-14 lg:pl-0">
                {/* Step 1 */}
                <div className="timeline-step group">
                  <div className="absolute left-[-48px] sm:left-[-56px] top-1 w-12 flex justify-center lg:static lg:w-full lg:mb-6 lg:justify-start">
                    <div className="w-4 h-4 rounded-full bg-surface border-2 border-primary timeline-dot relative z-10 lg:mx-auto"></div>
                  </div>
                  <div className="lg:text-center lg:px-2">
                    <div className="font-label-caps text-primary mb-1 text-xs sm:text-sm">01</div>
                    <h4 className="font-headline-md text-lg sm:text-[20px] mb-1 sm:mb-2 font-semibold">Discover</h4>
                    <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant">Understand the business, goals, and challenges</p>
                  </div>
                </div>
                {/* Step 2 */}
                <div className="timeline-step group">
                  <div className="absolute left-[-48px] sm:left-[-56px] top-1 w-12 flex justify-center lg:static lg:w-full lg:mb-6 lg:justify-start">
                    <div className="w-4 h-4 rounded-full bg-surface border-2 border-primary timeline-dot relative z-10 lg:mx-auto"></div>
                  </div>
                  <div className="lg:text-center lg:px-2">
                    <div className="font-label-caps text-primary mb-1 text-xs sm:text-sm">02</div>
                    <h4 className="font-headline-md text-lg sm:text-[20px] mb-1 sm:mb-2 font-semibold">Strategize</h4>
                    <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant">Define the right technology and growth strategy</p>
                  </div>
                </div>
                {/* Step 3 */}
                <div className="timeline-step group">
                  <div className="absolute left-[-48px] sm:left-[-56px] top-1 w-12 flex justify-center lg:static lg:w-full lg:mb-6 lg:justify-start">
                    <div className="w-4 h-4 rounded-full bg-surface border-2 border-primary timeline-dot relative z-10 lg:mx-auto"></div>
                  </div>
                  <div className="lg:text-center lg:px-2">
                    <div className="font-label-caps text-primary mb-1 text-xs sm:text-sm">03</div>
                    <h4 className="font-headline-md text-lg sm:text-[20px] mb-1 sm:mb-2 font-semibold">Design</h4>
                    <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant">Build intuitive, modern, conversion-focused experiences</p>
                  </div>
                </div>
                {/* Step 4 */}
                <div className="timeline-step group">
                  <div className="absolute left-[-48px] sm:left-[-56px] top-1 w-12 flex justify-center lg:static lg:w-full lg:mb-6 lg:justify-start">
                    <div className="w-4 h-4 rounded-full bg-surface border-2 border-primary timeline-dot relative z-10 lg:mx-auto"></div>
                  </div>
                  <div className="lg:text-center lg:px-2">
                    <div className="font-label-caps text-primary mb-1 text-xs sm:text-sm">04</div>
                    <h4 className="font-headline-md text-lg sm:text-[20px] mb-1 sm:mb-2 font-semibold">Develop</h4>
                    <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant">Turn strategy into a high-performance solution</p>
                  </div>
                </div>
                {/* Step 5 */}
                <div className="timeline-step group">
                  <div className="absolute left-[-48px] sm:left-[-56px] top-1 w-12 flex justify-center lg:static lg:w-full lg:mb-6 lg:justify-start">
                    <div className="w-4 h-4 rounded-full bg-surface border-2 border-primary timeline-dot relative z-10 lg:mx-auto"></div>
                  </div>
                  <div className="lg:text-center lg:px-2">
                    <div className="font-label-caps text-primary mb-1 text-xs sm:text-sm">05</div>
                    <h4 className="font-headline-md text-lg sm:text-[20px] mb-1 sm:mb-2 font-semibold">Launch</h4>
                    <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant">Test, optimize, and go live</p>
                  </div>
                </div>
                {/* Step 6 */}
                <div className="timeline-step group">
                  <div className="absolute left-[-48px] sm:left-[-56px] top-1 w-12 flex justify-center lg:static lg:w-full lg:mb-6 lg:justify-start">
                    <div className="w-4 h-4 rounded-full bg-surface border-2 border-primary timeline-dot relative z-10 lg:mx-auto"></div>
                  </div>
                  <div className="lg:text-center lg:px-2">
                    <div className="font-label-caps text-primary mb-1 text-xs sm:text-sm">06</div>
                    <h4 className="font-headline-md text-lg sm:text-[20px] mb-1 sm:mb-2 font-semibold">Grow</h4>
                    <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant">Continuously improve and scale performance</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Case Studies Section */}
        <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-12 lg:px-16 relative border-t border-white/5" id="case-studies">
          <div className="max-w-[1280px] mx-auto">
            <div className="text-center mb-12 sm:mb-16 reveal-on-scroll">
              <h2 className="font-headline-md text-2xl sm:text-3xl md:text-4xl lg:text-[48px] leading-tight font-bold mb-4 sm:mb-6">
                Work That Creates <span className="text-primary">Impact</span>
              </h2>
              <p className="font-body-lg text-sm sm:text-base md:text-lg text-on-surface-variant max-w-2xl mx-auto">
                Real projects across AI, web, and e-commerce that drive measurable growth.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {caseStudiesData.map((study, idx) => (
                <div key={idx} className="glass-card rounded-xl overflow-hidden flex flex-col group">
                  <div className="relative h-48 sm:h-56 lg:h-64 overflow-hidden">
                    <img
                      alt={`${study.title} Case Study Image`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 opacity-80"
                      src={study.image}
                    />
                  </div>
                  <div className="p-6 sm:p-8 space-y-4 flex-grow flex flex-col">
                    <div className="text-xs sm:text-label-caps text-primary uppercase tracking-widest">{study.category}</div>
                    <h3 className="font-headline-md text-lg sm:text-xl font-bold text-on-background">{study.title}</h3>
                    <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant flex-grow">{study.description}</p>
                    <button
                      onClick={() => setSelectedCaseStudy(study)}
                      className="inline-flex items-center gap-2 text-primary font-body-sm text-xs sm:text-sm hover:text-secondary transition-colors group/link cursor-pointer text-left pt-2"
                    >
                      View Case Study{' '}
                      <span className="material-symbols-outlined text-[18px] transform group-hover/link:translate-x-1 transition-transform">
                        arrow_forward
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Testimonials Section */}
        <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-12 lg:px-16 relative border-t border-white/5" id="testimonials">
          <div className="max-w-[1280px] mx-auto">
            <div className="text-center mb-12 sm:mb-16 reveal-on-scroll">
              <h2 className="font-headline-md text-2xl sm:text-3xl md:text-4xl lg:text-[48px] leading-tight font-bold mb-4 sm:mb-6">
                Trusted By Businesses <span className="text-primary">Moving Forward</span>
              </h2>
              <p className="font-body-lg text-sm sm:text-base md:text-lg text-on-surface-variant max-w-2xl mx-auto">
                Hear from the leaders who have scaled their digital presence with NexaVibe.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              <div className="glass-card p-6 sm:p-8 rounded-xl space-y-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(173,198,255,0.1)]">
                <div className="flex gap-1 text-tertiary">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined fill-1 text-lg">star</span>
                  ))}
                </div>
                <p className="font-body-lg text-xs sm:text-sm md:text-base text-on-surface-variant italic leading-relaxed">
                  "NexaVibe transformed our digital presence with a level of technical precision and strategic insight we hadn't found elsewhere. Our conversion rates have never been higher."
                </p>
                <div>
                  <div className="font-headline-md text-base sm:text-[18px] text-on-background font-semibold">Sarah Chen</div>
                  <div className="font-label-caps text-primary text-[11px] sm:text-[12px] uppercase tracking-widest">CEO, Aethel Luxury</div>
                </div>
              </div>

              <div className="glass-card p-6 sm:p-8 rounded-xl space-y-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(173,198,255,0.1)]">
                <div className="flex gap-1 text-tertiary">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined fill-1 text-lg">star</span>
                  ))}
                </div>
                <p className="font-body-lg text-xs sm:text-sm md:text-base text-on-surface-variant italic leading-relaxed">
                  "The custom software solution they engineered for us is both robust and incredibly intuitive. They are true partners in our technical growth strategy."
                </p>
                <div>
                  <div className="font-headline-md text-base sm:text-[18px] text-on-background font-semibold">Marcus Thorne</div>
                  <div className="font-label-caps text-primary text-[11px] sm:text-[12px] uppercase tracking-widest">CTO, Quantum Dynamics</div>
                </div>
              </div>

              <div className="glass-card p-6 sm:p-8 rounded-xl space-y-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(173,198,255,0.1)] sm:col-span-2 lg:col-span-1">
                <div className="flex gap-1 text-tertiary">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined fill-1 text-lg">star</span>
                  ))}
                </div>
                <p className="font-body-lg text-xs sm:text-sm md:text-base text-on-surface-variant italic leading-relaxed">
                  "Working with NexaVibe was a game-changer for our SaaS launch. Their UI/UX expertise and rapid development cycles kept us ahead of the competition."
                </p>
                <div>
                  <div className="font-headline-md text-base sm:text-[18px] text-on-background font-semibold">Elena Rodriguez</div>
                  <div className="font-label-caps text-primary text-[11px] sm:text-[12px] uppercase tracking-widest">Founder, AuraFlow</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. FAQ Section */}
        <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-12 lg:px-16 relative border-t border-white/5" id="faq">
          <div className="max-w-[1280px] mx-auto">
            <div className="text-center mb-12 sm:mb-16 reveal-on-scroll">
              <h2 className="font-headline-md text-2xl sm:text-3xl md:text-4xl lg:text-[48px] leading-tight font-bold mb-4 sm:mb-6">
                Frequently Asked <span className="text-primary">Questions</span>
              </h2>
              <p className="font-body-lg text-sm sm:text-base md:text-lg text-on-surface-variant max-w-2xl mx-auto">
                Everything you need to know about working with NexaVibe.
              </p>
            </div>
            <div className="max-w-3xl mx-auto space-y-4">
              {[
                {
                  q: 'What services does NexaVibe provide?',
                  a: 'NexaVibe offers a comprehensive suite of digital services including custom software development, AI automation, high-performance web development, and specialized Shopify e-commerce solutions.'
                },
                {
                  q: 'Do you build custom websites and Shopify stores?',
                  a: 'Yes, we specialize in both bespoke web applications and high-conversion Shopify storefronts. We handle everything from custom theme development to complex app integrations.'
                },
                {
                  q: 'Can NexaVibe build AI automation systems?',
                  a: 'Absolutely. We integrate advanced AI models and build custom automation workflows using tools like N8N to streamline your business operations and improve efficiency.'
                },
                {
                  q: 'Do you provide SEO services?',
                  a: 'Yes, we offer technical, on-page, and local SEO services. We ensure your digital products are not only well-built but also highly visible to your target audience.'
                },
                {
                  q: 'How does your development process work?',
                  a: 'Our process follows a structured 6-step path: Discover, Strategize, Design, Develop, Launch, and Grow. This ensures transparency and alignment at every stage of the project.'
                },
                {
                  q: 'Do you work with international clients?',
                  a: 'Yes, NexaVibe operates globally. We have the infrastructure and communication protocols in place to support businesses across different time zones and regions.'
                }
              ].map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={idx} className="faq-item glass-card rounded-xl overflow-hidden transition-all duration-200">
                    <button
                      onClick={() => toggleFaq(idx)}
                      className="w-full p-5 sm:p-6 flex justify-between items-center text-left focus:outline-none group cursor-pointer"
                      aria-expanded={isOpen}
                    >
                      <span className="font-headline-md text-base sm:text-lg md:text-[20px] text-on-background font-medium pr-4">{faq.q}</span>
                      <span className={`material-symbols-outlined text-primary transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}>
                        expand_more
                      </span>
                    </button>
                    <div
                      className={`faq-content overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[300px] opacity-100' : 'max-h-0 opacity-0'}`}
                    >
                      <div className="p-5 sm:p-6 pt-0 font-body-sm text-xs sm:text-sm md:text-base text-on-surface-variant leading-relaxed">
                        {faq.a}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. Contact Section */}
        <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-12 lg:px-16 relative border-t border-white/5" id="contact">
          <div className="max-w-[1280px] mx-auto">
            <div className="text-center mb-12 sm:mb-16 reveal-on-scroll">
              <h2 className="font-headline-md text-2xl sm:text-3xl md:text-4xl lg:text-[48px] leading-tight font-bold mb-4 sm:mb-6">
                Start Your <span className="text-primary">Next Project</span>
              </h2>
              <p className="font-body-lg text-sm sm:text-base md:text-lg text-on-surface-variant max-w-2xl mx-auto">
                Ready to move your business forward? Get in touch with our engineering team for a free consultation.
              </p>
            </div>

            <div className="max-w-3xl mx-auto glass-card p-6 sm:p-8 md:p-12 rounded-xl relative">
              {isSubmitted ? (
                <div className="text-center py-8 sm:py-12 space-y-6 animate-in">
                  <div className="w-16 h-16 rounded-full bg-primary/20 text-primary flex items-center justify-center mx-auto">
                    <span className="material-symbols-outlined text-4xl">check_circle</span>
                  </div>
                  <h3 className="font-headline-md text-xl sm:text-2xl text-on-background font-bold">Consultation Request Received!</h3>
                  <p className="font-body-lg text-sm sm:text-base text-on-surface-variant max-w-md mx-auto">
                    Thank you for reaching out to NexaVibe. Our strategy and engineering team will review your inquiry and get back to you within 24 hours.
                  </p>
                  <button
                    onClick={() => setIsSubmitted(false)}
                    className="inline-flex items-center justify-center px-6 sm:px-8 py-3 text-body-sm font-medium border border-white/10 text-on-background rounded-full hover:bg-white/5 transition-all cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-6" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-xs sm:text-body-sm font-medium text-on-surface-variant mb-2">
                        Full Name <span className="text-primary">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="John Doe"
                        className={`w-full px-4 py-3 bg-surface-container-lowest border ${formErrors.name ? 'border-red-500' : 'border-white/10'} rounded-lg text-on-background focus:outline-none focus:border-primary transition-colors text-sm sm:text-base`}
                      />
                      {formErrors.name && (
                        <p className="mt-1 text-xs text-red-400 font-body-sm">{formErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-xs sm:text-body-sm font-medium text-on-surface-variant mb-2">
                        Email Address <span className="text-primary">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="john@company.com"
                        className={`w-full px-4 py-3 bg-surface-container-lowest border ${formErrors.email ? 'border-red-500' : 'border-white/10'} rounded-lg text-on-background focus:outline-none focus:border-primary transition-colors text-sm sm:text-base`}
                      />
                      {formErrors.email && (
                        <p className="mt-1 text-xs text-red-400 font-body-sm">{formErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="service" className="block text-xs sm:text-body-sm font-medium text-on-surface-variant mb-2">
                      Service Interest
                    </label>
                    <select
                      id="service"
                      name="service"
                      value={formData.service}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-surface-container-lowest border border-white/10 rounded-lg text-on-background focus:outline-none focus:border-primary transition-colors text-sm sm:text-base"
                    >
                      <option value="AI Solutions">AI Solutions</option>
                      <option value="Software Development">Software Development</option>
                      <option value="Web Development">Web Development</option>
                      <option value="Shopify Development">Shopify Development</option>
                      <option value="SEO">SEO Services</option>
                      <option value="N8N Automations">N8N Automations</option>
                      <option value="General Consultation">General Consultation</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-xs sm:text-body-sm font-medium text-on-surface-variant mb-2">
                      Project Details <span className="text-primary">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleInputChange}
                      placeholder="Tell us about your goals, timeline, and current technical challenges..."
                      className={`w-full px-4 py-3 bg-surface-container-lowest border ${formErrors.message ? 'border-red-500' : 'border-white/10'} rounded-lg text-on-background focus:outline-none focus:border-primary transition-colors resize-none text-sm sm:text-base`}
                    ></textarea>
                    {formErrors.message && (
                      <p className="mt-1 text-xs text-red-400 font-body-sm">{formErrors.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 sm:py-4 px-8 text-body-lg font-medium bg-gradient-to-r from-primary to-secondary text-background rounded-full hover:shadow-[0_0_20px_rgba(173,198,255,0.4)] transition-all cursor-pointer flex items-center justify-center gap-2 text-sm sm:text-base"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-5 h-5 border-2 border-background border-t-transparent rounded-full animate-spin"></span>
                        Sending Request...
                      </>
                    ) : (
                      <>
                        Book a Free Consultation
                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Case Study Modal */}
        {selectedCaseStudy && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-in">
            <div className="relative w-full max-w-2xl glass-card rounded-xl p-5 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setSelectedCaseStudy(null)}
                className="absolute top-4 right-4 text-on-surface-variant hover:text-on-background p-2 rounded-full focus:outline-none hover:bg-white/5 transition-colors"
                aria-label="Close Modal"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>

              <div className="space-y-2 pr-8">
                <span className="text-xs sm:text-label-caps text-primary uppercase tracking-widest">{selectedCaseStudy.category}</span>
                <h3 className="font-headline-md text-xl sm:text-2xl md:text-3xl text-on-background font-bold">{selectedCaseStudy.title}</h3>
                <p className="text-xs sm:text-sm text-on-surface-variant font-body-sm">Client: {selectedCaseStudy.client}</p>
              </div>

              <div className="relative h-44 sm:h-56 rounded-lg overflow-hidden border border-white/10">
                <img src={selectedCaseStudy.image} alt={selectedCaseStudy.title} className="w-full h-full object-cover" />
                <div className="absolute bottom-3 right-3 bg-surface/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-xs font-semibold text-primary">
                  {selectedCaseStudy.metric}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-headline-md text-base sm:text-lg text-on-background font-semibold">Key Project Highlights</h4>
                <ul className="space-y-2">
                  {selectedCaseStudy.details.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-on-surface-variant font-body-sm text-xs sm:text-sm">
                      <span className="material-symbols-outlined text-primary text-base mt-0.5 flex-shrink-0">check_circle</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => {
                    setSelectedCaseStudy(null);
                    scrollToSection('contact');
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-primary to-secondary text-background font-medium rounded-full text-xs sm:text-body-sm hover:shadow-lg transition-all"
                >
                  Discuss Similar Project
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 10. Footer */}
        <footer className="relative bg-[#0d0d0d] mt-20 md:mt-32">
          {/* Subtle top gradient divider line */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent"></div>

          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16 pt-16 pb-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 pb-12 border-b border-white/5">
              
              {/* Brand Column (Spans 2 cols on lg) */}
              <div className="lg:col-span-2 space-y-5">
                <a
                  onClick={(e) => { e.preventDefault(); scrollToSection('home'); }}
                  className="hover:opacity-90 transition-opacity cursor-pointer inline-flex items-center gap-3"
                  href="#home"
                >
                  <img
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCQ87oTfEtOOPX9VMDoNkyINnCxvg1CM0FromkY4rkZT8h4ns0obbCnWlbqH2zJx74YVigKNDZ2X58R1JwLzRf1t7K_t6LxL3UTX2wHiXvLncDDROcmcDmnDKbmG49oo7ny5yvPf4NynBikB95dfD11MsW1oTzz_v6C79Y_KjTyGKgBXUk7IlnMrOqNnIcHDJFMfICFsitkp66ONMSCGL09QFGblAbYix6fsjMRxQeXAUcm6vAd_zmqNQ"
                    alt="NexaVibe Logo"
                    className="h-14 sm:h-16 md:h-20 w-auto object-contain"
                  />
                </a>

                <p className="font-body-sm text-xs sm:text-sm font-medium text-primary/90 tracking-wide">
                  AI • Software • Web • Shopify • SEO • Automation
                </p>

                <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant/90 leading-relaxed max-w-md">
                  Transforming complex business challenges into elegant digital solutions through modern AI, high-converting storefronts, and custom software.
                </p>

                {/* Social Icons Row */}
                <div className="pt-2 flex items-center gap-3">
                  {/* LinkedIn */}
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-9 h-9 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary/40 hover:bg-primary/10 hover:shadow-[0_0_15px_rgba(173,198,255,0.35)] hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.74a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26Z"/>
                    </svg>
                  </a>

                  {/* Instagram */}
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-9 h-9 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary/40 hover:bg-primary/10 hover:shadow-[0_0_15px_rgba(173,198,255,0.35)] hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>

                  {/* Facebook */}
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-9 h-9 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary/40 hover:bg-primary/10 hover:shadow-[0_0_15px_rgba(173,198,255,0.35)] hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>

                  {/* X (Twitter) */}
                  <a
                    href="https://x.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X (Twitter)"
                    className="w-9 h-9 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary/40 hover:bg-primary/10 hover:shadow-[0_0_15px_rgba(173,198,255,0.35)] hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </a>
                </div>
              </div>

              {/* Three Link Columns */}

              {/* Column 1: Company */}
              <div className="space-y-4">
                <h4 className="font-label-caps text-xs sm:text-label-caps text-on-background uppercase tracking-widest font-semibold">Company</h4>
                <ul className="space-y-2.5">
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('about'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#about"
                    >
                      About
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#services"
                    >
                      Services
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('case-studies'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#case-studies"
                    >
                      Case Studies
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#contact"
                    >
                      Contact
                    </a>
                  </li>
                </ul>
              </div>

              {/* Column 2: Services */}
              <div className="space-y-4">
                <h4 className="font-label-caps text-xs sm:text-label-caps text-on-background uppercase tracking-widest font-semibold">Services</h4>
                <ul className="space-y-2.5">
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#services"
                    >
                      AI Solutions
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#services"
                    >
                      Software Development
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#services"
                    >
                      Web Development
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#services"
                    >
                      Shopify Development
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#services"
                    >
                      SEO
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#services"
                    >
                      Automation
                    </a>
                  </li>
                </ul>
              </div>

              {/* Column 3: Resources */}
              <div className="space-y-4">
                <h4 className="font-label-caps text-xs sm:text-label-caps text-on-background uppercase tracking-widest font-semibold">Resources</h4>
                <ul className="space-y-2.5">
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('case-studies'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#blog"
                    >
                      Blog
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); scrollToSection('faq'); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#faq"
                    >
                      FAQs
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#privacy"
                    >
                      Privacy Policy
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={(e) => { e.preventDefault(); }}
                      className="font-body-sm text-xs sm:text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      href="#terms"
                    >
                      Terms &amp; Conditions
                    </a>
                  </li>
                </ul>
              </div>

            </div>

            {/* Bottom Bar */}
            <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-on-surface-variant/80 font-body-sm text-xs sm:text-sm gap-4">
              <p>© 2026 NexaVibe. All rights reserved.</p>

              <div className="flex flex-wrap items-center justify-center sm:justify-end gap-6 text-xs sm:text-sm">
                <a
                  onClick={(e) => e.preventDefault()}
                  className="hover:text-primary transition-colors cursor-pointer"
                  href="#privacy"
                >
                  Privacy Policy
                </a>
                <a
                  onClick={(e) => e.preventDefault()}
                  className="hover:text-primary transition-colors cursor-pointer"
                  href="#terms"
                >
                  Terms
                </a>
                <div className="flex items-center gap-2 pl-2 sm:pl-4 border-l border-white/10">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs text-on-surface-variant/70">All systems operational</span>
                </div>
              </div>
            </div>

          </div>
        </footer>
      </main>
    </div>
  );
}
