import type { Producto } from '../../data/types'
import ProductCard from '../ProductCard/ProductCard'
import './ProductGrid.css'

interface ProductGridProps {
  productos: Producto[]
  estaSeleccionado: (id: string) => boolean
  onToggleComparar: (producto: Producto) => void
  estaLleno: boolean
}

function ProductGrid({ productos, estaSeleccionado, onToggleComparar, estaLleno }: ProductGridProps) {
  if (productos.length === 0) {
    return (
      <p className="product-grid__empty">No se encontraron productos.</p>
    )
  }

  return (
    <div className="product-grid">
      {productos.map(producto => {
        const seleccionado = estaSeleccionado(producto.id)
        return (
          <ProductCard
            key={producto.id}
            producto={producto}
            seleccionado={seleccionado}
            compararDeshabilitado={estaLleno && !seleccionado}
            onToggleComparar={onToggleComparar}
          />
        )
      })}
    </div>
  )
}

export default ProductGrid
