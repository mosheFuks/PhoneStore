import { Fragment, useEffect, useState } from 'react'
import type { Producto, Specs, Variante } from '../../data/types'
import { colorImageSrc } from '../../utils/imageUtils'
import { buildWhatsappLink } from '../../utils/whatsappMessage'
import './ProductModal.css'

interface ProductModalProps {
  producto: Producto
  onClose: () => void
}

const STRING_SPECS: [keyof Specs, string][] = [
  ['pantalla',        'Pantalla'],
  ['resolucion',      'Resolución'],
  ['procesador',      'Procesador'],
  ['ram',             'RAM'],
  ['almacenamiento',  'Almacenamiento'],
  ['camaraTrasera',   'Cámara trasera'],
  ['camaraFrontal',   'Cámara frontal'],
  ['bateria',         'Batería'],
  ['cargaRapida',     'Carga rápida'],
  ['cargaInalambrica','Carga inalámbrica'],
  ['so',              'Sistema op.'],
  ['usb',             'USB'],
  ['proteccion',      'Protección'],
]

function hasAnySpec(specs: Specs): boolean {
  if (STRING_SPECS.some(([k]) => Boolean((specs as Record<string, unknown>)[k]))) return true
  if (specs.nfc != null) return true
  if (specs.conectividad && specs.conectividad.length > 0) return true
  return false
}

