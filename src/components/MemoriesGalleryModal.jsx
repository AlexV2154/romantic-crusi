import { useState } from "react";
import { BookIcon } from "./BookIcon";

const EMPTY_FORM = {
  title: "",
  dateValue: "",
  legacyDateLabel: "",
  note: "",
  songTitle: "",
  songTime: "02:30",
  image: "",
  imageName: "",
  audioUrl: "",
};

const MONTHS = [
  "ENE",
  "FEB",
  "MAR",
  "ABR",
  "MAY",
  "JUN",
  "JUL",
  "AGO",
  "SEP",
  "OCT",
  "NOV",
  "DIC",
];

function formatDateBadge(isoDate) {
  if (!isoDate) return "MOMENTO ESPECIAL";
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;

  const monthLabel = MONTHS[month - 1] || "";
  return `${String(day).padStart(2, "0")} ${monthLabel} ${year}`;
}

function parseBadgeToIsoDate(dateLabel) {
  if (!dateLabel) return "";
  const match = dateLabel
    .trim()
    .toUpperCase()
    .match(/^(\d{1,2})\s+([A-Z]{3})\s+(\d{4})$/);
  if (!match) return "";

  const day = String(Number(match[1])).padStart(2, "0");
  const monthIdx = MONTHS.indexOf(match[2]);
  const year = match[3];
  if (monthIdx === -1) return "";

  return `${year}-${String(monthIdx + 1).padStart(2, "0")}-${day}`;
}

