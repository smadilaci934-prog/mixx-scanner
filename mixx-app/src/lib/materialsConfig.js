export const MATERIAL_BLOCKS = [
  { key: 'countertop', title: 'Столешница' },
  { key: 'topKitchen', title: 'Верх кухни' },
  { key: 'bottomKitchen', title: 'Низ кухни' },
  { key: 'socle', title: 'Цоколь' },
]

function createPreviewDataUrl(label, color) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="240">
      <rect width="100%" height="100%" fill="${color}" />
      <rect x="18" y="18" width="384" height="204" rx="12" ry="12" fill="rgba(255,255,255,0.15)" />
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Arial" font-size="28" font-weight="700">${label}</text>
    </svg>
  `

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export const TEST_PRICE_MATERIALS = [
  {
    id: 'oak-light',
    name: 'Дуб светлый',
    previewUrl: createPreviewDataUrl('Дуб светлый', '#b08968'),
  },
  {
    id: 'graphite-matte',
    name: 'Графит матовый',
    previewUrl: createPreviewDataUrl('Графит матовый', '#374151'),
  },
  {
    id: 'white-gloss',
    name: 'Белый глянец',
    previewUrl: createPreviewDataUrl('Белый глянец', '#94a3b8'),
  },
]
