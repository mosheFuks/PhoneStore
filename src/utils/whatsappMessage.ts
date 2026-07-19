import type { Producto, Variante } from '../data/types'

const NUMERO_WHATSAPP = '5491151815078'

export function buildWhatsappLink(
  producto: Producto,
  variante: Variante | undefined,
  colorSeleccionado: string
): string {
  const partes: string[] = [`Hola Moshi! Me interesa el modelo ${producto.modelo}`]

  if (variante?.ram) partes.push(`de ${variante.ram} RAM`)
  if (variante?.almacenamiento) partes.push(`y ${variante.almacenamiento}`)
  if (colorSeleccionado) partes.push(`en color ${colorSeleccionado}`)

  partes.push('me podes pasar mas info?')

  const mensaje = partes.join(' ')
  return `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`
}
