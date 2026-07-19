export function colorSlug(color: string): string {
  return color.toLowerCase().replace(/\s+/g, '-')
}

export function colorImageSrc(imagen: string | undefined, color: string): string {
  if (!color || !imagen) return imagen ?? ''
  const lastSlash = imagen.lastIndexOf('/')
  const dotIdx = imagen.lastIndexOf('.')
  const dir = imagen.slice(0, lastSlash + 1)
  const ext = imagen.slice(dotIdx)
  const nameNoExt = imagen.slice(lastSlash + 1, dotIdx)
  const lastHyphen = nameNoExt.lastIndexOf('-')
  const base = lastHyphen >= 0 ? nameNoExt.slice(0, lastHyphen) : nameNoExt
  return `${dir}${base}-${colorSlug(color)}${ext}`
}
