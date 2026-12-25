import { useEffect, type RefObject } from "react";

// Plays a silent video whenever it is on screen, on every device, and rests it when it isn't.
// The video must be muted: phones only autoplay silent ones. Someone who presses pause is left alone. Always pair it with a visible pause button.
export function useAutoplay(video: RefObject<HTMLVideoElement | null>) {
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let seen = false, held = false, resting = false;
    const play = () => {
      if (!seen || held || !v.paused) return;
      v.play().catch(() => {}); // refused in low-power mode; the first tap below tries again
    };
    const onPause = () => {
      if (!resting && !document.hidden) held = true;
      resting = false;
    };
    const onPlay = () => { held = false; };
    // Only while refused: a tap anywhere is the permission the phone was waiting for.
    const onTap = (e: Event) => { if (!(e.target as Element).closest?.("[data-film-toggle]")) play(); };
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) play();
      else if (!v.paused) { resting = true; v.pause(); }
    }, { threshold: 0.2 });
    watch.observe(v);
    v.addEventListener("pause", onPause);
    v.addEventListener("play", onPlay);
    document.addEventListener("click", onTap);
    document.addEventListener("visibilitychange", play);
    return () => {
      watch.disconnect();
      v.removeEventListener("pause", onPause);
      v.removeEventListener("play", onPlay);
      document.removeEventListener("click", onTap);
      document.removeEventListener("visibilitychange", play);
    };
  }, [video]);
}
