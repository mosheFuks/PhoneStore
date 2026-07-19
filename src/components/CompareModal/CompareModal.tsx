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

function minPrecio(p: Producto): number {
  return Math.min(...p.variantes.map(v => v.precio))
}

function maxRAM(p: Producto): number {
  return Math.max(...p.variantes.map(v => parseGB(v.ram)))
}

function maxStorage(p: Producto): number {
  return Math.max(...p.variantes.map(v => parseGB(v.almacenamiento)))
}

function displayPrecio(p: Producto): string {
  const prices = p.variantes.map(v => v.precio)
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  return min === max ? `$${min}` : `Desde $${min}`
}

function displayRAM(p: Producto): string {
  const rams = [...new Set(p.variantes.map(v => v.ram).filter((r): r is string => Boolean(r)))]
  return rams.length > 0 ? rams.join(' / ') : '—'
}

function displayStorage(p: Producto): string {
  const storages = [...new Set(p.variantes.map(v => v.almacenamiento).filter((s): s is string => Boolean(s)))]
  return storages.length > 0 ? storages.join(' / ') : '—'
}

function displayColors(p: Producto): string {
  return [...new Set(p.variantes.flatMap(v => v.colores))].join(', ')
}

function hasStock(p: Producto): boolean {
  return p.variantes.some(v => v.stock)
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

  const precioMinGlobal = Math.min(...seleccionados.map(minPrecio))
  const ramMaxGlobal = Math.max(...seleccionados.map(maxRAM))
  const storageMaxGlobal = Math.max(...seleccionados.map(maxStorage))

  const esMejorPrecio = (p: Producto) => minPrecio(p) === precioMinGlobal
  const esMejorRAM = (p: Producto) => maxRAM(p) > 0 && maxRAM(p) === ramMaxGlobal
  const esMejorStorage = (p: Producto) =>
    maxStorage(p) > 0 && maxStorage(p) === storageMaxGlobal

  const hayRAM = seleccionados.some(p => p.variantes.some(v => v.ram))
  const hayStorage = seleccionados.some(p => p.variantes.some(v => v.almacenamiento))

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
      ? (p.imagen ?? '')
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
                        href={buildWhatsappLink(p, p.variantes[0], p.variantes[0].colores[0] ?? '')}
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
                    {displayPrecio(p)}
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
                      {displayRAM(p)}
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
                      {displayStorage(p)}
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
                    className={`compare-table__cell${hasStock(p) ? ' compare-table__cell--winner' : ' compare-table__cell--bad'}`}
                  >
                    {hasStock(p) ? 'En stock' : 'Sin stock'}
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
                    {displayColors(p)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="compare-table__attr">Características</td>
                {seleccionados.map(p => (
                  <td key={p.id} className="compare-table__cell">
                    {p.caracteristicas.length > 0 ? (
                      <ul className="compare-table__features">
                        {p.caracteristicas.map((c, i) => <li key={i}>{c}</li>)}
                      </ul>
                    ) : '—'}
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