function ProductModal({ producto, onClose }: ProductModalProps) {
  const { variantes } = producto

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  // ---- Variant state (same logic as ProductCard) ----
  const uniqueRAMs = [...new Set(variantes.map(v => v.ram ?? ''))].filter(Boolean)
  const showRAMButtons = uniqueRAMs.length > 1

  const [selectedRam, setSelectedRam] = useState(variantes[0].ram ?? '')
  const [selectedAlmacenamiento, setSelectedAlmacenamiento] = useState(variantes[0].almacenamiento ?? '')
  const [selectedColor, setSelectedColor] = useState(variantes[0].colores[0] ?? '')
  const [imgStage, setImgStage] = useState(producto.imagen ? 0 : 1)

  const filteredByRAM = variantes.filter(v =>
    !showRAMButtons || (v.ram ?? '') === selectedRam
  )
  const uniqueStorages = [...new Set(filteredByRAM.map(v => v.almacenamiento ?? ''))].filter(Boolean)
  const showStorageButtons = uniqueStorages.length > 1

  const filteredByBoth = filteredByRAM.filter(v =>
    !showStorageButtons || (v.almacenamiento ?? '') === selectedAlmacenamiento
  )
  const availableColors = [...new Set(filteredByBoth.flatMap(v => v.colores))]
  const showColorButtons = availableColors.length > 1

  const activeVariante: Variante = variantes.find(v =>
    (!showRAMButtons || (v.ram ?? '') === selectedRam) &&
    (!showStorageButtons || (v.almacenamiento ?? '') === selectedAlmacenamiento) &&
    v.colores.includes(selectedColor)
  ) ?? variantes[0]

  function handleRAMSelect(ram: string) {
    setSelectedRam(ram)
    const next = variantes.filter(v => (v.ram ?? '') === ram)
    const nextStorage = next[0]?.almacenamiento ?? ''
    setSelectedAlmacenamiento(nextStorage)
    const nextColors = next.filter(v => (v.almacenamiento ?? '') === nextStorage).flatMap(v => v.colores)
    setSelectedColor(nextColors[0] ?? next[0]?.colores[0] ?? '')
    setImgStage(producto.imagen ? 0 : 1)
  }

  function handleStorageSelect(storage: string) {
    setSelectedAlmacenamiento(storage)
    const nextColors = variantes
      .filter(v => (!showRAMButtons || (v.ram ?? '') === selectedRam) && (v.almacenamiento ?? '') === storage)
      .flatMap(v => v.colores)
    setSelectedColor(nextColors[0] ?? '')
    setImgStage(producto.imagen ? 0 : 1)
  }

  function handleColorSelect(color: string) {
    setSelectedColor(color)
    setImgStage(producto.imagen ? 0 : 1)
  }

  const imgSrc =
    imgStage === 0
      ? colorImageSrc(producto.imagen, selectedColor)
      : `/images/marcas/${producto.marca.toLowerCase()}.png`

  const { specs } = producto
  const showSpecs = specs != null && hasAnySpec(specs)

  return (
    <div className="product-modal__backdrop" onClick={onClose}>
      <div
        className="product-modal"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Detalles de ${producto.modelo}`}
      >
        {/* Header */}
        <div className="product-modal__header">
          <div className="product-modal__header-text">
            <span className="product-modal__brand">{producto.marca}</span>
            <h2 className="product-modal__title">{producto.modelo}</h2>
          </div>
          <button className="product-modal__close" onClick={onClose} aria-label="Cerrar">×</button>
        </div>

        {/* Body */}
        <div className="product-modal__scroll">
          <div className="product-modal__body">

            {/* Imagen */}
            <div className="product-modal__image-col">
              {imgStage < 2 ? (
                <img
                  src={imgSrc}
                  alt={`${producto.marca} ${producto.modelo}`}
                  className="product-modal__image"
                  onError={() => setImgStage(s => Math.min(s + 1, 2))}
                />
              ) : (
                <div className="product-modal__img-placeholder" aria-hidden="true">
                  {producto.marca[0]}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="product-modal__info-col">

              {/* Chips activos */}
              <div className="product-modal__chips">
                {activeVariante.ram && <span className="chip">{activeVariante.ram} RAM</span>}
                {activeVariante.almacenamiento && <span className="chip">{activeVariante.almacenamiento}</span>}
                {selectedColor && <span className="chip">{selectedColor}</span>}
                {!activeVariante.stock && <span className="product-modal__no-stock">Sin stock</span>}
              </div>

              {/* Precio */}
              <p className="product-modal__price">${activeVariante.precio}</p>

              {/* Selectores */}
              <div className="product-modal__variants">
                {showRAMButtons && (
                  <div className="product-modal__variant-row">
                    <span className="product-modal__variant-label">RAM</span>
                    <div className="product-modal__variant-btns">
                      {uniqueRAMs.map(ram => (
                        <button
                          key={ram}
                          className={`variant-btn${selectedRam === ram ? ' variant-btn--active' : ''}`}
                          onClick={() => handleRAMSelect(ram)}
                          aria-pressed={selectedRam === ram}
                        >
                          {ram}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {showStorageButtons && (
                  <div className="product-modal__variant-row">
                    <span className="product-modal__variant-label">Storage</span>
                    <div className="product-modal__variant-btns">
                      {uniqueStorages.map(s => (
                        <button
                          key={s}
                          className={`variant-btn${selectedAlmacenamiento === s ? ' variant-btn--active' : ''}`}
                          onClick={() => handleStorageSelect(s)}
                          aria-pressed={selectedAlmacenamiento === s}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {showColorButtons && (
                  <div className="product-modal__variant-row">
                    <span className="product-modal__variant-label">Color</span>
                    <div className="product-modal__variant-btns">
                      {availableColors.map(color => (
                        <button
                          key={color}
                          className={`color-btn${selectedColor === color ? ' color-btn--active' : ''}`}
                          onClick={() => handleColorSelect(color)}
                          aria-pressed={selectedColor === color}
                          aria-label={`Color: ${color}`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* WhatsApp */}
              <a
                className="product-modal__wsp-btn"
                href={buildWhatsappLink(producto, activeVariante, selectedColor)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Consultar por WhatsApp
              </a>

              {/* Specs técnicas */}
              {showSpecs && specs && (
                <div className="product-modal__specs-section">
                  <p className="product-modal__specs-title">Especificaciones</p>
                  <div className="product-modal__specs-grid">

                    {STRING_SPECS.map(([key, label]) => {
                      const val = (specs as Record<string, unknown>)[key as string]
                      if (!val || typeof val !== 'string') return null
                      return (
                        <Fragment key={key}>
                          <span className="product-modal__spec-label">{label}</span>
                          <span className="product-modal__spec-value">{val}</span>
                        </Fragment>
                      )
                    })}

                    {specs.nfc != null && (
                      <Fragment key="nfc">
                        <span className="product-modal__spec-label">NFC</span>
                        <span className="product-modal__spec-value">
                          {specs.nfc
                            ? <span className="product-modal__spec-nfc">✓ Incluye</span>
                            : <span style={{ color: 'var(--color-text-secondary)' }}>No incluye</span>
                          }
                        </span>
                      </Fragment>
                    )}

                    {specs.conectividad && specs.conectividad.length > 0 && (
                      <Fragment key="conectividad">
                        <span className="product-modal__spec-label">Conectividad</span>
                        <span className="product-modal__spec-value">{specs.conectividad.join(', ')}</span>
                      </Fragment>
                    )}

                  </div>
                </div>
              )}

              {/* Características */}
              {producto.caracteristicas.length > 0 && (
                <div className="product-modal__features-section">
                  <p className="product-modal__features-title">Características</p>
                  <ul className="product-modal__features-list">
                    {producto.caracteristicas.map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                </div>
              )}

              {/* Garantía */}
              {producto.garantia && (
                <p className="product-modal__garantia">
                  Garantía: <strong>{producto.garantia}</strong>
                </p>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductModal
