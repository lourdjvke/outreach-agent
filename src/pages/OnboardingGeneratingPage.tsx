import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { MORPH_SHAPES, buzz, polyClip, prefersReducedMotion } from '../utils/geometry';

export function OnboardingGeneratingPage() {
  const navigate = useNavigate();
  const { pendingUpload, completeGeneration } = useOutreach();
  const genRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rotStep = 0;
    const calm = prefersReducedMotion();

    const morphGen = () => {
      const el = genRef.current;
      if (!el) return;
      const [k, a] = MORPH_SHAPES[rotStep % MORPH_SHAPES.length];
      el.style.clipPath = polyClip(k, a);
      const fromDeg = rotStep * 60;
      const toDeg = ++rotStep * 60;
      if (!calm) {
        el.animate(
          [
            { transform: `rotate(${fromDeg}deg)` },
            { transform: `rotate(${toDeg}deg)` },
          ],
          { duration: 700, fill: 'forwards' }
        );
      }
    };

    const firstTimer = window.setTimeout(morphGen, 750);
    const intervalId = window.setInterval(morphGen, 800);

    const finishTimer = window.setTimeout(() => {
      window.clearInterval(intervalId);
      completeGeneration();
      buzz('successCascade');
      navigate('/', { replace: true });
    }, 4600);

    return () => {
      window.clearTimeout(firstTimer);
      window.clearTimeout(finishTimer);
      window.clearInterval(intervalId);
    };
  }, [completeGeneration, navigate]);

  const title = pendingUpload.uploaded
    ? 'Your CV is being prepared in the background.'
    : 'Your CV is being generated in the background.';

  return (
    <div className="step">
      <div className="gen-stage">
        <div
          id="gen"
          ref={genRef}
          className="tactile-bg-violet"
          style={{ clipPath: polyClip(4, 0.16) }}
        />
        <img
          src="./assets/tactile/loading-doodle-white.gif"
          alt="Walking figure"
          className="gen-doodle"
        />
      </div>
      <h1>{title}</h1>
      <p className="big">
        Let’s get you closer to your <b className="tactile-color-violet">2027</b> goals.
      </p>
    </div>
  );
}
