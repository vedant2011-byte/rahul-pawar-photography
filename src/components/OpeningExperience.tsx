import { useCallback, useEffect, useRef, useState } from 'react';
import { assets } from '../lib/assets';
import type { SiteContent } from '../../shared/types';

type Phase = 'loading' | 'intro' | 'out';

type Props = {
  content: SiteContent;
  onIntroStart: () => void;
  onHero: () => void;
  onFinish: () => void;
};

const MIN_LOADING_MS = 2400;
const LOADER_TIMEOUT_MS = 10000;

const portraitQuery = '(orientation: portrait) and (max-width: 900px)';

export default function OpeningExperience({ content, onIntroStart, onHero, onFinish }: Props) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [percent, setPercent] = useState(0);
  const [needsTap, setNeedsTap] = useState(false);
  const [portrait, setPortrait] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(portraitQuery).matches,
  );
  const scores = useRef({ intro: 0, hero: 0, logo: 0, fonts: 0 });
  const skipsIntro = useRef(false);
  const advancing = useRef(false);
  const introVideo = useRef<HTMLVideoElement | null>(null);
  const initialSource = useRef(true);
  const timers = useRef<number[]>([]);

  const source = portrait
    ? { src: assets.video.introMobile, poster: assets.video.introMobilePoster }
    : { src: assets.video.introDesktop, poster: assets.video.introDesktopPoster };

  const finishOpening = useCallback(() => {
    if (advancing.current) return;
    advancing.current = true;
    onHero();
    setPhase('out');
    window.setTimeout(onFinish, 760);
  }, [onFinish, onHero]);

  const startIntro = useCallback(() => {
    if (skipsIntro.current) {
      finishOpening();
      return;
    }
    setPhase('intro');
    onIntroStart();
  }, [finishOpening, onIntroStart]);

  /* ------------------------- real loading progress ------------------------- */
  useEffect(() => {
    const startedAt = performance.now();
    let display = 0;
    let raf = 0;
    let cancelled = false;
    let lastPainted = -1;
    const timeouts: number[] = [];
    const preloaders: HTMLVideoElement[] = [];

    const videoScore = (video: HTMLVideoElement, key: 'intro' | 'hero') => {
      const read = () => {
        if (cancelled) return;
        let ratio = 0;
        try {
          if (video.duration && video.buffered.length) {
            ratio = video.buffered.end(video.buffered.length - 1) / video.duration;
          }
        } catch {
          ratio = 0;
        }
        scores.current[key] = Math.max(scores.current[key], Math.min(1, ratio));
      };
      video.addEventListener('progress', read);
      video.addEventListener('loadeddata', read);
      video.addEventListener('canplay', () => {
        if (!cancelled) scores.current[key] = 1;
      });
      video.addEventListener('canplaythrough', () => {
        if (!cancelled) scores.current[key] = 1;
      });
      video.addEventListener('error', () => {
        if (cancelled) return;
        scores.current[key] = 1;
        if (key === 'intro') skipsIntro.current = true;
      });
      read();
    };

    const image = new Image();
    image.onload = () => {
      scores.current.logo = 1;
    };
    image.onerror = () => {
      scores.current.logo = 1;
    };
    image.src = assets.brand.logoLight;

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        scores.current.fonts = 1;
      });
    } else {
      scores.current.fonts = 1;
    }

    const introPreload = document.createElement('video');
    introPreload.preload = 'auto';
    introPreload.muted = true;
    introPreload.playsInline = true;
    introPreload.src = source.src;
    videoScore(introPreload, 'intro');
    preloaders.push(introPreload);

    const heroPreload = document.createElement('video');
    heroPreload.preload = 'auto';
    heroPreload.muted = true;
    heroPreload.playsInline = true;
    heroPreload.src = assets.video.academyFilm;
    videoScore(heroPreload, 'hero');
    preloaders.push(heroPreload);

    const targetValue = () => {
      const value =
        scores.current.intro * 63 + scores.current.hero * 12 + scores.current.logo * 15 + scores.current.fonts * 10;
      const elapsed = performance.now() - startedAt;
      if (value >= 99 && elapsed >= MIN_LOADING_MS) return 100;
      return Math.min(value, 99);
    };

    const tick = () => {
      const target = targetValue();
      display += (target - display) * 0.075;
      if (target === 100 && display > 99.2) display = 100;
      const painted = Math.round(display * 10) / 10;
      if (painted !== lastPainted) {
        lastPainted = painted;
        setPercent(painted);
      }
      if (display >= 100) {
        timeouts.push(window.setTimeout(startIntro, 420));
        return;
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    const failsafe = window.setTimeout(() => {
      if (!cancelled && !advancing.current) {
        setPercent(100);
        startIntro();
      }
    }, LOADER_TIMEOUT_MS);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      window.clearTimeout(failsafe);
      timeouts.forEach((timer) => window.clearTimeout(timer));
      preloaders.forEach((video) => {
        video.removeAttribute('src');
        video.load();
      });
    };
    // The opening mounts once per page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* --------------------------- responsive source --------------------------- */
  useEffect(() => {
    const media = window.matchMedia(portraitQuery);
    const handler = (event: MediaQueryListEvent) => setPortrait(event.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const video = introVideo.current;
    if (!video) return;
    if (initialSource.current) {
      initialSource.current = false;
      return;
    }
    const time = video.currentTime;
    const wasPlaying = !video.paused;
    video.src = source.src;
    video.load();
    const onMeta = () => {
      if (time > 0 && Number.isFinite(video.duration)) video.currentTime = Math.min(time, video.duration);
      if (wasPlaying) void video.play().catch(() => setNeedsTap(true));
    };
    video.addEventListener('loadedmetadata', onMeta, { once: true });
  }, [source.src]);

  /* ----------------------------- intro playback ---------------------------- */
  useEffect(() => {
    if (phase !== 'intro') return;
    const video = introVideo.current;
    if (!video) return;
    video.muted = true;
    const attempt = video.play();
    if (attempt) {
      attempt.catch((error: DOMException) => {
        if (error.name === 'NotAllowedError' || error.name === 'AbortError') setNeedsTap(true);
      });
    }
    const end = () => {
      finishOpening();
    };
    const fail = () => {
      finishOpening();
    };
    video.addEventListener('ended', end);
    video.addEventListener('error', fail);
    // Watchdog: never leave the visitor inside the film if playback stalls.
    const watchdog = window.setTimeout(() => {
      const duration = Number.isFinite(video.duration) ? video.duration : 12;
      if (video.paused || video.currentTime < duration - 0.5) finishOpening();
    }, 16000);
    return () => {
      window.clearTimeout(watchdog);
      video.removeEventListener('ended', end);
      video.removeEventListener('error', fail);
    };
  }, [phase, finishOpening]);

  const tapToStart = () => {
    setNeedsTap(false);
    const video = introVideo.current;
    if (!video) return;
    video.muted = true;
    void video.play().catch(() => setNeedsTap(true));
  };

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  return (
    <div className={`opening ${phase === 'out' ? 'opening--out' : ''}`} aria-label="Academy introduction">
      {phase === 'loading' && (
        <div className="opening__loader">
          <div className="loader">
            <img
              className="loader__logo"
              src={assets.brand.logoLight}
              alt="फोटोवाला — Rahul Pawar School of Photography"
              width={700}
              height={230}
            />
            <p className="loader__eyebrow">{content.opening.loadingText}</p>
            <div className="loader__meter" aria-hidden="true">
              <span style={{ transform: `scaleX(${percent / 100})` }} />
            </div>
            <div className="loader__meta-row">
              <span className="loader__meta">{content.opening.identity}</span>
              <span className="loader__percent">
                {String(Math.min(100, Math.floor(percent))).padStart(3, '0')}
                <i>%</i>
              </span>
            </div>
            <p className="sr-only" aria-live="polite">
              Loading {Math.floor(percent)} percent
            </p>
          </div>
        </div>
      )}

      {phase !== 'loading' && (
        <div className="opening__film">
          <video
            ref={introVideo}
            className="opening__video"
            src={source.src}
            poster={source.poster}
            muted
            playsInline
            preload="auto"
            autoPlay
            controls={false}
            disablePictureInPicture
            aria-label="Rahul Pawar School of Photography introduction film"
          />
          {needsTap && (
            <div className="opening__tap">
              <img src={assets.brand.logoLight} alt="फोटोवाला" width={320} height={105} />
              <button type="button" className="btn btn--accent" onClick={tapToStart}>
                TAP TO BEGIN
              </button>
              <p>Tap once to start the introduction film.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
