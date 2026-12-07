import { BookIcon } from "./BookIcon";

export function MemoriesGalleryModal({
  isOpen,
  onClose,
  memories,
  selectedId,
  onSelectMemory,
  isPlayingSong,
  songCurrentTime,
  songDuration,
  formatSeconds,
  onPlayMemorySong,
  onSeekSong,
}) {
  if (!isOpen) return null;

  const activeItem =
    memories.find((m) => m.id === selectedId) || memories[0] || null;

  return (
    <div
      className="gallery-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Galería de recuerdos"
      onClick={onClose}
    >
      <div className="gallery-exhibition" onClick={(e) => e.stopPropagation()}>
        <header className="gallery-top">
          <div>
            <span className="gallery-kicker">
              <BookIcon name="sparkle" size={12} /> SALA DE EXPOSICIÓN · NUESTRA
              HISTORIA
            </span>
            <h2 className="gallery-title">Galería de Recuerdos</h2>
          </div>

          <div className="gallery-actions">
            <button
              type="button"
              className="gallery-close-btn"
              onClick={onClose}
              aria-label="Cerrar galería"
            >
              ✕ VOLVER AL LIBRO
            </button>
          </div>
        </header>

        <div className="gallery-body">
          <div className="gallery-wall">
            {memories.map((mem, idx) => {
              const isSelected = activeItem?.id === mem.id;
              const hasSong = Boolean(mem.audioUrl);
              const isThisPlaying = isSelected && isPlayingSong;

              return (
                <article
                  key={mem.id}
                  className={`gallery-frame-card ${isSelected ? "is-selected" : ""}`}
                  onClick={() => onSelectMemory(mem.id)}
                >
                  <div className="gallery-mat">
                    <img
                      src={mem.image}
                      alt={mem.title}
                      className="gallery-photo"
                    />
                  </div>

                  <div className="gallery-plaque">
                    <span className="gallery-plaque-num">
                      OBRA {String(idx + 1).padStart(2, "0")} · {mem.dateLabel}
                    </span>
                    <h3>{mem.title}</h3>
                    <p>{mem.note}</p>

                    <div
                      className="gallery-card-player"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {hasSong ? (
                        <button
                          type="button"
                          className="gallery-mini-play"
                          onClick={() => onPlayMemorySong(mem)}
                          title={isThisPlaying ? "Pausar" : "Reproducir"}
                        >
                          <BookIcon
                            name={isThisPlaying ? "pause" : "play"}
                            size={11}
                          />
                          <span>{mem.songTitle || "Nuestra canción"}</span>
                        </button>
                      ) : (
                        <div className="gallery-no-music">
                          <BookIcon name="no-music" size={12} />
                          <span>No hay musica disponible</span>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {activeItem && (
            <aside className="gallery-spotlight">
              <div className="spotlight-label">RECUERDO EN DETALLE</div>
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="spotlight-img"
              />
              <div className="spotlight-date">{activeItem.momentTag}</div>
              <h3 className="spotlight-title">{activeItem.title}</h3>
              <p className="spotlight-note">“{activeItem.note}”</p>

              <div className="spotlight-player-box">
                {activeItem.audioUrl ? (
                  <>
                    <div className="spotlight-player-top">
                      <button
                        type="button"
                        className="play-mini"
                        onClick={() => onPlayMemorySong(activeItem)}
                        title={
                          activeItem.id === selectedId && isPlayingSong
                            ? "Pausar"
                            : "Reproducir"
                        }
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <BookIcon
                          name={
                            activeItem.id === selectedId && isPlayingSong
                              ? "pause"
                              : "play"
                          }
                          size={12}
                        />
                      </button>

                      <div className="song-meta">
                        <strong>
                          {activeItem.songTitle || "NUESTRA CANCIÓN"}
                        </strong>
                        <span>
                          {activeItem.id === selectedId
                            ? `${isPlayingSong ? "Reproduciendo" : "Listo"} · ${formatSeconds(songCurrentTime)} / ${songDuration > 0 ? formatSeconds(songDuration) : activeItem.songTime || "02:30"}`
                            : `Listo · 00:00 / ${activeItem.songTime || "02:30"}`}
                        </span>
                      </div>
                    </div>

                    {activeItem.id === selectedId && (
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
                          onChange={onSeekSong}
                          aria-label="Control de tiempo de la canción"
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="song-bar">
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
                    <div className="song-meta">
                      <strong className="no-music-label">
                        No hay musica disponible
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}