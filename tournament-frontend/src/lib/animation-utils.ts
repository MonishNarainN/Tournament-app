import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextPlugin } from 'gsap/TextPlugin';

gsap.registerPlugin(ScrollTrigger, TextPlugin);

// Animation configuration constants
export const ANIMATION_CONFIG = {
  durations: {
    fast: 0.3,
    normal: 0.6,
    slow: 1.2,
    extraSlow: 2.0
  },
  easings: {
    smooth: 'power2.out',
    bounce: 'back.out(1.7)',
    elastic: 'elastic.out(1, 0.3)',
    expo: 'expo.out'
  },
  stagger: {
    fast: 0.1,
    normal: 0.2,
    slow: 0.3
  }
};

// Advanced scroll-triggered zoom animations
export class ZoomAnimationManager {
  private static instance: ZoomAnimationManager;
  private animations: gsap.core.Timeline[] = [];

  static getInstance(): ZoomAnimationManager {
    if (!ZoomAnimationManager.instance) {
      ZoomAnimationManager.instance = new ZoomAnimationManager();
    }
    return ZoomAnimationManager.instance;
  }

  createBidirectionalZoom(element: Element, options: {
    zoomInScale?: number;
    zoomOutScale?: number;
    start?: string;
    end?: string;
  } = {}) {
    const {
      zoomInScale = 1.1,
      zoomOutScale = 0.95,
      start = 'top bottom',
      end = 'bottom top'
    } = options;

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start,
        end,
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;
          const scale = progress < 0.5 
            ? gsap.utils.interpolate(1, zoomInScale, progress * 2)
            : gsap.utils.interpolate(zoomInScale, zoomOutScale, (progress - 0.5) * 2);
          
          gsap.set(element, { scale });
        }
      }
    });

    this.animations.push(timeline);
    return timeline;
  }

  createPerspectiveZoom(element: Element, options: {
    rotationX?: number;
    rotationY?: number;
    scale?: number;
  } = {}) {
    const { rotationX = 15, rotationY = 15, scale = 1.05 } = options;

    return gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start: 'top center',
        end: 'bottom center',
        scrub: 1
      }
    })
    .to(element, {
      rotationX,
      rotationY,
      scale,
      transformPerspective: 1000,
      ease: 'none'
    });
  }

  destroy() {
    this.animations.forEach(animation => animation.kill());
    this.animations = [];
  }
}

// Magnetic cursor and hover effects
export class MagneticEffectManager {
  private static instance: MagneticEffectManager;
  private activeElements: Map<Element, () => void> = new Map();

  static getInstance(): MagneticEffectManager {
    if (!MagneticEffectManager.instance) {
      MagneticEffectManager.instance = new MagneticEffectManager();
    }
    return MagneticEffectManager.instance;
  }

  addMagneticEffect(element: Element, options: {
    strength?: number;
    radius?: number;
    smoothing?: number;
  } = {}) {
    const { strength = 0.3, radius = 100, smoothing = 0.1 } = options;
    
    let targetPosition = { x: 0, y: 0 };
    let currentPosition = { x: 0, y: 0 };
    let animationId: number;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const deltaX = e.clientX - centerX;
      const deltaY = e.clientY - centerY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      if (distance < radius) {
        const magneticStrength = (radius - distance) / radius;
        targetPosition.x = deltaX * magneticStrength * strength;
        targetPosition.y = deltaY * magneticStrength * strength;
      } else {
        targetPosition.x = 0;
        targetPosition.y = 0;
      }
    };

    const handleMouseLeave = () => {
      targetPosition.x = 0;
      targetPosition.y = 0;
    };

    const animate = () => {
      currentPosition.x += (targetPosition.x - currentPosition.x) * smoothing;
      currentPosition.y += (targetPosition.y - currentPosition.y) * smoothing;

      gsap.set(element, {
        x: currentPosition.x,
        y: currentPosition.y
      });
      
      animationId = requestAnimationFrame(animate);
    };

    const cleanup = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mouseleave', handleMouseLeave);
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mouseleave', handleMouseLeave);
    animate();

    this.activeElements.set(element, cleanup);
    return cleanup;
  }

  removeMagneticEffect(element: Element) {
    const cleanup = this.activeElements.get(element);
    if (cleanup) {
      cleanup();
      this.activeElements.delete(element);
      gsap.set(element, { x: 0, y: 0 });
    }
  }

  destroy() {
    this.activeElements.forEach((cleanup) => cleanup());
    this.activeElements.clear();
  }
}

// Text animation utilities
export class TextAnimationManager {
  private static instance: TextAnimationManager;

  static getInstance(): TextAnimationManager {
    if (!TextAnimationManager.instance) {
      TextAnimationManager.instance = new TextAnimationManager();
    }
    return TextAnimationManager.instance;
  }

  createWordByWordReveal(element: Element, options: {
    stagger?: number;
    duration?: number;
    triggerStart?: string;
  } = {}) {
    const { stagger = 0.1, duration = 0.6, triggerStart = 'top 80%' } = options;
    
    const text = element.textContent || '';
    const words = text.split(' ');
    
    element.innerHTML = words.map(word => 
      `<span class="inline-block overflow-hidden">
        <span class="inline-block transform translate-y-full">${word}</span>
      </span>`
    ).join(' ');

    const wordSpans = element.querySelectorAll('span span');

    return gsap.fromTo(wordSpans, 
      { y: '100%' },
      {
        y: '0%',
        duration,
        stagger,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: element,
          start: triggerStart
        }
      }
    );
  }

  createTypingEffect(element: Element, text: string, speed: number = 50) {
    element.textContent = '';
    
    const chars = text.split('');
    let index = 0;

    const type = () => {
      if (index < chars.length) {
        element.textContent += chars[index];
        index++;
        setTimeout(type, speed);
      }
    };

    return { start: type };
  }
}

// Export all managers as a unified animation system
export const AnimationSystem = {
  zoom: ZoomAnimationManager.getInstance(),
  magnetic: MagneticEffectManager.getInstance(),
  text: TextAnimationManager.getInstance()
};

// Initialize system
export function initializeAnimationSystem() {
  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  if (prefersReducedMotion) {
    gsap.globalTimeline.timeScale(0.1);
  }

  // Setup global error handling
  gsap.config({
    nullTargetWarn: false
  });

  return AnimationSystem;
}

// Cleanup function
export function destroyAnimationSystem() {
  AnimationSystem.zoom.destroy();
  AnimationSystem.magnetic.destroy();
  ScrollTrigger.killAll();
  gsap.killTweensOf('*');
}

