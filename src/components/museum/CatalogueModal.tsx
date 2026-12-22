import { EXHIBITS, type Exhibit } from '../../data/exhibits';

interface CatalogueModalProps {
  open: boolean;
  onClose: () => void;
  onSelectExhibit: (exhibit: Exhibit) => void;
  onGoHorizon: () => void;
}

export function CatalogueModal({
  open,
  onClose,
  onSelectExhibit,
  onGoHorizon,
}: CatalogueModalProps) {
  if (!open) return null;

  return (
    <div
      className="catalogue-backdrop"
      role="dialog"
      aria-label="All works catalogue"
      onClick={onClose}
    >
      <div className="catalogue-panel" onClick={(e) => e.stopPropagation()}>
        <div className="catalogue-header">
          <div>
            <p className="catalogue-kicker">Collection · 2024–2026</p>
            <h2 className="catalogue-title">ALL WORKS</h2>
          </div>
          <button type="button" className="museum-close-circle" onClick={onClose} aria-label="Close catalogue">
            ×
          </button>
        </div>

        <div className="catalogue-grid">
          {EXHIBITS.map((ex) => (
            <button
              key={ex.id}
              type="button"
              className="catalogue-card"
              onClick={() => {
                onClose();
                onSelectExhibit(ex);
              }}
            >
              <div className="catalogue-thumb-wrap">
                <img src={ex.texUrl} alt={ex.title} className="catalogue-thumb" />
              </div>
              <div className="catalogue-card-meta">
                <span className="catalogue-year">{ex.year}</span>
                <span className="catalogue-name">{ex.title}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="catalogue-footer">
          <button
            type="button"
            className="museum-btn-secondary"
            onClick={() => {
              onClose();
              onGoHorizon();
            }}
          >
            Enter Horizon Room →
          </button>
        </div>
      </div>
    </div>
  );
}
