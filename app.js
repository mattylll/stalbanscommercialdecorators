/**
 * LUXURY DECORATORS - MODERN JAVASCRIPT ARCHITECTURE
 * Version: 1.0.0
 * 
 * Performance-first, modular JavaScript architecture for luxury commercial decorators website
 */

// ===================================
// CONFIGURATION & CONSTANTS
// ===================================
const CONFIG = {
  // Animation settings
  animation: {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px',
    staggerDelay: 100,
    parallaxSpeed: 0.5
  },
  
  // Performance settings
  performance: {
    debounceDelay: 150,
    throttleDelay: 100,
    lazyLoadOffset: '50px',
    prefetchDelay: 2000
  },
  
  // Breakpoints
  breakpoints: {
    mobile: 640,
    tablet: 1024,
    desktop: 1280
  }
};

// ===================================
// UTILITY FUNCTIONS
// ===================================
const Utils = {
  /**
   * Debounce function for performance optimization
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },
  
  /**
   * Throttle function for scroll events
   */
  throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },
  
  /**
   * Check if element is in viewport
   */
  isInViewport(element, offset = 0) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= -offset &&
      rect.left >= -offset &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) + offset &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth) + offset
    );
  },
  
  /**
   * Get current breakpoint
   */
  getCurrentBreakpoint() {
    const width = window.innerWidth;
    if (width <= CONFIG.breakpoints.mobile) return 'mobile';
    if (width <= CONFIG.breakpoints.tablet) return 'tablet';
    return 'desktop';
  },
  
  /**
   * Smooth scroll to element
   */
  smoothScrollTo(target, duration = 1000) {
    const targetElement = typeof target === 'string' ? document.querySelector(target) : target;
    if (!targetElement) return;
    
    const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    let startTime = null;
    
    function animation(currentTime) {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const ease = Utils.easeInOutCubic(progress);
      
      window.scrollTo(0, startPosition + distance * ease);
      
      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      }
    }
    
    requestAnimationFrame(animation);
  },
  
  /**
   * Easing function for smooth animations
   */
  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
};

// ===================================
// INTERSECTION OBSERVER MANAGER
// ===================================
class IntersectionObserverManager {
  constructor() {
    this.observers = new Map();
    this.init();
  }
  
  init() {
    this.createAnimationObserver();
    this.createLazyLoadObserver();
    this.createParallaxObserver();
  }
  
  /**
   * Create observer for animations
   */
  createAnimationObserver() {
    const options = {
      threshold: CONFIG.animation.threshold,
      rootMargin: CONFIG.animation.rootMargin
    };
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // Add stagger delay for grouped animations
          const delay = entry.target.dataset.animateDelay || index * CONFIG.animation.staggerDelay;
          
          setTimeout(() => {
            entry.target.classList.add('animate--visible');
            
            // Trigger custom event
            entry.target.dispatchEvent(new CustomEvent('animated', {
              detail: { element: entry.target }
            }));
          }, delay);
          
          // Stop observing after animation
          observer.unobserve(entry.target);
        }
      });
    }, options);
    
    this.observers.set('animation', observer);
  }
  
  /**
   * Create observer for lazy loading
   */
  createLazyLoadObserver() {
    const options = {
      rootMargin: CONFIG.performance.lazyLoadOffset
    };
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const element = entry.target;
          
          if (element.tagName === 'IMG') {
            this.loadImage(element);
          } else if (element.tagName === 'IFRAME') {
            this.loadIframe(element);
          } else {
            this.loadContent(element);
          }
          
          observer.unobserve(element);
        }
      });
    }, options);
    
    this.observers.set('lazyload', observer);
  }
  
  /**
   * Create observer for parallax effects
   */
  createParallaxObserver() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          window.addEventListener('scroll', () => this.handleParallax(entry.target));
        } else {
          window.removeEventListener('scroll', () => this.handleParallax(entry.target));
        }
      });
    });
    
    this.observers.set('parallax', observer);
  }
  
  /**
   * Load image with fade-in effect
   */
  loadImage(img) {
    const src = img.dataset.src;
    const srcset = img.dataset.srcset;
    
    if (!src) return;
    
    // Create temporary image to preload
    const tempImg = new Image();
    
    tempImg.onload = () => {
      img.src = src;
      if (srcset) img.srcset = srcset;
      img.classList.add('lazy-load--loaded');
      img.removeAttribute('data-src');
      img.removeAttribute('data-srcset');
    };
    
    tempImg.src = src;
  }
  
  /**
   * Load iframe content
   */
  loadIframe(iframe) {
    const src = iframe.dataset.src;
    if (src) {
      iframe.src = src;
      iframe.removeAttribute('data-src');
    }
  }
  
  /**
   * Load dynamic content
   */
  async loadContent(element) {
    const contentUrl = element.dataset.loadContent;
    if (!contentUrl) return;
    
    try {
      const response = await fetch(contentUrl);
      const content = await response.text();
      element.innerHTML = content;
      element.classList.add('content-loaded');
    } catch (error) {
      console.error('Failed to load content:', error);
    }
  }
  
  /**
   * Handle parallax scrolling
   */
  handleParallax(element) {
    const scrolled = window.pageYOffset;
    const rate = scrolled * CONFIG.animation.parallaxSpeed;
    const yPos = -(rate);
    
    element.style.transform = `translateY(${yPos}px)`;
  }
  
  /**
   * Observe elements
   */
  observe(elements, type = 'animation') {
    const observer = this.observers.get(type);
    if (!observer) return;
    
    if (NodeList.prototype.isPrototypeOf(elements)) {
      elements.forEach(el => observer.observe(el));
    } else if (Array.isArray(elements)) {
      elements.forEach(el => observer.observe(el));
    } else {
      observer.observe(elements);
    }
  }
}

