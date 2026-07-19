import { useState } from 'react'
import type { Producto } from '../data/types'

const MAX = 3

export function useCompare() {
  const [seleccionados, setSeleccionados] = useState<Producto[]>([])

  function toggleComparar(producto: Producto) {
    const yaEsta = seleccionados.some(p => p.id === producto.id)

    if (yaEsta) {
      setSeleccionados(prev => prev.filter(p => p.id !== producto.id))
    } else if (seleccionados.length < MAX) {
      setSeleccionados(prev => [...prev, producto])
    }
    // si ya hay 3 y el producto no está seleccionado, no hace nada —
    // el botón deshabilitado en la tarjeta es el aviso visible
  }

  function estaSeleccionado(id: string) {
    return seleccionados.some(p => p.id === id)
  }

  function estaLleno() {
    return seleccionados.length >= MAX
  }

  function limpiarSeleccion() {
    setSeleccionados([])
  }

  return { seleccionados, toggleComparar, estaSeleccionado, estaLleno, limpiarSeleccion }
}
