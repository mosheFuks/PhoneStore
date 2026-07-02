import { useEffect, useState } from 'react'
import type { Producto } from '../../data/types'
import { buildWhatsappLink } from '../../utils/whatsappMessage'
import './CompareModal.css'

interface CompareModalProps {
  seleccionados: Producto[]
  onClose: () => void
}

function parseGB(val?: string): number {
  if (!val) return 0
  return parseInt(val, 10)
}

function CompareModal({ seleccionados, onClose }: CompareModalProps) {
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const precioMin = Math.min(...seleccionados.map(p => p.precio))
  const ramMax = Math.max(...seleccionados.map(p => parseGB(p.ram)))
  const storageMax = Math.max(...seleccionados.map(p => parseGB(p.almacenamiento)))

  const esMejorPrecio = (p: Producto) => p.precio === precioMin
  const esMejorRAM = (p: Producto) => parseGB(p.ram) > 0 && parseGB(p.ram) === ramMax
  const esMejorStorage = (p: Producto) =>
    parseGB(p.almacenamiento) > 0 && parseGB(p.almacenamiento) === storageMax

  const hayRAM = seleccionados.some(p => p.ram)
  const hayStorage = seleccionados.some(p => p.almacenamiento)

  // Puntaje por producto: 1 punto por cada atributo ganado
  const wins = seleccionados.map(p => {
    let w = 0
    if (esMejorPrecio(p)) w++
    if (hayRAM && esMejorRAM(p)) w++
    if (hayStorage && esMejorStorage(p)) w++
    return w
  })
  const maxWins = Math.max(...wins)

  const [imgStages, setImgStages] = useState<Record<string, number>>(
    () => Object.fromEntries(seleccionados.map(p => [p.id, 0]))
  )

  function handleImgError(id: string) {
    setImgStages(prev => ({ ...prev, [id]: Math.min((prev[id] ?? 0) + 1, 2) }))
  }

  function getImgSrc(p: Producto): string {
    const stage = imgStages[p.id] ?? 0
    return stage === 0
      ? p.imagen
      : `/images/marcas/${p.marca.toLowerCase()}.png`
  }

  return (
    <div className="compare-modal__backdrop" onClick={onClose}>
      <div
        className="compare-modal"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Comparar productos"
      >
        <div className="compare-modal__header">
          <h2 className="compare-modal__title">Comparar</h2>
          <button
            className="compare-modal__close"
            onClick={onClose}
            aria-label="Cerrar comparador"
          >
            ×
          </button>
        </div>

        <div className="compare-modal__scroll">
          <table className="compare-table">
            <thead>
              <tr>
                <th className="compare-table__label-col" />
                {seleccionados.map((p, idx) => {
                  const esGanador = wins[idx] === maxWins && maxWins > 0
                  return (
                    <th
                      key={p.id}
                      className={`compare-table__product-col${esGanador ? ' compare-table__product-col--winner' : ''}`}
                    >
                      {esGanador && (
                        <span className="compare-table__ganador-badge">★ GANADOR</span>
                      )}
                      {(imgStages[p.id] ?? 0) < 2 ? (
                        <img
                          src={getImgSrc(p)}
                          alt={p.modelo}
                          className="compare-table__img"
                          onError={() => handleImgError(p.id)}
                        />
                      ) : (
                        <div className="compare-table__img-placeholder" aria-hidden="true">
                          {p.marca[0]}
                        </div>
                      )}
                      <span className="compare-table__brand">{p.marca}</span>
                      <span className="compare-table__model">{p.modelo}</span>
                      <span className="compare-table__wins-count">
                        {wins[idx]} victorias
                      </span>
                      <a
                        className="compare-table__wsp-btn"
                        href={buildWhatsappLink(p, p.colores[0])}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Consultar por ${p.modelo} en WhatsApp`}
                      >
                        Consultar
                      </a>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="compare-table__attr">Precio</td>
                {seleccionados.map(p => (
                  <td
                    key={p.id}
                    className={`compare-table__cell compare-table__cell--price${esMejorPrecio(p) ? ' compare-table__cell--winner' : ''}`}
                  >
                    ${p.precio}
                    {esMejorPrecio(p) && <span className="compare-cell__label">↓ más barato</span>}
                  </td>
                ))}
              </tr>

              {hayRAM && (
                <tr>
                  <td className="compare-table__attr">RAM</td>
                  {seleccionados.map(p => (
                    <td
                      key={p.id}
                      className={`compare-table__cell${esMejorRAM(p) ? ' compare-table__cell--winner' : ''}`}
                    >
                      {p.ram ?? '—'}
                      {esMejorRAM(p) && <span className="compare-cell__label">↑ más RAM</span>}
                    </td>
                  ))}
                </tr>
              )}

              {hayStorage && (
                <tr>
                  <td className="compare-table__attr">Almacenamiento</td>
                  {seleccionados.map(p => (
                    <td
                      key={p.id}
                      className={`compare-table__cell${esMejorStorage(p) ? ' compare-table__cell--winner' : ''}`}
                    >
                      {p.almacenamiento ?? '—'}
                      {esMejorStorage(p) && <span className="compare-cell__label">↑ más storage</span>}
                    </td>
                  ))}
                </tr>
              )}

              <tr>
                <td className="compare-table__attr">Disponibilidad</td>
                {seleccionados.map(p => (
                  <td
                    key={p.id}
                    className={`compare-table__cell${p.stock ? ' compare-table__cell--winner' : ' compare-table__cell--bad'}`}
                  >
                    {p.stock ? 'En stock' : 'Sin stock'}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="compare-table__attr">Categoría</td>
                {seleccionados.map(p => (
                  <td key={p.id} className="compare-table__cell compare-table__cell--muted">
                    {p.categoria}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="compare-table__attr">Colores</td>
                {seleccionados.map(p => (
                  <td key={p.id} className="compare-table__cell compare-table__cell--muted">
                    {p.colores.join(', ')}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="compare-table__attr">Características</td>
                {seleccionados.map(p => (
                  <td key={p.id} className="compare-table__cell">
                    <ul className="compare-table__features">
                      {p.caracteristicas.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default CompareModal
