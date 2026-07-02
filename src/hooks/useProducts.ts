import productsData from '../data/products.json'
import type { Producto, Filtros, Categoria } from '../data/types'

const todos = productsData as Producto[]

export function useProducts(filtros: Filtros) {
  const productos = todos.filter(p => {
    if (filtros.categoria && p.categoria !== filtros.categoria) return false
    if (filtros.marca && p.marca !== filtros.marca) return false

    if (filtros.precioMin > 0 || filtros.precioMax > 0) {
      const matchesPrice = p.variantes.some(v => {
        if (filtros.precioMin > 0 && v.precio < filtros.precioMin) return false
        if (filtros.precioMax > 0 && v.precio > filtros.precioMax) return false
        return true
      })
      if (!matchesPrice) return false
    }

    if (filtros.busqueda) {
      const q = filtros.busqueda.toLowerCase()
      const coincide =
        p.marca.toLowerCase().includes(q) ||
        p.modelo.toLowerCase().includes(q) ||
        p.caracteristicas.some(c => c.toLowerCase().includes(q))
      if (!coincide) return false
    }

    return true
  })

  const categorias = [...new Set(todos.map(p => p.categoria))] as Categoria[]
  const marcas = [...new Set(todos.map(p => p.marca))].sort()
  const precioMaxGlobal = Math.max(...todos.flatMap(p => p.variantes.map(v => v.precio)))

  return { productos, categorias, marcas, precioMaxGlobal }
}
