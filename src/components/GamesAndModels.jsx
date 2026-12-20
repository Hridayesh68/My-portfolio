import { useState, useEffect, useRef, memo } from 'react';
import { Gamepad2, Box, ExternalLink, Maximize2, Play, Pause, X } from 'lucide-react';
import { GAMES, MODELS_3D } from '../data/portfolioData';

const TurntablePreview = memo(({ model, autoPlay = false, className = '' }) => {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const timerRef = useRef(null);

  useEffect(() => {
    setPlaying(autoPlay);
  }, [autoPlay]);

  useEffect(() => {
    if (!model.frames || !playing) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % model.frames);
    }, 95);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playing, model.frames]);

  const src = model.sequencePath
    ? `${model.sequencePath}/${String(frame).padStart(4, '0')}.png`
    : model.image;

  return (
    <div
      onMouseEnter={() => model.frames && setPlaying(true)}
      onMouseLeave={() => model.frames && !autoPlay && setPlaying(false)}
      className={`relative overflow-hidden bg-dark-surface-container-lowest ${className}`}
    >
      <img
        src={src}
        alt={model.name}
        loading="lazy"
        className="w-full h-full object-contain"
      />
      {model.frames && (
        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-dark-surface-container/85 border border-dark-outline-variant font-mono text-mono-sm text-dark-on-surface tabular-nums">
          {playing ? 'PLAYING' : 'HOVER 360°'} · {String(frame + 1).padStart(2, '0')}/{model.frames}
        </span>
      )}
    </div>
  );
});

const ModelModal = memo(({ model, onClose }) => {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!model) return;
    setFrame(0);
    setPlaying(Boolean(model.frames));
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [model, onClose]);

  useEffect(() => {
    if (!model?.frames || !playing) return;
    const id = window.setInterval(() => {
      setFrame((f) => (f + 1) % model.frames);
    }, 95);
    return () => window.clearInterval(id);
  }, [model, playing]);

  if (!model) return null;

  const imgSrc = model.sequencePath
    ? `${model.sequencePath}/${String(frame).padStart(4, '0')}.png`
    : model.image;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="model-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-surface-container-lowest/85 backdrop-blur-sm"
    >
      <div className="modal-animate w-full max-w-3xl rounded-xl bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border accent-border shadow-2xl overflow-hidden flex flex-col max-h-[88dvh]">
        <header className="flex items-start justify-between gap-gutter-md p-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-mono-sm accent-text uppercase">
              {model.tool}
            </span>
            <h3 id="model-modal-title" className="font-headline text-headline-md">
              {model.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close 3D preview"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border focus-accent"
          >
            <X size={18} />
          </button>
        </header>

        <div className="p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto">
          <div className="w-full aspect-video rounded-lg bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center overflow-hidden">
            <img src={imgSrc} alt={model.name} className="w-full h-full object-contain" />
          </div>

          {model.frames && (
            <div className="flex items-center gap-gutter-md p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="accent-bg inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-label text-label-sm focus-accent"
              >
                {playing ? <Pause size={14} /> : <Play size={14} />}
                <span>{playing ? 'Pause' : 'Play'}</span>
              </button>
              <input
                type="range"
                min={0}
                max={model.frames - 1}
                value={frame}
                onChange={(e) => {
                  setPlaying(false);
                  setFrame(Number(e.target.value));
                }}
                aria-label="Scrub 3D turntable frame"
                className="flex-1 cursor-pointer"
                style={{ accentColor: 'var(--accent-hex)' }}
              />
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Frame {frame + 1}/{model.frames}
              </span>
            </div>
          )}

          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {model.description}
          </p>
        </div>
      </div>
    </div>
  );
});

