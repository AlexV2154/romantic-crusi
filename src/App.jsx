import { useEffect, useState } from "react";
import { ANNIVERSARY_DATA } from "./data/anniversaryData";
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
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 700);
  const [curveLeft, setCurveLeft] = useState(16);
  const [curveRight, setCurveRight] = useState(16);

  // Estado Galería Polaroid (Cap. II)
  const [selectedId, setSelectedId] = useState(ANNIVERSARY_DATA.memories[1].id);
  const [isFlippingNote, setIsFlippingNote] = useState(false);
  const [isPlayingSong, setIsPlayingSong] = useState(false);

  // Estado Medidor de Amor (Cap. III)
  const [loveClicks, setLoveClicks] = useState(0);
  const [heartBump, setHeartBump] = useState(false);

  // Estado Sorteo Romántico (Cap. IV)
  const [voucherIndex, setVoucherIndex] = useState(0);
  const [voucherCodeNum, setVoucherCodeNum] = useState(2712);
  const [isSpinningVoucher, setIsSpinningVoucher] = useState(false);
  const [unlockedVouchers, setUnlockedVouchers] = useState([
    "Desayuno en la cama",
    "Noche de pelis y mimos",
  ]);

  const activeMemory =
    ANNIVERSARY_DATA.memories.find((m) => m.id === selectedId) ||
    ANNIVERSARY_DATA.memories[0];

  const currentLoveValue =
    ANNIVERSARY_DATA.loveMeter.basePercent +
    loveClicks * ANNIVERSARY_DATA.loveMeter.stepIncrement;

  const formattedLovePercent = `${currentLoveValue.toLocaleString("en-US")}%`;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 700);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--curve-left",
      `${curveLeft}px`,
    );
    document.documentElement.style.setProperty(
      "--curve-right",
      `${curveRight}px`,
    );
  }, [curveLeft, curveRight]);

  const goTo = (nextStep, side = 0) => {
    const clamped = Math.max(0, Math.min(TOTAL_SHEETS, nextStep));
    setStep(clamped);
    setMobileSide(side);
  };

  const handleSelectMemory = (id) => {
    setIsFlippingNote(true);
    setSelectedId(id);
    if (isMobile) setMobileSide(1);
    setTimeout(() => setIsFlippingNote(false), 320);
  };

  const handleAddLove = () => {
    setLoveClicks((c) => c + 1);
    setHeartBump(true);
    setTimeout(() => setHeartBump(false), 180);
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
      const chosen = list[nextIdx];
      const shortLabel = chosen.split("+")[0].trim();

      setVoucherIndex(nextIdx);
      setVoucherCodeNum((n) => n + 1);
      setUnlockedVouchers((prev) =>
        prev.includes(shortLabel) ? prev : [shortLabel, ...prev],
      );
      setIsSpinningVoucher(false);
    }, 260);
  };

  const handleShareWhatsApp = () => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`${ANNIVERSARY_DATA.whatsappText} ${url}`);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const handleNext = () => {
    if (!isMobile) return goTo(step + 1);
    if (step === 0) return goTo(1, 0);
    if (mobileSide === 0) return setMobileSide(1);
    if (step < TOTAL_SHEETS) return goTo(step + 1, 0);
  };

  const handlePrev = () => {
    if (!isMobile) return goTo(step - 1);
    if (step === 0) return;
    if (mobileSide === 1) return setMobileSide(0);
    goTo(step - 1, step - 1 === 0 ? 0 : 1);
  };

  const isAtEnd = !isMobile
    ? step === TOTAL_SHEETS
    : step === TOTAL_SHEETS && mobileSide === 1;

  // Estado de inclinación sutil con el puntero (sin mover el libro de lugar)
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Normalizamos entre -1 y 1 y aplicamos un rango suave (máx ~4.5 grados)
    const normX = (e.clientX - centerX) / (rect.width / 2);
    const normY = (e.clientY - centerY) / (rect.height / 2);

    const clampedX = Math.max(-1, Math.min(1, normX));
    const clampedY = Math.max(-1, Math.min(1, normY));

    setTilt({
      x: (-clampedY * 4.2).toFixed(2),
      y: (clampedX * 5).toFixed(2),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-title">{ANNIVERSARY_DATA.brandTitle}</div>
          <div className="brand-sub">{ANNIVERSARY_DATA.brandDate}</div>
        </div>

        <nav className="nav-group">
          <button
            className={`nav-btn ${step === 0 ? "active" : ""}`}
            onClick={() => goTo(0, 0)}
          >
            PORTADA
          </button>
          {ANNIVERSARY_DATA.chapters.map((ch) => (
            <button
              key={ch.num}
              className={`nav-btn ${step === ch.targetStep ? "active" : ""}`}
              onClick={() => goTo(ch.targetStep, 0)}
            >
              {ch.num} · {ch.title.split(" ")[0].toUpperCase()}
            </button>
          ))}
          <button
            className={`nav-btn ${step === 4 ? "active" : ""}`}
            onClick={() => goTo(4, 0)}
          >
            EPÍLOGO
          </button>
        </nav>

        <div className="curve-tools">
          <label className="curve-box">
            <span>CURVA IZQ</span>
            <input
              type="range"
              min="0"
              max="40"
              value={curveLeft}
              onChange={(e) => setCurveLeft(Number(e.target.value))}
            />
            <strong>{curveLeft}px</strong>
          </label>
          <label className="curve-box">
            <span>CURVA DER</span>
            <input
              type="range"
              min="0"
              max="40"
              value={curveRight}
              onChange={(e) => setCurveRight(Number(e.target.value))}
            />
            <strong>{curveRight}px</strong>
          </label>
        </div>
      </header>

      <main
        className="stage"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div className={`book-wrapper ${step === 0 ? "is-closed" : ""}`}>
          <div
            className="tilt-layer"
            style={{
              "--tilt-x": `${tilt.x}deg`,
              "--tilt-y": `${tilt.y}deg`,
            }}
          >
            <div className="book">
              <div className="book-back-board" />

              {/* HOJA 0: PORTADA (FRENTE) / PÁG 1 EX-LIBRIS (REVERSO) */}
              <section
  className={`sheet ${step > 0 ? "flipped" : ""} ${step === 1 ? "is-active-left" : ""} ${step === 0 ? "is-active-right" : ""}`}
  style={{ zIndex: step === 0 ? 20 : step === 1 ? 15 : 2 }}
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
                      <div className="cover-ornament">✦</div>
                    </div>

                    <div className="cover-medallion">
                      <div className="medallion-ring">
                        <span className="medallion-heart">♥</span>
                      </div>
                    </div>

                    <div>
                      <h1 className="cover-title">
                        {ANNIVERSARY_DATA.coverTitle}
                      </h1>
                      <div className="cover-small-heart">♥</div>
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
                      <span>♥</span>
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
                    <p className="exlibris-check">✓ ARCHIVO INALTERABLE</p>
                  </div>

                  <div className="quote-block">
                    <p>“{ANNIVERSARY_DATA.exLibrisQuote}”</p>
                    <span>— SIEMPRE TUYO, SIEMPRE MÍA —</span>
                  </div>

                  <div className="inner-footer">
                    <span>✦ VOLUMEN I</span>
                    <span className="folio-num">1</span>
                  </div>
                </div>
              </section>

              {/* HOJA 1: PÁG 2 ÍNDICE (FRENTE) / PÁG 3 GALERÍA POLAROID (REVERSO) */}
              <section
  className={`sheet ${step > 1 ? "flipped" : ""} ${step === 2 ? "is-active-left" : ""} ${step === 1 ? "is-active-right" : ""}`}
  style={{ zIndex: step === 1 ? 16 : step === 2 ? 15 : 3 }}
>
                <div className="face front paper-light">
                  <div className="inner-header">
                    <span>TABLA DE MOMENTOS</span>
                    <span>CAPÍTULOS & ANEXOS</span>
                  </div>

                  <div>
                    <p className="toc-kicker">📖 SUMARIO CEREMONIAL</p>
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
                        <span className="toc-pg">{ch.pageLabel} ›</span>
                      </button>
                    ))}
                  </div>

                  <div className="inner-footer">
                    <span className="folio-num">2</span>
                    <button className="pill-btn" onClick={() => goTo(2, 0)}>
                      COMENZAR LECTURA →
                    </button>
                  </div>
                </div>

                <div className="face back paper-blush">
                  <div className="inner-header">
                    <span>CAPÍTULO II · GALERÍA DE RECUERDOS</span>
                    <span className="folio-num">Folio 03</span>
                  </div>

                  <div className="polaroid-grid">
                    {ANNIVERSARY_DATA.memories.map((mem) => (
                      <button
                        key={mem.id}
                        className={`polaroid-card ${
                          mem.id === activeMemory.id ? "selected" : ""
                        }`}
                        onClick={() => handleSelectMemory(mem.id)}
                      >
                        <img
                          src={mem.image}
                          alt={mem.title}
                          className="polaroid-img"
                        />
                        <div className="polaroid-cap">{mem.title}</div>
                        <div className="polaroid-sub">{mem.dateLabel}</div>
                      </button>
                    ))}
                  </div>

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
                    <span>03 / 28</span>
                  </div>
                </div>
              </section>

              {/* HOJA 2: PÁG 4 REVERSO POLAROID (FRENTE) / PÁG 5 MEDIDOR DE AMOR (REVERSO) */}
              <section
  className={`sheet ${step > 2 ? "flipped" : ""} ${step === 3 ? "is-active-left" : ""} ${step === 2 ? "is-active-right" : ""}`}
  style={{ zIndex: step === 2 ? 16 : step === 3 ? 15 : 4 }}
