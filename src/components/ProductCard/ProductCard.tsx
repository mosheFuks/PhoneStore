import { useState } from 'react'
import { createPortal } from 'react-dom'
import type { Producto, Variante } from '../../data/types'
import { colorImageSrc } from '../../utils/imageUtils'
import { buildWhatsappLink } from '../../utils/whatsappMessage'
import ProductModal from '../ProductModal/ProductModal'
import './ProductCard.css'

interface ProductCardProps {
  producto: Producto
  seleccionado?: boolean
  compararDeshabilitado?: boolean
  onToggleComparar?: (producto: Producto) => void
}

function ProductCard({
  producto,
  seleccionado = false,
  compararDeshabilitado = false,
  onToggleComparar,
}: ProductCardProps) {
  const { variantes } = producto

  const uniqueRAMs = [...new Set(variantes.map(v => v.ram ?? ''))].filter(Boolean)
  const showRAMButtons = uniqueRAMs.length > 1

  const [selectedRam, setSelectedRam] = useState(variantes[0].ram ?? '')
  const [selectedAlmacenamiento, setSelectedAlmacenamiento] = useState(variantes[0].almacenamiento ?? '')
  const [selectedColor, setSelectedColor] = useState(variantes[0].colores[0] ?? '')
  const [imgStage, setImgStage] = useState(producto.imagen ? 0 : 1)
  const [modalAbierto, setModalAbierto] = useState(false)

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

  // stage 0: imagen por color · stage 1: logo de marca · stage 2: placeholder CSS
  const imgSrc =
    imgStage === 0
      ? colorImageSrc(producto.imagen, selectedColor)
      : `/images/marcas/${producto.marca.toLowerCase()}.png`

  return (
    <>
      <article className={`product-card${seleccionado ? ' product-card--selected' : ''}`}>
        <div className="product-card__image-wrapper">
          {imgStage < 2 ? (
            <img
              src={imgSrc}
              alt={`${producto.marca} ${producto.modelo}`}
              onError={() => setImgStage(s => Math.min(s + 1, 2))}
              className="product-card__image"
            />
          ) : (
            <div className="product-card__img-placeholder" aria-hidden="true">
              {producto.marca[0]}
            </div>
          )}
          {!activeVariante.stock && (
            <span className="product-card__out-of-stock">Sin stock</span>
          )}
          <button
            className="product-card__detail-btn"
            onClick={() => setModalAbierto(true)}
            aria-label={`Ver detalles de ${producto.modelo}`}
          >
            +
          </button>
        </div>

        <div className="product-card__body">
          <p className="product-card__brand">{producto.marca}</p>
          <h2 className="product-card__model">{producto.modelo}</h2>

          <div className="product-card__chips">
            {activeVariante.ram && <span className="chip">{activeVariante.ram} RAM</span>}
            {activeVariante.almacenamiento && <span className="chip">{activeVariante.almacenamiento}</span>}
            {selectedColor && <span className="chip">{selectedColor}</span>}
          </div>

          <p className="product-card__price">${activeVariante.precio}</p>

          {showRAMButtons && (
            <div className="product-card__variants">
              <span className="product-card__variants-label">RAM</span>
              <div className="product-card__variant-btns">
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
            <div className="product-card__variants">
              <span className="product-card__variants-label">Storage</span>
              <div className="product-card__variant-btns">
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
            <div className="product-card__colors">
              {availableColors.map(color => (
                <button
                  key={color}
                  className={`color-btn${selectedColor === color ? ' color-btn--active' : ''}`}
                  onClick={() => handleColorSelect(color)}
                  aria-label={`Color: ${color}`}
                  aria-pressed={selectedColor === color}
                >
                  {color}
                </button>
              ))}
            </div>
          )}

          {producto.caracteristicas.length > 0 && (
            <div className="product-card__specs">
              {producto.caracteristicas.map(c => (
                <span key={c} className="spec-item">{c}</span>
              ))}
            </div>
          )}

          <a
            className="whatsapp-btn"
            href={buildWhatsappLink(producto, activeVariante, selectedColor)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Consultar por ${producto.modelo} en WhatsApp`}
          >
            Consultar por WhatsApp
          </a>

          {onToggleComparar && (
            <button
              className={`compare-btn${seleccionado ? ' compare-btn--active' : ''}${compararDeshabilitado ? ' compare-btn--disabled' : ''}`}
              onClick={() => onToggleComparar(producto)}
              disabled={compararDeshabilitado}
              aria-pressed={seleccionado}
              aria-label={seleccionado ? 'Quitar de comparar' : 'Agregar a comparar'}
            >
              {seleccionado ? '✓ Comparando' : compararDeshabilitado ? 'Máx. 3' : '+ Comparar'}
            </button>
          )}
        </div>
      </article>

      {modalAbierto && createPortal(
        <ProductModal producto={producto} onClose={() => setModalAbierto(false)} />,
        document.body
      )}
    </>
  )
}

export default ProductCard
