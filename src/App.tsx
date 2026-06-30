import { useState } from 'react'
import { useProducts } from './hooks/useProducts'
import { useCompare } from './hooks/useCompare'
import type { Filtros } from './data/types'
import Filters from './components/Filters/Filters'
import ProductGrid from './components/ProductGrid/ProductGrid'
import CompareBar from './components/CompareBar/CompareBar'
import './App.css'

const filtrosIniciales: Filtros = {
  categoria: '',
  marca: '',
  precioMin: 0,
  precioMax: 0,
  busqueda: '',
}

function App() {
  const [filtros, setFiltros] = useState<Filtros>(filtrosIniciales)
  const [modalAbierto, setModalAbierto] = useState(false)
  const { productos, categorias, marcas, precioMaxGlobal } = useProducts(filtros)
  const compare = useCompare()

  return (
    <div className="app">
      <Filters
        filtros={filtros}
        onChange={setFiltros}
        categorias={categorias}
        marcas={marcas}
        precioMaxGlobal={precioMaxGlobal}
      />
      <ProductGrid
        productos={productos}
        estaSeleccionado={compare.estaSeleccionado}
        onToggleComparar={compare.toggleComparar}
        estaLleno={compare.estaLleno()}
      />
      <CompareBar
        seleccionados={compare.seleccionados}
        onRemove={compare.toggleComparar}
        onComparar={() => setModalAbierto(true)}
      />
      {/* CompareModal se agrega en paso 4.3 */}
      {modalAbierto && <div onClick={() => setModalAbierto(false)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', color:'white' }}>Modal próximamente (4.3)</div>}
    </div>
  )
}

export default App
