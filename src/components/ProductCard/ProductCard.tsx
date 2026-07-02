import { useState } from 'react'
import type { Producto } from '../../data/types'
import { buildWhatsappLink } from '../../utils/whatsappMessage'
import './ProductCard.css'

function colorSlug(color: string): string {
  return color.toLowerCase().replace(/\s+/g, '-')
}

function colorImageSrc(imagen: string | undefined, id: string, color: string): string {
  if (!color || !imagen) return imagen ?? ''
  const lastSlash = imagen.lastIndexOf('/')
  const dotIdx = imagen.lastIndexOf('.')
  const dir = imagen.slice(0, lastSlash + 1)
  const ext = imagen.slice(dotIdx)
  return `${dir}${id}-${colorSlug(color)}${ext}`
}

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
  const [selectedColor, setSelectedColor] = useState(producto.colores[0] ?? '')
  const [imgStage, setImgStage] = useState(producto.imagen ? 0 : 2)


  // stage 0: imagen por color  /images/productos/{id}-{color}.{ext}
  // stage 1: imagen base       producto.imagen
  // stage 2: logo de marca     /images/marcas/{marca}.png
  // stage 3: placeholder CSS
  const imgSrc =
    imgStage === 0
      ? colorImageSrc(producto.imagen, producto.id, selectedColor)
      : imgStage === 1
        ? producto.imagen
        : `/images/marcas/${producto.marca.toLowerCase()}.png`

  return (
    <article className={`product-card${seleccionado ? ' product-card--selected' : ''}`}>
      <div className="product-card__image-wrapper">
        {imgStage < 3 ? (
          <img
            src={imgSrc}
            alt={`${producto.marca} ${producto.modelo}`}
            onError={() => setImgStage(s => Math.min(s + 1, 3))}
            className="product-card__image"
          />
        ) : (
          <div className="product-card__img-placeholder" aria-hidden="true">
            {producto.marca[0]}
          </div>
        )}
        {!producto.stock && (
          <span className="product-card__out-of-stock">Sin stock</span>
        )}
      </div>

      <div className="product-card__body">
        <p className="product-card__brand">{producto.marca}</p>
        <h2 className="product-card__model">{producto.modelo}</h2>

        <div className="product-card__chips">
          {producto.ram && <span className="chip">{producto.ram} RAM</span>}
          {producto.almacenamiento && (
            <span className="chip">{producto.almacenamiento}</span>
          )}
          {selectedColor && <span className="chip">{selectedColor}</span>}
        </div>

        <p className="product-card__price">${producto.precio}</p>

        {producto.colores.length > 1 && (
          <div className="product-card__colors">
            {producto.colores.map(color => (
              <button
                key={color}
                className={`color-btn${selectedColor === color ? ' color-btn--active' : ''}`}
                onClick={() => { setSelectedColor(color); setImgStage(0) }}
                aria-label={`Color: ${color}`}
                aria-pressed={selectedColor === color}
              >
                {color}
              </button>
            ))}
          </div>
        )}

        <div className="product-card__specs">
          {producto.caracteristicas.map(c => (
            <span key={c} className="spec-item">{c}</span>
          ))}
        </div>

        <a
          className="whatsapp-btn"
          href={buildWhatsappLink(producto, selectedColor)}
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
  )
}

export default ProductCard
