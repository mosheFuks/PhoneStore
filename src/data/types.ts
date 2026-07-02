export type Categoria = 'celular' | 'auriculares' | 'tablet' | 'accesorio' | 'smartwatch' | 'laptop' | 'monitor' | 'teclado' | 'mouse' | 'parlante' | 'cargador' | 'camara'

export interface Variante {
  ram?: string
  almacenamiento?: string
  colores: string[]
  precio: number
  stock: boolean
}

export interface Producto {
  id: string
  categoria: Categoria
  marca: string
  modelo: string
  garantia?: string
  caracteristicas: string[]
  imagen?: string
  variantes: Variante[]
}

export interface Filtros {
  categoria: Categoria | ''
  marca: string
  precioMin: number
  precioMax: number
  busqueda: string
}
