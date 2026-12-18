import { useEffect, useState, useRef } from "react";
import { ANNIVERSARY_DATA } from "./data/anniversaryData";
import { BookIcon } from "./components/BookIcon";
import { MemoriesGalleryModal } from "./components/MemoriesGalleryModal";
import "./styles/book.css";

const TOTAL_SHEETS = 4;

const STEP_LABELS = [
  "Portada · Edición Aniversario",
  "Páginas 1 - 2 · Ex-Libris e Índice",
  "Páginas 3 - 4 · Galería de Recuerdos",
  "Páginas 5 - 6 · Medidor y Vales",
  "Páginas 7 - 8 · Epílogo y Promesas",
];

export default function App() {
  const [step, setStep] = useState(0);
  const [mobileSide, setMobileSide] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // Estado Galería Polaroid (Cap. II)
  const [selectedId, setSelectedId] = useState(
    ANNIVERSARY_DATA.memories[0]?.id || "",
  );
  const [isFlippingNote, setIsFlippingNote] = useState(false);
  const [isPlayingSong, setIsPlayingSong] = useState(false);
  const [isLoadingSong, setIsLoadingSong] = useState(false);
  const [loadedImages, setLoadedImages] = useState({});

  const markImageLoaded = (src) => {
    if (!src) return;
    setLoadedImages((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  const [memories] = useState(ANNIVERSARY_DATA.memories);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  // Estado Medidor de Amor (Cap. III)
  const [loveClicks, setLoveClicks] = useState(0);
  const [heartBump, setHeartBump] = useState(false);

  // Estado Sorteo Romántico (Cap. IV)
  const [voucherIndex, setVoucherIndex] = useState(0);
  const [voucherCodeNum, setVoucherCodeNum] = useState(2712);
  const [isSpinningVoucher, setIsSpinningVoucher] = useState(false);

  const activeMemory = memories.find((m) => m.id === selectedId) || memories[0];

  const currentLoveValue =
    ANNIVERSARY_DATA.loveMeter.basePercent +
    loveClicks * ANNIVERSARY_DATA.loveMeter.stepIncrement;

  const formattedLovePercent = `${currentLoveValue.toLocaleString("en-US")}%`;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const [turningRange, setTurningRange] = useState(null);
  const [isBookClosed, setIsBookClosed] = useState(step === 0);
  const closeTimeoutRef = useRef(null);

  const goTo = (nextStep, side = 0) => {
    const clamped = Math.max(0, Math.min(TOTAL_SHEETS, nextStep));
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }

    if (clamped === 0 && step > 0) {
      closeTimeoutRef.current = setTimeout(() => {
        setIsBookClosed(true);
      }, 650);
    } else {
      setIsBookClosed(clamped === 0);
    }

    if (clamped !== step || side !== mobileSide) {
      if (clamped === 0 && step > 0) {
        triggerMobilePageAnim("close");
      } else {
        const isForward =
          clamped > step || (clamped === step && side > mobileSide);
        triggerMobilePageAnim(isForward ? "next" : "prev");
      }
    }

    if (clamped !== step) {
      playPageFlipSfx();
      const start = Math.min(step, clamped);
      const end = Math.max(step, clamped) - 1;
      const affectedSheets = [];
      for (let i = start; i <= end; i++) {
        affectedSheets.push(i);
      }

      setTurningRange({
        from: step,
        to: clamped,
        direction: clamped > step ? "forward" : "backward",
        sheets: affectedSheets,
        pastHalfway: false,
      });

      setTimeout(() => {
        setTurningRange((prev) =>
          prev ? { ...prev, pastHalfway: true } : null,
        );
      }, 475);

      setTimeout(() => {
        setTurningRange(null);
      }, 960);
    }
    setStep(clamped);
    setMobileSide(side);
  };

  const [clickedPolaroidId, setClickedPolaroidId] = useState(null);
  const handleSelectMemory = (id) => {
    setIsFlippingNote(true);
    setSelectedId(id);
    setClickedPolaroidId(id);

    setTimeout(() => setIsFlippingNote(false), 320);
    setTimeout(() => setClickedPolaroidId(null), 360);
  };

  const LOVE_NOTES = [
    ANNIVERSARY_DATA.loveMeter.overflowMessage,
    "Cada toque suma un poquito más de lo que ya siento por ti.",
    "Ni el medidor ni el libro alcanzan para guardar tanto cariño.",
    "Oficialmente fuera de escala: contigo siempre es más.",
  ];

  const [floatingHearts, setFloatingHearts] = useState([]);

  const handleAddLove = () => {
    setLoveClicks((c) => c + 1);
    setHeartBump(true);
    setTimeout(() => setHeartBump(false), 180);

    const id = Date.now() + Math.random();
    const offsetX = Math.round((Math.random() - 0.5) * 64);
    setFloatingHearts((prev) => [...prev.slice(-8), { id, offsetX }]);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((item) => item.id !== id));
    }, 750);
  };

  const handleGenerateVoucher = () => {
    if (isSpinningVoucher) return;
    setIsSpinningVoucher(true);

    setTimeout(() => {
      const list = ANNIVERSARY_DATA.vouchers;
      let nextIdx = Math.floor(Math.random() * list.length);
      if (nextIdx === voucherIndex && list.length > 1) {
        nextIdx = (nextIdx + 1) % list.length;
      }

      setVoucherIndex(nextIdx);
      setVoucherCodeNum((n) => n + 1);
      setIsSpinningVoucher(false);
    }, 260);
  };

  const handleShareWhatsapp = () => {
    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    const promisesSummary = Array.isArray(ANNIVERSARY_DATA.promises)
      ? ANNIVERSARY_DATA.promises
          .filter((p) => p && typeof p.text === "string" && p.text.trim())
          .map((p, idx) => `${idx + 1}. ${p.text.trim()}`)
          .join("\n")
      : "";

    const baseMessage =
      ANNIVERSARY_DATA.whatsappText ||
      "Feliz aniversario este 27 de diciembre ❤️ Quise compartirte este recuerdo.";

    const targetUrl = isLocal
      ? "https://romantic-crusi-front.netlify.app"
      : window.location.href;

    const parts = [baseMessage];

    if (promisesSummary) {
      parts.push(`Nuestras promesas:\n${promisesSummary}`);
    }

    if (targetUrl) {
      parts.push(targetUrl);
    }

    const finalText = parts.join("\n\n");
    const url = `https://wa.me/?text=${encodeURIComponent(finalText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleNext = () => {
    if (!isMobile) return goTo(step + 1);
    if (step === 0) return goTo(1, 0);
    if (mobileSide === 0) {
      playPageFlipSfx();
      triggerMobilePageAnim("next");
      return setMobileSide(1);
    }
    if (step < TOTAL_SHEETS) return goTo(step + 1, 0);
  };

  const handlePrev = () => {
    if (!isMobile) return goTo(step - 1);
    if (step === 0) return;
    if (mobileSide === 1) {
      playPageFlipSfx();
      triggerMobilePageAnim("prev");
      return setMobileSide(0);
    }
    goTo(step - 1, step - 1 === 0 ? 0 : 1);
  };

  const isAtEnd = !isMobile
    ? step === TOTAL_SHEETS
    : step === TOTAL_SHEETS && mobileSide === 1;

  // Estado de inclinación sutil + posición de luz con el puntero
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [spot, setSpot] = useState({ x: -500, y: -500, visible: false });

  useEffect(() => {
    if (isMobile) return;

    const updateFromPointer = (clientX, clientY) => {
      const bookEl = document.querySelector(".book");
      const refRect = bookEl
        ? bookEl.getBoundingClientRect()
        : {
            left: window.innerWidth / 2,
            top: window.innerHeight / 2,
            width: 430,
            height: 585,
          };

      const centerX = refRect.left + refRect.width / 2;
      const centerY = refRect.top + refRect.height / 2;

      const normX = (clientX - centerX) / (refRect.width / 2);
      const normY = (clientY - centerY) / (refRect.height / 2);

      const clampedTiltX = Math.max(-1, Math.min(1, normX));
      const clampedTiltY = Math.max(-1, Math.min(1, normY));

      setTilt({
        x: (-clampedTiltY * 1.8).toFixed(2),
        y: (clampedTiltX * 2.2).toFixed(2),
      });

      setSpot({
        x: clientX,
        y: clientY,
        visible: true,
      });
    };

    const onMouseMove = (e) => updateFromPointer(e.clientX, e.clientY);
    const onMouseOut = (e) => {
      if (!e.relatedTarget && !e.toElement) {
        setTilt({ x: 0, y: 0 });
        setSpot((prev) => ({ ...prev, visible: false }));
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseout", onMouseOut);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseout", onMouseOut);
    };
  }, [isMobile]);

  const isSheetHidden = (sheetIndex) => {
    if (!turningRange) return false;
    const { from, to } = turningRange;
    if (Math.abs(to - from) <= 1) return false;

    // Nunca ocultar la portada (hoja 0) cuando cerramos el libro hacia step 0
    if (to === 0 && sheetIndex === 0) return false;

    const visibleSheets = new Set([from - 1, from, to - 1, to]);
    return !visibleSheets.has(sheetIndex);
  };

  const getSheetZIndex = (sheetIndex) => {
    if (turningRange && turningRange.sheets.includes(sheetIndex)) {
      const pos = turningRange.sheets.indexOf(sheetIndex);
      const revPos = turningRange.sheets.length - 1 - pos;

      if (turningRange.direction === "forward") {
        return turningRange.pastHalfway ? 35 - revPos : 35 - pos;
      } else {
        return turningRange.pastHalfway ? 35 - pos : 35 - revPos;
      }
    }

    if (sheetIndex < step) {
      return 10 + sheetIndex;
    }
    return 10 + (TOTAL_SHEETS - sheetIndex);
  };

  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 1050);
    return () => clearTimeout(timer);
  }, []);

  // BOTÓN DE AUDIO AMBIENTAL
  const [isMusicMuted, setIsMusicMuted] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef(null);
  const userMutedRef = useRef(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.35;

    const tryAutoplay = () => {
      if (userMutedRef.current || !audio.paused) return;
      audio
        .play()
        .then(() => {
          setIsMusicPlaying(true);
        })
        .catch(() => {
          setIsMusicPlaying(false);
        });
    };

    tryAutoplay();

    const unlockOnFirstGesture = (e) => {
      if (
        e.target?.closest?.(
          ".music-toggle-btn, .play-mini, .song-player-box, .song-range, .spotlight-player-box, .gallery-mini-play",
        )
      ) {
        return;
      }
      tryAutoplay();
    };

    window.addEventListener("click", unlockOnFirstGesture);
    window.addEventListener("touchstart", unlockOnFirstGesture);
    window.addEventListener("keydown", unlockOnFirstGesture);

    return () => {
      window.removeEventListener("click", unlockOnFirstGesture);
      window.removeEventListener("touchstart", unlockOnFirstGesture);
      window.removeEventListener("keydown", unlockOnFirstGesture);
    };
  }, []);

  const handleToggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      userMutedRef.current = true;
      audio.pause();
      setIsMusicMuted(true);
      setIsMusicPlaying(false);
    } else {
      const memAudio = memoryAudioRef.current;
      if (memAudio && !memAudio.paused) {
        memAudio.pause();
        setIsPlayingSong(false);
        setIsLoadingSong(false);
      }

      userMutedRef.current = false;
      setIsMusicMuted(false);
      audio
        .play()
        .then(() => {
          setIsMusicPlaying(true);
        })
        .catch((err) => {
          console.error(
            "No se pudo reproducir /music/Michael Ortega - Te Amo (la Canción Más Bonita Del Mundo).mp3",
            err,
          );
          setIsMusicPlaying(false);
        });
    }
  };

  const pageFlipAudioRef = useRef(null);

  useEffect(() => {
    const sfx = new Audio("/music/sfx/pasa-pagina.mp3");
    sfx.volume = 0.35;
    sfx.preload = "auto";
    sfx.load();
    pageFlipAudioRef.current = sfx;

    return () => {
      sfx.pause();
      pageFlipAudioRef.current = null;
    };
  }, []);

  const playPageFlipSfx = () => {
    const baseSfx = pageFlipAudioRef.current;
    if (!baseSfx) return;

    const instance = baseSfx.cloneNode();
    instance.volume = 0.35;
    instance.play().catch((err) => {
      console.warn("No se pudo reproducir /music/sfx/pasa-pagina.mp3:", err);
    });
  };

  // AUDIO DE CADA RECUERDO
  const memoryAudioRef = useRef(null);
  const [memoryAudioNotice, setMemoryAudioNotice] = useState("");
  const [songCurrentTime, setSongCurrentTime] = useState(0);
  const [songDuration, setSongDuration] = useState(0);

  const formatSeconds = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const total = Math.floor(sec);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleToggleMemorySong = () => {
    const memAudio = memoryAudioRef.current;
    const bgAudio = audioRef.current;

    if (!activeMemory?.audioUrl || !memAudio) {
      setMemoryAudioNotice("Este recuerdo no tiene archivo de audio adjunto");
      return;
    }

    setMemoryAudioNotice("");

    if (!memAudio.paused) {
      memAudio.pause();
      setIsPlayingSong(false);
      setIsLoadingSong(false);
      return;
    }

    if (bgAudio && !bgAudio.paused) {
      userMutedRef.current = true;
      bgAudio.pause();
      setIsMusicMuted(true);
      setIsMusicPlaying(false);
    }

    if (!memAudio.src) {
      memAudio.src = activeMemory.audioUrl;
    }

    setIsLoadingSong(true);
    memAudio
      .play()
      .then(() => {
        setIsLoadingSong(false);
        setIsPlayingSong(true);
      })
      .catch(() => {
        setIsLoadingSong(false);
        setIsPlayingSong(false);
        setMemoryAudioNotice("No se pudo reproducir este archivo de audio");
      });
  };

  const handleSeekSong = (e) => {
    const memAudio = memoryAudioRef.current;
    const nextTime = Number(e.target.value);
    setSongCurrentTime(nextTime);
    if (memAudio && Number.isFinite(nextTime)) {
      memAudio.currentTime = nextTime;
    }
  };

  const hasMemorySong = Boolean(activeMemory?.audioUrl);

  const pendingPlayIdRef = useRef(null);

  useEffect(() => {
    const memAudio = memoryAudioRef.current;
    const shouldAutoPlay = pendingPlayIdRef.current === activeMemory?.id;
    pendingPlayIdRef.current = null;

    setIsPlayingSong(false);
    setIsLoadingSong(Boolean(shouldAutoPlay));
    setMemoryAudioNotice("");
    setSongCurrentTime(0);
    setSongDuration(0);

    if (!memAudio) return;
    memAudio.pause();
    memAudio.currentTime = 0;

    if (activeMemory?.audioUrl) {
      memAudio.src = activeMemory.audioUrl;
      memAudio.load();

      if (shouldAutoPlay) {
        const bgAudio = audioRef.current;
        if (bgAudio && !bgAudio.paused) {
          userMutedRef.current = true;
          bgAudio.pause();
          setIsMusicMuted(true);
          setIsMusicPlaying(false);
        }
        memAudio
          .play()
          .then(() => {
            setIsLoadingSong(false);
            setIsPlayingSong(true);
          })
          .catch(() => {
            setIsLoadingSong(false);
            setIsPlayingSong(false);
          });
      }
    } else {
      memAudio.removeAttribute("src");
    }
  }, [activeMemory?.id, activeMemory?.audioUrl]);

  const handlePlaySpecificMemorySong = (mem) => {
    if (!mem?.audioUrl) return;
    if (mem.id === activeMemory?.id) {
      handleToggleMemorySong();
    } else {
      pendingPlayIdRef.current = mem.id;
      handleSelectMemory(mem.id);
    }
  };

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [mobilePageAnim, setMobilePageAnim] = useState(null);
  const mobileAnimTimerRef = useRef(null);

  const triggerMobilePageAnim = (dir) => {
    if (!isMobile) return;
    if (mobileAnimTimerRef.current) {
      clearTimeout(mobileAnimTimerRef.current);
    }
    setMobilePageAnim(null);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setMobilePageAnim(dir);
        mobileAnimTimerRef.current = setTimeout(() => {
          setMobilePageAnim(null);
        }, 560);
      });
    });
  };

  return (
    <div className="app-shell">
      <audio
        ref={audioRef}
        src="/music/Michael Ortega - Te Amo (la Canción Más Bonita Del Mundo).mp3"
        loop
        preload="auto"
      />
      <audio
        ref={memoryAudioRef}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const dur = e.currentTarget.duration;
          if (Number.isFinite(dur) && dur > 0) {
            setSongDuration(dur);
          }
        }}
        onTimeUpdate={(e) => {
          setSongCurrentTime(e.currentTarget.currentTime || 0);
        }}
        onWaiting={() => setIsLoadingSong(true)}
        onCanPlay={() => setIsLoadingSong(false)}
        onPlaying={() => {
          setIsLoadingSong(false);
          setIsPlayingSong(true);
        }}
        onEnded={() => {
          setIsLoadingSong(false);
          setIsPlayingSong(false);
          setSongCurrentTime(0);
        }}
        onPause={() => setIsPlayingSong(false)}
        onError={() => {
          setIsLoadingSong(false);
          setIsPlayingSong(false);
          setMemoryAudioNotice("No se pudo reproducir este archivo de audio");
        }}
      />

      {showIntro && (
        <div className="intro-splash" aria-hidden="true">
          <div className="intro-heart-pulse">
            <BookIcon name="heart" size={44} />
          </div>
        </div>
      )}

      {!isMobile && (
        <div
          className={`cursor-light ${spot.visible ? "is-visible" : ""}`}
          style={{
            "--mouse-x": `${spot.x}px`,
            "--mouse-y": `${spot.y}px`,
          }}
        />
      )}

      <header className="topbar">
        <div className="brand">
          <div className="brand-title">{ANNIVERSARY_DATA.brandTitle}</div>
          <div className="brand-sub">{ANNIVERSARY_DATA.brandDate}</div>
        </div>

        <div className="topbar-right-controls">
          <button
            type="button"
            className={`nav-btn music-toggle-btn ${!isMusicMuted && isMusicPlaying ? "is-playing" : "is-muted"}`}
            onClick={handleToggleMusic}
            aria-pressed={isMusicMuted}
            title={isMusicMuted ? "Activar música" : "Silenciar música"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
            }}
          >
            <BookIcon
              name={
                isMusicMuted || !isMusicPlaying ? "volume-off" : "volume-on"
              }
              size={13}
            />
            <span>{isMusicMuted ? "SILENCIADO" : "MÚSICA"}</span>
          </button>

          <button
            type="button"
            className={`hamburger-btn ${isMobileMenuOpen ? "is-open" : ""}`}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <nav className={`nav-group ${isMobileMenuOpen ? "is-open" : ""}`}>
          <button
            className={`nav-btn ${step === 0 ? "active" : ""}`}
            onClick={() => {
              goTo(0, 0);
              setIsMobileMenuOpen(false);
            }}
          >
            PORTADA
          </button>
          {ANNIVERSARY_DATA.chapters.map((ch) => (
            <button
              key={ch.num}
              className={`nav-btn ${step === ch.targetStep ? "active" : ""}`}
              onClick={() => {
                goTo(ch.targetStep, 0);
                setIsMobileMenuOpen(false);
              }}
            >
              {ch.num} · {ch.title.split(" ")[0].toUpperCase()}
            </button>
          ))}
          <button
            className={`nav-btn ${step === 4 ? "active" : ""}`}
            onClick={() => {
              goTo(4, 0);
              setIsMobileMenuOpen(false);
            }}
          >
            EPÍLOGO
          </button>
        </nav>
      </header>

      <main className="stage">
        <div className={`book-wrapper ${isBookClosed ? "is-closed" : ""}`}>
          <div
            className="tilt-layer"
            style={{
              "--tilt-x": `${tilt.x}deg`,
              "--tilt-y": `${tilt.y}deg`,
            }}
          >
            <div
              className={`book ${mobilePageAnim ? `mobile-anim-${mobilePageAnim}` : ""}`}
            >
              <div className="book-back-board" />

              {/* HOJA 0: PORTADA (FRENTE) / PÁG 1 EX-LIBRIS (REVERSO) */}
              <section
                className={`sheet ${step > 0 ? "flipped" : ""} ${
                  step === 1 && (!isMobile || mobileSide === 0)
                    ? "is-active-left"
                    : ""
                } ${step === 0 ? "is-active-right" : ""}`}
                style={{
                  zIndex: getSheetZIndex(0),
                  visibility: isSheetHidden(0) ? "hidden" : "visible",
                }}
              >
                <div className="face front cover-face">
                  <div className="cover-frame">
                    <span className="corner tl" />
                    <span className="corner tr" />
                    <span className="corner bl" />
                    <span className="corner br" />

                    <div>
                      <div className="cover-pill">
                        {ANNIVERSARY_DATA.editionBadge}
                      </div>
                      <div className="cover-ornament">
                        <BookIcon name="sparkle" size={13} />
                      </div>
                    </div>

                    <div className="cover-medallion">
                      <div className="medallion-ring">
                        <span className="medallion-heart">
                          <BookIcon name="heart" size={26} />
                        </span>
                      </div>
                    </div>

                    <div>
                      <h1 className="cover-title">
                        {ANNIVERSARY_DATA.coverTitle}
                      </h1>
                      <div className="cover-small-heart">
                        <BookIcon name="heart" size={11} />
                      </div>
                      <p className="cover-subtitle">
                        {ANNIVERSARY_DATA.coverSubtitle}
                      </p>
                      <p className="cover-chronicle">
                        {ANNIVERSARY_DATA.coverChronicle}
                      </p>
                    </div>

                    <div className="cover-bottom-motto">IN PERPETUUM</div>
                  </div>
                  <div className="bookmark-ribbon" />
                </div>

                <div className="face back paper-light">
                  <div className="inner-header">
                    <span>FASCÍCULO PRELIMINAR</span>
                    <span>{ANNIVERSARY_DATA.exLibrisYear}</span>
                  </div>

                  <div className="exlibris-wrap">
                    <div className="exlibris-badge">
                      <BookIcon name="heart" size={15} />
                      <small>{ANNIVERSARY_DATA.exLibrisShortDate}</small>
                    </div>
                    <p className="exlibris-sub">EX-LIBRIS AMORIS</p>
                    <p className="exlibris-prop">Propiedad De</p>
                    <h2 className="exlibris-title">
                      {ANNIVERSARY_DATA.exLibrisNames[0]}
                      <br />
                      {ANNIVERSARY_DATA.exLibrisNames[1]}
                    </h2>
                    <div className="exlibris-meta">
                      <span>INSCRIPCIÓN</span>
                      <strong>{ANNIVERSARY_DATA.exLibrisDate}</strong>
                    </div>
                    <p className="exlibris-check">
                      <BookIcon name="check" size={11} /> ARCHIVO INALTERABLE
                    </p>
                  </div>

                  <div className="quote-block">
                    <p>“{ANNIVERSARY_DATA.exLibrisQuote}”</p>
                    <span>— SIEMPRE TUYO, SIEMPRE MÍA —</span>
                  </div>

                  <div className="inner-footer">
                    <span>+ VOLUMEN I</span>
                    {isMobile && (
                      <button
                        type="button"
                        className="mobile-mini-next-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNext();
                        }}
                      >
                        Siguiente →
                      </button>
                    )}
                    <span className="folio-num">1</span>
                  </div>
                </div>
              </section>

              {/* HOJA 1: PÁG 2 ÍNDICE (FRENTE) / PÁG 3 GALERÍA POLAROID (REVERSO) */}
              <section
                className={`sheet ${step > 1 ? "flipped" : ""} ${
                  step === 2 && (!isMobile || mobileSide === 0)
                    ? "is-active-left"
                    : ""
                } ${
                  step === 1 && (!isMobile || mobileSide === 1)
                    ? "is-active-right"
                    : ""
                }`}
                style={{
                  zIndex: getSheetZIndex(1),
                  visibility: isSheetHidden(1) ? "hidden" : "visible",
                }}
              >
                <div className="face front paper-light">
                  <div className="inner-header">
                    <span>TABLA DE MOMENTOS</span>
                    <span>CAPÍTULOS & ANEXOS</span>
                  </div>

                  <div>
                    <p
                      className="toc-kicker"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <BookIcon name="book-open" size={12} /> SUMARIO CEREMONIAL
                    </p>
                    <h2 className="toc-heading">Índice de Capítulos</h2>
                    <p className="toc-lead">
                      Un recorrido por lo que fuimos, somos y seremos.
                    </p>
                  </div>

                  <div className="toc-cards">
                    {ANNIVERSARY_DATA.chapters.map((ch) => (
                      <button
                        key={ch.num}
                        className="toc-card"
                        onClick={() => goTo(ch.targetStep, 0)}
                      >
                        <span className="toc-circle">{ch.num}</span>
                        <span className="toc-text">
                          <strong>{ch.title}</strong>
                          <small>{ch.subtitle}</small>
                        </span>
                        <span className="toc-pill">{ch.tag}</span>
                        <span
                          className="toc-pg"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.15rem",
                          }}
                        >
                          {ch.pageLabel}{" "}
                          <BookIcon name="chevron-right" size={12} />
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="inner-footer">
                    <span className="folio-num">2</span>
                    <button
                      className="pill-btn"
                      onClick={() => goTo(2, 0)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      COMENZAR LECTURA <BookIcon name="arrow-right" size={12} />
                    </button>
                  </div>
                </div>

                <div className="face back paper-blush">
                  <div className="inner-header">
                    <span>CAPÍTULO II · GALERÍA DE RECUERDOS</span>
                    <span className="folio-num">Folio 03</span>
                  </div>

                  {isMobile ? (
                    <div className="mobile-chapter2-merged">
                      <div className="polaroid-grid">
                        {memories.slice(0, 4).map((mem) => (
                          <button
                            key={mem.id}
                            className={`polaroid-card ${
                              mem.id === activeMemory.id ? "selected" : ""
                            } ${clickedPolaroidId === mem.id ? "is-tapped" : ""}`}
                            onClick={() => handleSelectMemory(mem.id)}
                          >
                            <img
                              src={mem.image}
                              alt={mem.title}
                              onLoad={() => markImageLoaded(mem.image)}
                              onError={() => markImageLoaded(mem.image)}
                              className={`polaroid-img ${!loadedImages[mem.image] ? "media-skeleton" : ""}`}
                            />
                            <div className="polaroid-cap">{mem.title}</div>
                            <div className="polaroid-sub">{mem.dateLabel}</div>
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="more-memories-btn"
                        onClick={() => setIsGalleryOpen(true)}
                      >
                        <BookIcon name="sparkle" size={12} /> Ver más de
                        nuestros recuerdos juntos
                      </button>

                      <div
                        className={`note-sheet ${isFlippingNote ? "flip-anim" : ""}`}
                      >
                        <div className="note-top">
                          <div>
                            <h3>{activeMemory.title}</h3>
                            <small>{activeMemory.momentTag}</small>
                          </div>
                          <small>NOTA MANUSCRITA</small>
                        </div>
                        <p className="note-body">{activeMemory.note}</p>
                      </div>

                      <div>
                        <div className="song-player-box">
                          <div className="song-bar">
                            {hasMemorySong ? (
                              <button
                                type="button"
                                className="play-mini"
                                onClick={handleToggleMemorySong}
                                title={
                                  isLoadingSong
                                    ? "Cargando..."
                                    : isPlayingSong
                                      ? "Pausar"
                                      : "Reproducir"
                                }
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                {isLoadingSong ? (
                                  <span
                                    className="audio-loading-spinner"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <BookIcon
                                    name={isPlayingSong ? "pause" : "play"}
                                    size={11}
                                  />
                                )}
                              </button>
                            ) : (
                              <span
                                className="play-mini is-empty"
                                aria-hidden="true"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                <BookIcon name="no-music" size={11} />
                              </span>
                            )}

                            <div className="song-meta">
                              {hasMemorySong ? (
                                <>
                                  <strong>
                                    {activeMemory.songTitle ||
                                      "NUESTRA CANCIÓN"}
                                  </strong>
                                  <span>
                                    {memoryAudioNotice ||
                                      (isLoadingSong
                                        ? "Cargando canción..."
                                        : `${isPlayingSong ? "Reproduciendo" : "Listo"} · ${formatSeconds(songCurrentTime)} / ${songDuration > 0 ? formatSeconds(songDuration) : activeMemory.songTime || "02:30"}`)}
                                  </span>
                                </>
                              ) : (
                                <strong className="no-music-label">
                                  No hay musica disponible
                                </strong>
                              )}
                            </div>
                          </div>

                          {hasMemorySong && (
                            <div className="song-scrubber">
                              <input
                                type="range"
                                className="song-range"
                                min={0}
                                max={songDuration > 0 ? songDuration : 100}
                                step={0.1}
                                value={
                                  songDuration > 0
                                    ? Math.min(songCurrentTime, songDuration)
                                    : 0
                                }
                                disabled={!songDuration}
                                onChange={handleSeekSong}
                                aria-label="Control de tiempo de la canción"
                              />
                            </div>
                          )}
                        </div>

                        <button
                          className="flip-back-btn"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.35rem",
                          }}
                          onClick={() => {
                            const idx = memories.findIndex(
                              (m) => m.id === activeMemory.id,
                            );
                            const nextMem =
                              memories[(idx + 1) % memories.length];
                            handleSelectMemory(nextMem.id);
                          }}
                        >
                          <BookIcon name="rotate" size={11} /> CAMBIAR DE
                          RECUERDO
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="polaroid-grid">
                        {memories.slice(0, 4).map((mem) => (
                          <button
                            key={mem.id}
                            className={`polaroid-card ${
                              mem.id === activeMemory.id ? "selected" : ""
                            } ${clickedPolaroidId === mem.id ? "is-tapped" : ""}`}
                            onClick={() => handleSelectMemory(mem.id)}
                          >
                            <img
                              src={mem.image}
                              alt={mem.title}
                              onLoad={() => markImageLoaded(mem.image)}
                              onError={() => markImageLoaded(mem.image)}
                              className={`polaroid-img ${!loadedImages[mem.image] ? "media-skeleton" : ""}`}
                            />
                            <div className="polaroid-cap">{mem.title}</div>
                            <div className="polaroid-sub">{mem.dateLabel}</div>
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="more-memories-btn"
                        onClick={() => setIsGalleryOpen(true)}
                      >
                        <BookIcon name="sparkle" size={12} /> Ver más de
                        nuestros recuerdos juntos
                      </button>

                      <div className="inner-footer">
                        <span
                          style={{
                            fontFamily: "'Cormorant Garamond', serif",
                            fontStyle: "italic",
                            fontSize: "0.85rem",
                            textTransform: "none",
                            letterSpacing: 0,
                          }}
                        >
                          Pulsa cualquier fotografía para leer su reverso
                        </span>
                        <span>3</span>
                      </div>
                    </>
                  )}
                </div>
              </section>

              {/* HOJA 2: PÁG 4 REVERSO POLAROID (FRENTE) / PÁG 5 MEDIDOR DE AMOR (REVERSO) */}
              <section
                className={`sheet ${step > 2 ? "flipped" : ""} ${
                  step === 3 && (!isMobile || mobileSide === 0)
                    ? "is-active-left"
                    : ""
                } ${
                  step === 2 && (!isMobile || mobileSide === 1)
                    ? "is-active-right"
                    : ""
                }`}
                style={{
                  zIndex: getSheetZIndex(2),
                  visibility: isSheetHidden(2) ? "hidden" : "visible",
                }}
              >
                <div className="face front paper-blush">
                  <div className="inner-header">
                    <span>REVERSO DE LA POLAROID</span>
                    <span>{activeMemory.momentTag}</span>
                  </div>

                  <div
                    className={`note-sheet ${isFlippingNote ? "flip-anim" : ""}`}
                  >
                    <div className="note-top note-top--with-thumb">
                      <div className="note-header-main">
                        {activeMemory?.image && (
                          <img
                            src={activeMemory.image}
                            alt={activeMemory.title}
                            onLoad={() => markImageLoaded(activeMemory.image)}
                            onError={() => markImageLoaded(activeMemory.image)}
                            className={`note-side-thumb ${!loadedImages[activeMemory.image] ? "media-skeleton" : ""}`}
                          />
                        )}
                        <div className="note-title-group">
                          <h3>{activeMemory.title}</h3>
                          <small>ARCHIVO PRIVADO</small>
                        </div>
                      </div>
                      <small className="note-tag-right">NOTA MANUSCRITA</small>
                    </div>
                    <p className="note-body">{activeMemory.note}</p>
                  </div>

                  <div>
                    <div className="song-player-box">
                      <div className="song-bar">
                        {hasMemorySong ? (
                          <button
                            type="button"
                            className="play-mini"
                            onClick={handleToggleMemorySong}
                            title={
                              isLoadingSong
                                ? "Cargando..."
                                : isPlayingSong
                                  ? "Pausar"
                                  : "Reproducir"
                            }
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {isLoadingSong ? (
                              <span
                                className="audio-loading-spinner"
                                aria-hidden="true"
                              />
                            ) : (
                              <BookIcon
                                name={isPlayingSong ? "pause" : "play"}
                                size={12}
                              />
                            )}
                          </button>
                        ) : (
                          <span
                            className="play-mini is-empty"
                            aria-hidden="true"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <BookIcon name="no-music" size={12} />
                          </span>
                        )}

                        <div className="song-meta">
                          {hasMemorySong ? (
                            <>
                              <strong>
                                {activeMemory.songTitle || "NUESTRA CANCIÓN"}
                              </strong>
                              <span>
                                {memoryAudioNotice ||
                                  (isLoadingSong
                                    ? "Cargando canción..."
                                    : `${isPlayingSong ? "Reproduciendo" : "Listo"} · ${formatSeconds(songCurrentTime)} / ${songDuration > 0 ? formatSeconds(songDuration) : activeMemory.songTime || "02:30"}`)}
                              </span>
                            </>
                          ) : (
                            <strong className="no-music-label">
                              No hay musica disponible
                            </strong>
                          )}
                        </div>
                      </div>

                      {hasMemorySong && (
                        <div className="song-scrubber">
                          <input
                            type="range"
                            className="song-range"
                            min={0}
                            max={songDuration > 0 ? songDuration : 100}
                            step={0.1}
                            value={
                              songDuration > 0
                                ? Math.min(songCurrentTime, songDuration)
                                : 0
                            }
                            disabled={!songDuration}
                            onChange={handleSeekSong}
                            aria-label="Control de tiempo de la canción"
                          />
                        </div>
                      )}
                    </div>

                    <button
                      className="flip-back-btn"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.35rem",
                      }}
                      onClick={() => {
                        const idx = memories.findIndex(
                          (m) => m.id === activeMemory.id,
                        );
                        const nextMem = memories[(idx + 1) % memories.length];
                        handleSelectMemory(nextMem.id);
                      }}
                    >
                      <BookIcon name="rotate" size={12} /> VOLVER A GIRAR LA
                      FOTO
                    </button>
                  </div>
                </div>

                <div className="face back paper-dark">
                  <div className="dark-header">
                    <span>• VOLUMEN SECRETO · FOLIO V</span>
                    <span>III</span>
                  </div>

                  <div>
                    <h2 className="chapter-title-dark">Capítulo III</h2>
                    <p className="chapter-sub-italic">
                      Medidor de Amor Imparable
                    </p>
                  </div>

                  <div className="meter-center">
                    <button
                      className={`heart-box-btn ${heartBump ? "bump" : ""}`}
                      onClick={handleAddLove}
                      title="Toca el corazón"
                    >
                      <span className="heart-glyph">
                        <BookIcon name="heart" size={34} />
                      </span>
                    </button>

                    <div className="meter-cal-label">
                      CALIBRACIÓN EN TIEMPO REAL
                    </div>
                    <div className="meter-percent">{formattedLovePercent}</div>
                    <div className="meter-cap-label">DE CAPACIDAD INFINITA</div>

                    <div className="meter-quote-box">
                      {LOVE_NOTES[loveClicks % LOVE_NOTES.length]}
                    </div>

                    <div className="meter-bar-wrap">
                      <div className="meter-track">
                        <div
                          className="meter-fill"
                          style={{
                            width: `${Math.min(100, 82 + loveClicks * 3)}%`,
                          }}
                        />
                      </div>
                      <div className="meter-ticks">
                        <span>Mucho</span>
                        <span>Inmenso</span>
                        <span>Al Universo</span>
                        <span className="active-tick">Incalculable</span>
                      </div>
                    </div>

                    <button
                      className="btn-add-love"
                      onClick={handleAddLove}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      AÑADIR MÁS AMOR <BookIcon name="heart" size={12} />
                    </button>
                  </div>

                  <div className="dark-footer">
                    <span>27 · XII · POR SIEMPRE</span>
                    <span>~ 5 ~</span>
                  </div>
                </div>
              </section>

              {/* HOJA 3: PÁG 6 SORTEO (FRENTE) / PÁG 7 EPÍLOGO CARTA (REVERSO) */}
              <section
                className={`sheet ${step > 3 ? "flipped" : ""} ${
                  step === 4 && (!isMobile || mobileSide === 0)
                    ? "is-active-left"
                    : ""
                } ${
                  step === 3 && (!isMobile || mobileSide === 1)
                    ? "is-active-right"
                    : ""
                }`}
                style={{
                  zIndex: getSheetZIndex(3),
                  visibility: isSheetHidden(3) ? "hidden" : "visible",
                }}
              >
                <div className="face front paper-dark">
                  <div className="dark-header">
                    <span>IV</span>
                    <span>⊙ VALES DE TERNURA CONCEDIDA</span>
                  </div>

                  <div>
                    <h2 className="chapter-title-dark">Capítulo IV</h2>
                    <p className="chapter-sub-italic">
                      Sorteo Romántico Perpetuo
                    </p>
                    <p className="chapter-micro-kicker">
                      GENERA UN VALE VÁLIDO PARA HOY O CUALQUIER DÍA DEL AÑO
                    </p>
                  </div>

                  <div
                    className={`voucher-card ${
                      isSpinningVoucher ? "spinning" : ""
                    }`}
                  >
                    <div className="voucher-cred">CREDENCIA EXCLUSIVA</div>
                    <div className="voucher-code">
                      VALE DE AMOR #{voucherCodeNum}
                    </div>
                    <div className="voucher-award-lbl">PREMIO ADJUDICADO</div>
                    <div className="voucher-prize">
                      {ANNIVERSARY_DATA.vouchers[voucherIndex]}
                    </div>
                    <div className="voucher-meta">
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.25rem",
                        }}
                      >
                        <BookIcon name="clock" size={11} /> Vencimiento: ¡Nunca
                        caduca!
                      </span>
                      <em>Canjeable con un abrazo</em>
                    </div>
                  </div>

                  <div>
                    <button
                      className="btn-gold-voucher"
                      onClick={handleGenerateVoucher}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.4rem",
                      }}
                    >
                      <BookIcon name="ticket" size={13} /> GENERAR NUEVO VALE
                    </button>
                    <p className="voucher-subnote">
                      Tiradas ilimitadas · Garantía de mimos infinitos
                    </p>
                  </div>

                  <div className="dark-footer">
                    <span>~ 6 ~</span>
                    <span>CAPÍTULO SIGUIENTE: EPÍLOGO</span>
                  </div>
                </div>

                {/* PÁGINA 7: EPÍLOGO · CARTA A MI AMOR */}
                <div className="face back paper-dark">
                  <div className="dark-header">
                    <span>EPÍLOGO</span>
                    <span>• 27 DE DICIEMBRE</span>
                  </div>

                  <div className="letter-content">
                    <h2 className="chapter-title-dark">Carta a Mi Amor</h2>
                    <p className="letter-salutation">
                      {ANNIVERSARY_DATA.epilogue.greeting}
                    </p>

                    <div className="letter-scroll">
                      <p className="letter-body dropcap">
                        {ANNIVERSARY_DATA.epilogue.paragraph1}
                      </p>
                      <p className="letter-body">
                        {ANNIVERSARY_DATA.epilogue.paragraph2}
                      </p>
                    </div>

                    <div className="letter-quote-box">
                      {ANNIVERSARY_DATA.epilogue.highlightQuote}
                    </div>

                    <div className="letter-signoff">
                      <div>{ANNIVERSARY_DATA.epilogue.signoffTop}</div>
                      <strong>{ANNIVERSARY_DATA.epilogue.signoffBold}</strong>
                    </div>
                  </div>

                  <div className="dark-footer">
                    <button
                      className="btn-close-book"
                      onClick={() => goTo(0, 0)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <BookIcon name="book-closed" size={12} /> CERRAR NUESTRO
                      LIBRO
                    </button>
                    <span>PÁGINA 7</span>
                  </div>
                </div>
              </section>

              {/* HOJA 4: PÁG 8 CÁPSULA DE PROMESAS */}
              <section
                className={`sheet ${
                  step === 4 && (!isMobile || mobileSide === 1)
                    ? "is-active-right"
                    : ""
                }`}
                style={{
                  zIndex: getSheetZIndex(4),
                  visibility: isSheetHidden(4) ? "hidden" : "visible",
                }}
              >
                <div className="face front paper-dark">
                  <div className="promises-panel">
                    <div className="promises-top-row">
                      <div>
                        <div className="promises-kicker">RECUERDO PERENNE</div>
                        <h2 className="promises-heading">
                          Nuestra Cápsula de Promesas
                        </h2>
                      </div>
                      <div className="date-seal-box">
                        <span>27</span>
                        <span>12</span>
                      </div>
                    </div>

                    {ANNIVERSARY_DATA.promises.map((pr) => (
                      <div className="promise-item" key={pr.num}>
                        <span className="promise-badge">{pr.num}</span>
                        <div>
                          <p className="promise-text">{pr.text}</p>
                          <div className="promise-meta">{pr.footer}</div>
                        </div>
                      </div>
                    ))}

                    <div className="milestone-box">
                      <div>
                        <div className="promises-kicker">HITO DEL CORAZÓN</div>
                        <strong
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.3rem",
                          }}
                        >
                          <BookIcon name="heart" size={13} />{" "}
                          {ANNIVERSARY_DATA.milestoneLabel}
                        </strong>
                      </div>
                      <span style={{ opacity: 0.6 }}>•••</span>
                    </div>
                  </div>

                  <div>
                    <div className="share-actions">
                      <button
                        className="btn-pdf"
                        onClick={() => window.print()}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "0.3rem",
                        }}
                      >
                        <BookIcon name="download" size={12} /> GUARDAR RECUERDO
                        EN PDF
                      </button>
                      <button
                        type="button"
                        className="btn-whatsapp"
                        onClick={handleShareWhatsapp}
                      >
                        <BookIcon name="send" size={12} />
                        ENVIAR POR WHATSAPP
                      </button>
                    </div>

                    <div
                      className="dark-footer"
                      style={{ marginTop: "0.55rem" }}
                    >
                      <span></span>
                      <span>PÁGINA 8</span>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
          <div className={`outside-cta ${step !== 0 ? "hidden" : ""}`}>
            <button className="btn-open-hero" onClick={() => goTo(1, 0)}>
              <BookIcon name="book-open" size={15} /> ABRIR NUESTRO LIBRO{" "}
              <BookIcon name="chevron-left" size={14} />
            </button>
            <p className="outside-hint">
              - Toca para desatar el lazo y recorrer nuestras memorias •
            </p>
          </div>
        </div>
      </main>

      <footer className="bottombar">
        <button
          className="action-btn"
          disabled={step === 0}
          onClick={handlePrev}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.3rem",
          }}
        >
          <BookIcon name="arrow-left" size={12} /> ANTERIOR
        </button>
        <span className="page-status">
          {STEP_LABELS[step]}
          {isMobile && step > 0 ? ` (${mobileSide === 0 ? "Izq" : "Der"})` : ""}
        </span>
        <button
          className="action-btn"
          disabled={isAtEnd}
          onClick={handleNext}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.3rem",
          }}
        >
          SIGUIENTE <BookIcon name="arrow-right" size={12} />
        </button>
      </footer>

      <MemoriesGalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        memories={memories}
        selectedId={activeMemory?.id}
        onSelectMemory={(id) => handleSelectMemory(id)}
        isPlayingSong={isPlayingSong}
        isLoadingSong={isLoadingSong}
        songCurrentTime={songCurrentTime}
        songDuration={songDuration}
        formatSeconds={formatSeconds}
        onPlayMemorySong={handlePlaySpecificMemorySong}
        onSeekSong={handleSeekSong}
      />
    </div>
  );
}