export function MemoriesGalleryModal({
  isOpen,
  onClose,
  memories,
  selectedId,
  onSelectMemory,
  onAddMemory,
  onEditMemory,
  onDeleteMemory,
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errorMsg, setErrorMsg] = useState("");
  const [memoryToDelete, setMemoryToDelete] = useState(null);

  if (!isOpen) return null;

  const activeItem =
    memories.find((m) => m.id === selectedId) || memories[0] || null;

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrorMsg("");
    setShowAddForm(true);
  };

  const openEditModal = (mem) => {
    const parsedIso = parseBadgeToIsoDate(mem.dateLabel);
    setEditingId(mem.id);
    setForm({
      title: mem.title || "",
      dateValue: parsedIso,
      legacyDateLabel: parsedIso ? "" : mem.dateLabel || "",
      note: mem.note || "",
      songTitle: mem.songTitle || "",
      songTime: mem.songTime || "02:30",
      image: mem.image || "",
      imageName: mem.imageName || (mem.image ? "Imagen actual" : ""),
      audioUrl: mem.audioUrl || "",
    });
    setErrorMsg("");
    setShowAddForm(true);
  };

  const closeFormModal = () => {
    setShowAddForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrorMsg("");
  };

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        image: String(reader.result || ""),
        imageName: file.name,
      }));
      setErrorMsg("");
    };
    reader.readAsDataURL(file);
  };

  const handleAudioFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const cleanName = file.name.replace(/\.[^/.]+$/, "").trim();
    const reader = new FileReader();

    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const tempAudio = new Audio(dataUrl);

      tempAudio.addEventListener("loadedmetadata", () => {
        if (Number.isFinite(tempAudio.duration) && tempAudio.duration > 0) {
          const mins = Math.floor(tempAudio.duration / 60);
          const secs = Math.floor(tempAudio.duration % 60);
          const formattedTime = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
          setForm((prev) => ({
            ...prev,
            audioUrl: dataUrl,
            songTitle: cleanName,
            songTime: formattedTime,
          }));
        }
      });

      setForm((prev) => ({
        ...prev,
        audioUrl: dataUrl,
        songTitle: cleanName,
      }));
      setErrorMsg("");
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const hasDate = Boolean(form.dateValue || form.legacyDateLabel);
    if (!form.title.trim() || !hasDate || !form.image || !form.note.trim()) {
      setErrorMsg(
        "Completa los campos obligatorios: nombre, fecha, imagen y descripción.",
      );
      return;
    }

    const hasSongTitle = Boolean(form.songTitle.trim());
    const hasAudioFile = Boolean(form.audioUrl);

    if (hasSongTitle && !hasAudioFile) {
      setErrorMsg(
        "Si escribes el nombre de una canción, debes subir un archivo de audio.",
      );
      return;
    }

    const formattedDate = form.dateValue
      ? formatDateBadge(form.dateValue)
      : form.legacyDateLabel;

    const existingMemory = editingId
      ? memories.find((m) => m.id === editingId)
      : null;

    const memoryPayload = {
      id: editingId || `mem-${Date.now()}`,
      title: form.title.trim(),
      dateLabel: formattedDate,
      momentTag: form.dateValue
        ? formattedDate
        : existingMemory?.momentTag || formattedDate,
      note: form.note.trim(),
      songTitle: hasSongTitle ? form.songTitle.trim() : "",
      songTime: hasAudioFile ? form.songTime.trim() || "02:45" : "",
      image: form.image,
      imageName: form.imageName || existingMemory?.imageName || "",
      audioUrl: form.audioUrl || "",
    };

    if (editingId) {
      onEditMemory(memoryPayload);
      onSelectMemory(editingId);
    } else {
      onAddMemory(memoryPayload);
      onSelectMemory(memoryPayload.id);
    }

    closeFormModal();
  };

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
              className="gallery-add-btn"
              onClick={openCreateModal}
            >
              + AÑADIR RECUERDO
            </button>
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
              return (
                <article
                  key={mem.id}
                  className={`gallery-frame-card ${isSelected ? "is-selected" : ""}`}
                  onClick={() => onSelectMemory(mem.id)}
                >
                  <div className="gallery-mat">
                    <div className="gallery-card-tools">
                      <button
                        type="button"
                        className="gallery-edit-btn"
                        title="Editar recuerdo"
                        aria-label={`Editar ${mem.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(mem);
                        }}
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        className="gallery-delete-btn"
                        title="Eliminar recuerdo"
                        aria-label={`Eliminar ${mem.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setMemoryToDelete(mem);
                        }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M3 6h18" />
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                          <line x1="10" y1="11" x2="10" y2="17" />
                          <line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                      </button>
                    </div>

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
                    {mem.songTitle && (
                      <div className="gallery-plaque-song">
                        <BookIcon name="play" size={11} />
                        <span>{mem.songTitle}</span>
                      </div>
                    )}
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
              {activeItem.songTitle && (
                <div className="spotlight-song">
                  <BookIcon name="play" size={12} />
                  <div>
                    <strong>{activeItem.songTitle}</strong>
                    {activeItem.songTime && (
                      <small>{activeItem.songTime}</small>
                    )}
                  </div>
                </div>
              )}
            </aside>
          )}
        </div>

        {showAddForm && (
          <div className="memory-modal-backdrop">
            <form
              className="memory-modal-card"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSubmit}
            >
              <div className="memory-modal-header">
                <div>
                  <span className="gallery-kicker">
                    {editingId
                      ? "ACTUALIZAR PIEZA"
                      : "NUEVA PIEZA EN EL ARCHIVO"}
                  </span>
                  <h3>{editingId ? "Editar Recuerdo" : "Añadir Recuerdo"}</h3>
                </div>
                <button
                  type="button"
                  className="modal-x-btn"
                  onClick={closeFormModal}
                  aria-label="Cerrar modal"
                >
                  ✕
                </button>
              </div>

              <div className="memory-form-grid">
                <label className="memory-field">
                  <span>Nombre del recuerdo *</span>
                  <input
                    type="text"
                    placeholder="Ej. Nuestra tarde en la playa"
                    value={form.title}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, title: e.target.value }));
                      if (errorMsg) setErrorMsg("");
                    }}
                  />
                </label>

                <label className="memory-field">
                  <span>Fecha *</span>
                  <input
                    type="date"
                    className="date-picker-input"
                    value={form.dateValue}
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        dateValue: e.target.value,
                        legacyDateLabel: e.target.value
                          ? ""
                          : prev.legacyDateLabel,
                      }));
                      if (errorMsg) setErrorMsg("");
                    }}
                  />
                  {!form.dateValue && form.legacyDateLabel && (
                    <small className="legacy-date-hint">
                      Actual: {form.legacyDateLabel} (elige fecha para
                      cambiarla)
                    </small>
                  )}
                </label>

                <div className="memory-field full-span">
                  <span>Imagen desde tu dispositivo *</span>
                  <div className="device-upload-box">
                    <div className="device-upload-info">
                      {form.image ? (
                        <>
                          <img
                            src={form.image}
                            alt="Vista previa"
                            className="device-upload-thumb"
                          />
                          <span className="device-upload-name">
                            {form.imageName || "Imagen seleccionada"}
                          </span>
                        </>
                      ) : (
                        <span className="device-upload-placeholder">
                          Selecciona una foto desde tu galería o archivos
                        </span>
                      )}
                    </div>
                    <label className="file-pick-btn">
                      {form.image ? "CAMBIAR IMAGEN" : "ELEGIR IMAGEN"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFile}
                        hidden
                      />
                    </label>
                  </div>
                </div>

                <label className="memory-field full-span">
                  <span>Descripción breve *</span>
                  <textarea
                    rows={3}
                    placeholder="Escribe qué hizo especial este momento..."
                    value={form.note}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, note: e.target.value }));
                      if (errorMsg) setErrorMsg("");
                    }}
                  />
                </label>

                <label className="memory-field full-span">
                  <span>Canción (opcional)</span>
                  <div className="image-input-row">
                    <input
                      type="text"
                      placeholder="Ej. Chino y nacho - Mi niña bonita"
                      value={form.songTitle}
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          songTitle: e.target.value,
                        }));
                        if (errorMsg) setErrorMsg("");
                      }}
                    />
                    <label className="file-pick-btn">
                      {form.audioUrl ? "CAMBIAR AUDIO" : "SUBIR AUDIO"}
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioFile}
                        hidden
                      />
                    </label>
                  </div>
                  {form.audioUrl && (
                    <small className="audio-attached-note">
                      Archivo de audio listo para guardar
                    </small>
                  )}
                </label>
              </div>

              {errorMsg && <p className="memory-form-error">{errorMsg}</p>}

              <div className="memory-modal-footer">
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={closeFormModal}
                >
                  CANCELAR
                </button>
                <button type="submit" className="modal-save-btn">
                  {editingId ? "GUARDAR CAMBIOS" : "GUARDAR EN GALERÍA"}
                </button>
              </div>
            </form>
          </div>
        )}

        {memoryToDelete && (
          <div
            className="memory-modal-backdrop"
            onClick={() => setMemoryToDelete(null)}
          >
            <div
              className="confirm-delete-card"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="confirm-delete-title"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="gallery-kicker">CONFIRMAR ACCIÓN</span>
              <h3 id="confirm-delete-title" className="confirm-delete-title">
                ¿Está seguro de eliminar este recuerdo?
              </h3>
              <p className="confirm-delete-sub">
                “{memoryToDelete.title}” se quitará de la galería.
              </p>

              <div className="confirm-delete-actions">
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={() => setMemoryToDelete(null)}
                >
                  RECHAZAR
                </button>
                <button
                  type="button"
                  className="modal-danger-btn"
                  onClick={() => {
                    onDeleteMemory(memoryToDelete.id);
                    setMemoryToDelete(null);
                  }}
                >
                  ACEPTAR
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
