import { useEffect, useRef, useState } from 'react';

/**
 * Lightweight IntersectionObserver scroll-reveal wrapper for smooth,
 * executive slide/fade entrances across KIZLAB pages.
 */
export default function Reveal({
  children,
  variant = 'up', // 'up' | 'left' | 'right' | 'scale' | 'fade'
  delay = 0,
  className = '',
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenMap = {
    up: 'opacity-0 translate-y-7',
    left: 'opacity-0 -translate-x-8',
    right: 'opacity-0 translate-x-8',
    scale: 'opacity-0 scale-[0.96]',
    fade: 'opacity-0',
  };

  const shownClass = 'opacity-100 translate-y-0 translate-x-0 scale-100';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? shownClass : hiddenMap[variant] || hiddenMap.up
      } ${className}`}
    >
      {children}
    </div>
  );
}