const GamesAndModels = memo(() => {
  const [filter, setFilter] = useState('all'); // 'all' | 'games' | 'models'
  const [showGameplay, setShowGameplay] = useState(false);
  const [selectedModel, setSelectedModel] = useState(null);

  return (
    <>
      <section
        id="games-models"
        aria-labelledby="games-models-heading"
        className="reveal-on-scroll rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm accent-text uppercase">
              INTERACTIVE BUILDS &amp; 3D ART
            </span>
            <h2
              id="games-models-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Unity Games &amp; Blender 3D Studio
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
              Playable cross-platform games scripted in Unity C# alongside 3D environments, hard-surface props, and animated renders built in Blender.
            </p>
          </div>

          {/* Filter Tab Pills */}
          <div
            role="tablist"
            aria-label="Filter games and 3D models"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant self-start sm:self-auto shrink-0"
          >
            {[
              { id: 'all', label: `All (${GAMES.length + MODELS_3D.length})` },
              { id: 'games', label: `Games (${GAMES.length})` },
              { id: 'models', label: `3D Art (${MODELS_3D.length})` },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded font-label text-label-sm transition-colors duration-state-change focus-accent ${
                    active
                      ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high accent-text border accent-border'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Playable Unity Games Grid */}
        {(filter === 'all' || filter === 'games') && (
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-2">
              <Gamepad2 size={16} className="accent-text" aria-hidden="true" />
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                UNITY ENGINE GAMES
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {GAMES.map((game) => {
                const displayImg =
                  game.secondaryImage && showGameplay
                    ? game.secondaryImage
                    : game.coverImage;

                return (
                  <article
                    key={game.id}
                    className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift flex flex-col justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <div className="relative aspect-video rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-dark-surface-container-lowest">
                        <img
                          src={displayImg}
                          alt={game.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        {game.secondaryImage && (
                          <button
                            type="button"
                            onClick={() => setShowGameplay((prev) => !prev)}
                            className="absolute bottom-2 right-2 px-2.5 py-1 rounded bg-dark-surface-container/90 border border-dark-outline-variant font-mono text-mono-sm text-dark-on-surface hover-accent-border focus-accent"
                          >
                            {showGameplay ? 'VIEW COVER' : 'VIEW GAMEPLAY'}
                          </button>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-gutter-sm">
                        <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                          {game.name}
                        </h3>
                        <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high accent-text shrink-0">
                          {game.platformBadge}
                        </span>
                      </div>

                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {game.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {game.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-mono text-mono-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
                      {game.links.map((link) => (
                        <a
                          key={link.label}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-label text-label-sm border interactive-lift focus-accent ${
                            link.primary
                              ? 'accent-bg accent-border'
                              : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover-accent-border'
                          }`}
                        >
                          <span>{link.label}</span>
                          <ExternalLink size={13} aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* 3D Models & Blender Renders Grid */}
        {(filter === 'all' || filter === 'models') && (
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-2">
              <Box size={16} className="accent-text" aria-hidden="true" />
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                BLENDER 3D RENDERS &amp; ASSETS
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
              {MODELS_3D.map((model) => (
                <article
                  key={model.id}
                  className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift flex flex-col justify-between gap-3"
                >
                  <div className="flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedModel(model)}
                      aria-label={`Inspect ${model.name} in high resolution`}
                      className="w-full text-left rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant focus-accent group relative"
                    >
                      <TurntablePreview model={model} className="w-full aspect-video" />
                      <span className="absolute top-2 right-2 p-1.5 rounded bg-dark-surface-container/80 text-dark-on-surface opacity-0 group-hover:opacity-100 transition-opacity duration-state-change">
                        <Maximize2 size={14} />
                      </span>
                    </button>

                    <div>
                      <span className="font-mono text-mono-sm accent-text block">
                        {model.tool}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                        {model.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                        {model.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedModel(model)}
                    className="inline-flex items-center gap-1 font-label text-label-sm accent-text hover:underline self-start focus-accent rounded"
                  >
                    <span>Inspect render</span>
                    <Maximize2 size={13} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      <ModelModal model={selectedModel} onClose={() => setSelectedModel(null)} />
    </>
  );
});

export default GamesAndModels;
