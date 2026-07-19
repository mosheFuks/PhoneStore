import { useState } from 'react'
import { useProducts } from './hooks/useProducts'
import { useCompare } from './hooks/useCompare'
import type { Filtros } from './data/types'
import Header from './components/Header/Header'
import Filters from './components/Filters/Filters'
import ProductGrid from './components/ProductGrid/ProductGrid'
import CompareBar from './components/CompareBar/CompareBar'
import CompareModal from './components/CompareModal/CompareModal'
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
      <Header />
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
      {modalAbierto && (
        <CompareModal
          seleccionados={compare.seleccionados}
          onClose={() => setModalAbierto(false)}
        />
      )}
    </div>
  )
}

export default App
