import { useCallback, useRef } from 'react';

const MAX_DEG = 6;

/** Fare (ince işaretçi) var ve hareket azaltma kapalıysa eğilme uygulanır; dokunmatikte devre dışı. */
function tiltAllowed() {
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Kartın fareye doğru hafifçe 3D eğilmesi. Dönen olay işleyicileri karta verilir;
 * açı CSS değişkenleriyle (--tilt-x, --tilt-y) aktarılır, React yeniden render edilmez.
 */
export default function useTilt() {
  const frame = useRef(null);

  const onPointerMove = useCallback((event) => {
    if (event.pointerType !== 'mouse' || !tiltAllowed()) return;
    const el = event.currentTarget;
    const { left, top, width, height } = el.getBoundingClientRect();
    const x = (event.clientX - left) / width - 0.5;
    const y = (event.clientY - top) / height - 0.5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty('--tilt-x', `${(-y * MAX_DEG).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${(x * MAX_DEG).toFixed(2)}deg`);
    });
  }, []);

  const onPointerLeave = useCallback((event) => {
    cancelAnimationFrame(frame.current);
    const el = event.currentTarget;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  }, []);

  return { onPointerMove, onPointerLeave };
}
