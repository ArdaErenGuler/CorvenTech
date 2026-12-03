/** Marka adının ilk iki kelimesinin baş harfleri (Türkçe büyük harf: i → İ). Logo yoksa monogram için. */
export default function initials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toLocaleUpperCase('tr');
}