// ===================================
// SMOOTH SCROLL CONTROLLER
// ===================================
class SmoothScrollController {
  constructor() {
    this.init();
  }
  
  init() {
    this.setupSmoothScrollLinks();
    this.setupScrollToTop();
    this.handleScrollProgress();
  }
  
  /**
   * Setup smooth scroll for anchor links
   */
  setupSmoothScrollLinks() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;
        
        Utils.smoothScrollTo(targetId);
      });
    });
  }
  
  /**
   * Setup scroll to top button
   */
  setupScrollToTop() {
    const scrollTopBtn = document.createElement('button');
    scrollTopBtn.className = 'scroll-to-top';
    scrollTopBtn.innerHTML = '↑';
    scrollTopBtn.style.cssText = `
      position: fixed;
      bottom: 30px;
      right: 30px;
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%);
      color: white;
      border: none;
      cursor: pointer;
      opacity: 0;
      visibility: hidden;
      transition: all 0.3s;
      z-index: 1000;
      font-size: 20px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    `;
    
    document.body.appendChild(scrollTopBtn);
    
    // Show/hide based on scroll position
    window.addEventListener('scroll', Utils.throttle(() => {
      if (window.pageYOffset > 300) {
        scrollTopBtn.style.opacity = '1';
        scrollTopBtn.style.visibility = 'visible';
      } else {
        scrollTopBtn.style.opacity = '0';
        scrollTopBtn.style.visibility = 'hidden';
      }
    }, 100));
    
    // Scroll to top on click
    scrollTopBtn.addEventListener('click', () => {
      Utils.smoothScrollTo(document.body, 800);
    });
  }
  
  /**
   * Handle scroll progress indicator
   */
  handleScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--color-primary) 0%, var(--color-secondary) 100%);
      z-index: 10000;
      transition: width 0.1s;
      width: 0%;
    `;
    
    document.body.appendChild(progressBar);
    
    window.addEventListener('scroll', Utils.throttle(() => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPosition = window.pageYOffset;
      const progress = (scrollPosition / scrollHeight) * 100;
      progressBar.style.width = `${progress}%`;
    }, 10));
  }
}

// ===================================
// HEADER CONTROLLER
// ===================================
class HeaderController {
  constructor() {
    this.header = document.querySelector('.header');
    this.lastScrollPosition = 0;
    this.init();
  }
  
  init() {
    if (!this.header) return;
    
    this.handleScrollBehavior();
    this.setupMobileMenu();
  }
  
  /**
   * Handle header behavior on scroll
   */
  handleScrollBehavior() {
    window.addEventListener('scroll', Utils.throttle(() => {
      const currentScrollPosition = window.pageYOffset;
      
      // Add scrolled class
      if (currentScrollPosition > 50) {
        this.header.classList.add('header--scrolled');
      } else {
        this.header.classList.remove('header--scrolled');
      }
      
      // Hide/show on scroll
      if (currentScrollPosition > this.lastScrollPosition && currentScrollPosition > 100) {
        this.header.style.transform = 'translateY(-100%)';
      } else {
        this.header.style.transform = 'translateY(0)';
      }
      
      this.lastScrollPosition = currentScrollPosition;
    }, 100));
  }
  
  /**
   * Setup mobile menu functionality
   */
  setupMobileMenu() {
    const menuToggle = document.createElement('button');
    menuToggle.className = 'mobile-menu-toggle hide-desktop';
    menuToggle.innerHTML = `
      <span></span>
      <span></span>
      <span></span>
    `;
    menuToggle.style.cssText = `
      display: none;
      flex-direction: column;
      gap: 4px;
      background: transparent;
      border: none;
      cursor: pointer;
      padding: 10px;
    `;
    
    // Add styles for mobile
    const style = document.createElement('style');
    style.textContent = `
      @media (max-width: 768px) {
        .mobile-menu-toggle {
          display: flex !important;
        }
        .mobile-menu-toggle span {
          width: 25px;
          height: 2px;
          background: var(--color-neutral-900);
          transition: all 0.3s;
        }
        .mobile-menu-toggle.active span:nth-child(1) {
          transform: rotate(45deg) translate(5px, 5px);
        }
        .mobile-menu-toggle.active span:nth-child(2) {
          opacity: 0;
        }
        .mobile-menu-toggle.active span:nth-child(3) {
          transform: rotate(-45deg) translate(7px, -6px);
        }
      }
    `;
    document.head.appendChild(style);
    
    const headerContent = this.header.querySelector('.header__content, .header-content');
    if (headerContent) {
      headerContent.appendChild(menuToggle);
    }
    
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      // Add mobile menu logic here
    });
  }
}

// ===================================
// PERFORMANCE MONITOR
// ===================================
class PerformanceMonitor {
  constructor() {
    this.metrics = {
      fps: 0,
      loadTime: 0,
      memoryUsage: 0
    };
    this.init();
  }
  
  init() {
    this.measureLoadTime();
    this.monitorFPS();
    this.setupResourceHints();
  }
  
  /**
   * Measure page load time
   */
  measureLoadTime() {
    window.addEventListener('load', () => {
      const perfData = window.performance.timing;
      const loadTime = perfData.loadEventEnd - perfData.navigationStart;
      this.metrics.loadTime = loadTime;
      
      // Log Core Web Vitals
      this.logWebVitals();
    });
  }
  
  /**
   * Monitor FPS for smooth animations
   */
  monitorFPS() {
    let lastTime = performance.now();
    let frames = 0;
    
    const measureFPS = () => {
      frames++;
      const currentTime = performance.now();
      
      if (currentTime >= lastTime + 1000) {
        this.metrics.fps = Math.round((frames * 1000) / (currentTime - lastTime));
        frames = 0;
        lastTime = currentTime;
      }
      
      requestAnimationFrame(measureFPS);
    };
    
    requestAnimationFrame(measureFPS);
  }
  
  /**
   * Log Core Web Vitals
   */
  logWebVitals() {
    // Largest Contentful Paint (LCP)
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      console.log('LCP:', lastEntry.renderTime || lastEntry.loadTime);
    }).observe({ entryTypes: ['largest-contentful-paint'] });
    
    // First Input Delay (FID)
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        console.log('FID:', entry.processingStart - entry.startTime);
      });
    }).observe({ entryTypes: ['first-input'] });
    
    // Cumulative Layout Shift (CLS)
    let clsValue = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
          console.log('CLS:', clsValue);
        }
      }
    }).observe({ entryTypes: ['layout-shift'] });
  }
  
  /**
   * Setup resource hints for better performance
   */
  setupResourceHints() {
    // Preconnect to external domains
    const preconnectDomains = [
      'https://fonts.googleapis.com',
      'https://fonts.gstatic.com'
    ];
    
    preconnectDomains.forEach(domain => {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = domain;
      document.head.appendChild(link);
    });
    
    // Prefetch next page resources after delay
    setTimeout(() => {
      this.prefetchResources();
    }, CONFIG.performance.prefetchDelay);
  }
  
  /**
   * Prefetch resources for faster navigation
   */
  prefetchResources() {
    const links = document.querySelectorAll('a[href^="/"]');
    links.forEach(link => {
      link.addEventListener('mouseenter', () => {
        const prefetchLink = document.createElement('link');
        prefetchLink.rel = 'prefetch';
        prefetchLink.href = link.href;
        document.head.appendChild(prefetchLink);
      }, { once: true });
    });
  }
}

// ===================================
// MAIN APPLICATION
// ===================================
class LuxuryDecoratorsApp {
  constructor() {
    this.modules = {};
    this.init();
  }
  
  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.bootstrap());
    } else {
      this.bootstrap();
    }
  }
  
  bootstrap() {
    console.log('Initializing Luxury Decorators App...');
    
    // Initialize modules
    this.modules.observerManager = new IntersectionObserverManager();
    this.modules.smoothScroll = new SmoothScrollController();
    this.modules.header = new HeaderController();
    this.modules.performance = new PerformanceMonitor();
    
    // Setup animations
    this.setupAnimations();
    
    // Setup lazy loading
    this.setupLazyLoading();
    
    // Setup parallax effects
    this.setupParallax();
    
    // Initialize custom components
    this.initializeComponents();
    
    console.log('App initialized successfully!');
  }
  
  /**
   * Setup animation observers
   */
  setupAnimations() {
    const animatedElements = document.querySelectorAll('.animate');
    this.modules.observerManager.observe(animatedElements, 'animation');
  }
  
  /**
   * Setup lazy loading
   */
  setupLazyLoading() {
    // Convert images to lazy load
    const images = document.querySelectorAll('img[data-src]');
    this.modules.observerManager.observe(images, 'lazyload');
    
    // Lazy load iframes
    const iframes = document.querySelectorAll('iframe[data-src]');
    this.modules.observerManager.observe(iframes, 'lazyload');
    
    // Lazy load content sections
    const lazyContent = document.querySelectorAll('[data-load-content]');
    this.modules.observerManager.observe(lazyContent, 'lazyload');
  }
  
  /**
   * Setup parallax effects
   */
  setupParallax() {
    const parallaxElements = document.querySelectorAll('.parallax-layer');
    this.modules.observerManager.observe(parallaxElements, 'parallax');
  }
  
  /**
   * Initialize custom components
   */
  initializeComponents() {
    // Initialize bento grid hover effects
    this.initBentoGrid();
    
    // Initialize service cards
    this.initServiceCards();
    
    // Initialize testimonials carousel
    this.initTestimonials();
  }
  
  /**
   * Initialize bento grid interactions
   */
  initBentoGrid() {
    const bentoItems = document.querySelectorAll('.bento-item');
    
    bentoItems.forEach(item => {
      item.addEventListener('mouseenter', (e) => {
        const rect = item.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        item.style.setProperty('--mouse-x', `${x}px`);
        item.style.setProperty('--mouse-y', `${y}px`);
      });
    });
  }
  
  /**
   * Initialize service cards
   */
  initServiceCards() {
    const serviceCards = document.querySelectorAll('.service-card');
    
    serviceCards.forEach((card, index) => {
      card.dataset.animateDelay = index * 100;
      card.classList.add('animate', 'animate--scale');
    });
    
    this.modules.observerManager.observe(serviceCards, 'animation');
  }
  
  /**
   * Initialize testimonials
   */
  initTestimonials() {
    const testimonials = document.querySelectorAll('.testimonial');
    
    if (testimonials.length > 1) {
      // Create carousel functionality
      let currentIndex = 0;
      
      const showTestimonial = (index) => {
        testimonials.forEach((testimonial, i) => {
          testimonial.style.display = i === index ? 'block' : 'none';
        });
      };
      
      // Auto-rotate testimonials
      setInterval(() => {
        currentIndex = (currentIndex + 1) % testimonials.length;
        showTestimonial(currentIndex);
      }, 5000);
      
      showTestimonial(0);
    }
  }
}

// ===================================
// INITIALIZE APPLICATION
// ===================================
const app = new LuxuryDecoratorsApp();

// Export for use in other modules if needed
window.LuxuryDecoratorsApp = app;