// Espaces insécables avant la ponctuation double française et dans les guillemets.
// Évite qu’un deux-points ou un point d’interrogation se retrouve seul en début de ligne.
export function typo(value = "") {
  return String(value)
    .replace(/ ([;!?»])/g, "\u00A0$1")
    .replace(/ :/g, "\u00A0:")
    .replace(/« /g, "«\u00A0")
}