>
                <div className="face front paper-blush">
                  <div className="inner-header">
                    <span>REVERSO DE LA POLAROID</span>
                    <span>{activeMemory.momentTag}</span>
                  </div>

                  <div
                    className={`note-sheet ${isFlippingNote ? "flip-anim" : ""}`}
                  >
                    <div className="note-top">
                      <div>
                        <h3>{activeMemory.title}</h3>
                        <small>ARCHIVO PRIVADO</small>
                      </div>
                      <small>NOTA MANUSCRITA</small>
                    </div>
                    <p className="note-body">{activeMemory.note}</p>
                    <p className="note-sign">{activeMemory.signature}</p>
                  </div>

                  <div>
                    <div className="song-bar">
                      <button
                        className="play-mini"
                        onClick={() => setIsPlayingSong((prev) => !prev)}
                        title="Reproducir / Pausar"
                      >
                        {isPlayingSong ? "❚❚" : "▶"}
                      </button>
                      <div className="song-meta">
                        <strong>{activeMemory.songTitle}</strong>
                        <span>
                          {isPlayingSong ? "Reproduciendo" : "Listo"} ·{" "}
                          {activeMemory.songTime}
                        </span>
                      </div>
                    </div>

                    <button
                      className="flip-back-btn"
                      onClick={() => {
                        const idx = ANNIVERSARY_DATA.memories.findIndex(
                          (m) => m.id === activeMemory.id,
                        );
                        const nextMem =
                          ANNIVERSARY_DATA.memories[
                            (idx + 1) % ANNIVERSARY_DATA.memories.length
                          ];
                        handleSelectMemory(nextMem.id);
                      }}
                    >
                      ↻ VOLVER A GIRAR LA FOTO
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
                      <span className="heart-glyph">♥</span>
                    </button>

                    <div className="meter-cal-label">
                      CALIBRACIÓN EN TIEMPO REAL
                    </div>
                    <div className="meter-percent">{formattedLovePercent}</div>
                    <div className="meter-cap-label">DE CAPACIDAD INFINITA</div>

                    <div className="meter-quote-box">
                      {ANNIVERSARY_DATA.loveMeter.overflowMessage}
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

                    <button className="btn-add-love" onClick={handleAddLove}>
                      AÑADIR MÁS AMOR ♥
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
  className={`sheet ${step > 3 ? "flipped" : ""} ${step === 4 ? "is-active-left" : ""} ${step === 3 ? "is-active-right" : ""}`}
  style={{ zIndex: step === 3 ? 16 : step === 4 ? 15 : 5 }}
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
                      <span>◷ Vencimiento: ¡Nunca caduca!</span>
                      <em>Canjeable con un abrazo</em>
                    </div>
                  </div>

                  <div>
                    <button
                      className="btn-gold-voucher"
                      onClick={handleGenerateVoucher}
                    >
                      ⊞ GENERAR NUEVO VALE ⊙
                    </button>
                    <p className="voucher-subnote">
                      Tiradas ilimitadas · Garantía de mimos infinitos
                    </p>

                    <div className="voucher-history">
                      <div className="voucher-history-title">
                        ❐ HISTORIAL DE VALES DESBLOQUEADOS:
                      </div>
                      <div className="voucher-history-list">
                        {unlockedVouchers.map((item, i) => (
                          <span key={`${item}-${i}`} className="voucher-chip">
                            ⊙ {item}
                          </span>
                        ))}
                      </div>
                    </div>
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

                  <div>
                    <h2 className="chapter-title-dark">Carta a Mi Amor</h2>
                    <p className="letter-salutation">
                      {ANNIVERSARY_DATA.epilogue.greeting}
                    </p>
                    <p className="letter-body dropcap">
                      {ANNIVERSARY_DATA.epilogue.paragraph1}
                    </p>
                    <p className="letter-body">
                      {ANNIVERSARY_DATA.epilogue.paragraph2}
                    </p>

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
                    >
                      📖 CERRAR NUESTRO LIBRO
                    </button>
                    <span>PÁGINA 7</span>
                  </div>
                </div>
              </section>

              {/* HOJA 4: PÁG 8 CÁPSULA DE PROMESAS */}
              <section
  className={`sheet ${step === 4 ? "is-active-right" : ""}`}
  style={{ zIndex: step === 4 ? 16 : 1 }}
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
                        <strong>♥ {ANNIVERSARY_DATA.milestoneLabel}</strong>
                      </div>
                      <span style={{ opacity: 0.6 }}>•••</span>
                    </div>
                  </div>

                  <div>
                    <div className="share-actions">
                      <button
                        className="btn-pdf"
                        onClick={() => window.print()}
                      >
                        ⇩ GUARDAR RECUERDO EN PDF
                      </button>
                      <button
                        className="btn-whatsapp"
                        onClick={handleShareWhatsApp}
                      >
                        ✈ ENVIAR POR WHATSAPP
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
              <span>📖</span> ABRIR NUESTRO LIBRO <span>‹</span>
            </button>
            <p className="outside-hint">
              • Toca para desatar el lazo y recorrer nuestras memorias •
            </p>
          </div>
        </div>
      </main>

      <footer className="bottombar">
        <button
          className="action-btn"
          disabled={step === 0}
          onClick={handlePrev}
        >
          ← ANTERIOR
        </button>
        <span className="page-status">
          {STEP_LABELS[step]}
          {isMobile && step > 0 ? ` (${mobileSide === 0 ? "Izq" : "Der"})` : ""}
        </span>
        <button className="action-btn" disabled={isAtEnd} onClick={handleNext}>
          SIGUIENTE →
        </button>
      </footer>
    </div>
  );
}
