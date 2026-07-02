import type { Producto } from '../data/types'

const NUMERO_WHATSAPP = '5491100000000'

export function buildWhatsappLink(producto: Producto, colorSeleccionado: string): string {
  const partes: string[] = [`Hola Moshi! Me interesa el modelo ${producto.modelo}`]

  if (producto.ram) partes.push(`de ${producto.ram} Ram`)
  if (producto.almacenamiento) partes.push(`y ${producto.almacenamiento}`)

  partes.push(`en color ${colorSeleccionado}, me podes pasar mas info?`)

  const mensaje = partes.join(' ')
  return `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`
}
