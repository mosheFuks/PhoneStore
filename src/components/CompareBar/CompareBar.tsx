import type { Producto } from '../../data/types'
import './CompareBar.css'

interface CompareBarProps {
  seleccionados: Producto[]
  onRemove: (producto: Producto) => void
  onComparar: () => void
}

function CompareBar({ seleccionados, onRemove, onComparar }: CompareBarProps) {
  const visible = seleccionados.length > 0

  return (
    <div
      className={`compare-bar${visible ? ' compare-bar--visible' : ''}`}
      aria-live="polite"
      aria-label="Productos seleccionados para comparar"
    >
      <div className="compare-bar__inner">
        <div className="compare-bar__chips">
          {seleccionados.map(p => (
            <span key={p.id} className="compare-chip">
              <span className="compare-chip__name">{p.modelo}</span>
              <button
                className="compare-chip__remove"
                onClick={() => onRemove(p)}
                aria-label={`Quitar ${p.modelo}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <div className="compare-bar__actions">
          <span className="compare-bar__count">
            {seleccionados.length}<span className="compare-bar__count-max">/3</span>
          </span>
          <button
            className="compare-bar__btn"
            onClick={onComparar}
            disabled={seleccionados.length < 2}
            aria-label="Abrir comparador"
          >
            Comparar
          </button>
        </div>
      </div>
    </div>
  )
}

export default CompareBar
