// King Living — Jasper Sofa Range Product Catalog

export const FABRIC_COLLECTIONS = [
  {
    id: 'origin', name: 'Origin Collection', pricePerModule: 325,
    description: 'Premium European performance fabrics',
    fabrics: [
      { id: 'origin-esperance-sand', name: 'Esperance Sand', color: '#D4C5B5' },
      { id: 'origin-ghost-gum', name: 'Ghost Gum', color: '#C8C0B8' },
      { id: 'origin-grampian-grey', name: 'Grampian Grey', color: '#8B8680' },
      { id: 'origin-grass-tree', name: 'Grass Tree', color: '#6B7355' },
      { id: 'origin-leatherwood', name: 'Leatherwood', color: '#8B7355' },
      { id: 'origin-tan', name: 'Tan', color: '#C4A265' },
      { id: 'origin-daintree-green', name: 'Daintree Green', color: '#4A6741' },
    ],
  },
  {
    id: 'zenith', name: 'Zenith Collection', pricePerModule: 131,
    description: 'Durable performance fabrics',
    fabrics: [
      { id: 'zenith-deep-russet', name: 'Deep Russet', color: '#8B3A3A' },
      { id: 'zenith-linen', name: 'Linen', color: '#E8DCC4' },
      { id: 'zenith-oceania', name: 'Oceania', color: '#4A7C8B' },
      { id: 'zenith-white-sand', name: 'White Sand', color: '#F5F0EB' },
      { id: 'zenith-dark-olive', name: 'Dark Olive', color: '#556B2F' },
    ],
  },
  {
    id: 'milton', name: 'Milton Collection', pricePerModule: 42,
    description: 'Versatile everyday fabrics',
    fabrics: [
      { id: 'milton-fawn', name: 'Fawn', color: '#C8B08C' },
      { id: 'milton-natural', name: 'Natural', color: '#E8DCC4' },
      { id: 'milton-ocean', name: 'Ocean', color: '#4A6B8A' },
      { id: 'milton-pewter', name: 'Pewter', color: '#8B8B8B' },
      { id: 'milton-rust', name: 'Rust', color: '#B7410E' },
      { id: 'milton-camel', name: 'Camel', color: '#C19A6B' },
    ],
  },
  {
    id: 'quinn', name: 'Quinn Collection', pricePerModule: 55,
    description: 'Contemporary textured weaves',
    fabrics: [
      { id: 'quinn-light-tan', name: 'Light Tan', color: '#D2B48C' },
      { id: 'quinn-natural', name: 'Natural', color: '#E0D5C5' },
      { id: 'quinn-ocean-breeze', name: 'Ocean Breeze', color: '#5B8BA0' },
      { id: 'quinn-warm-silver', name: 'Warm Silver', color: '#B0A898' },
      { id: 'quinn-basalt', name: 'Basalt', color: '#6B6B6B' },
    ],
  },
  {
    id: 'sorrento', name: 'Sorrento Collection', pricePerModule: 83,
    description: 'Mediterranean-inspired textures',
    fabrics: [
      { id: 'sorrento-linen', name: 'Linen', color: '#E8DCC4' },
      { id: 'sorrento-natural', name: 'Natural', color: '#D4C5B5' },
      { id: 'sorrento-rustic', name: 'Rustic', color: '#A0785A' },
      { id: 'sorrento-silver', name: 'Silver', color: '#A8A8A8' },
      { id: 'sorrento-charcoal', name: 'Charcoal', color: '#4A4A4A' },
    ],
  },
  {
    id: 'richmond', name: 'Richmond Collection', pricePerModule: 78,
    description: 'Classic elegance fabrics',
    fabrics: [
      { id: 'richmond-ink', name: 'Ink', color: '#1B2D4F' },
      { id: 'richmond-linen', name: 'Linen', color: '#E0D5C5' },
      { id: 'richmond-natural', name: 'Natural', color: '#D4C5B5' },
      { id: 'richmond-snow', name: 'Snow', color: '#F5F5F0' },
      { id: 'richmond-tobacco', name: 'Tobacco', color: '#7B5B3A' },
      { id: 'richmond-eucalypt', name: 'Eucalypt', color: '#6B8B6B' },
    ],
  },
]

export const TIMBER_FINISHES = [
  { id: 'timber-oak', name: 'Natural Oak', color: '#D2B48C' },
  { id: 'timber-walnut', name: 'Walnut', color: '#8B7355' },
  { id: 'timber-black', name: 'Black', color: '#1C1C1C' },
]

export const FEET_OPTIONS = [
  { id: 'feet-standard', name: 'Standard', description: 'Timber feet' },
  { id: 'feet-chrome', name: 'Chrome', description: 'Polished chrome' },
  { id: 'feet-black', name: 'Black Metal', description: 'Black metal' },
]

export const MODULES = [
  { id: 'module-left-arm', name: 'Left Arm Module', description: 'Left armrest module', basePrice: 450, width: 1040, depth: 1040, height: 850, category: 'module' },
  { id: 'module-right-arm', name: 'Right Arm Module', description: 'Right armrest module', basePrice: 450, width: 1040, depth: 1040, height: 850, category: 'module' },
  { id: 'module-armless', name: 'Armless Module', description: 'Armless seating module', basePrice: 380, width: 780, depth: 1040, height: 850, category: 'module' },
  { id: 'module-corner', name: 'Corner Module', description: 'Corner connecting module', basePrice: 420, width: 1300, depth: 1300, height: 850, category: 'module' },
  { id: 'module-chaise', name: 'Chaise Module', description: 'Chaise lounge extension', basePrice: 520, width: 1040, depth: 1820, height: 850, category: 'module' },
  { id: 'module-ottoman', name: 'Ottoman', description: 'Storage ottoman', basePrice: 280, width: 1040, depth: 1040, height: 400, category: 'accessory' },
]

export const JASPER_PACKAGES = [
  {
    id: 'package-9', name: 'Jasper Package 9', description: 'Modular Sofa with Chaise — 3380mm W',
    basePrice: 4299, width: 3380, depth: 2080, height: 850, category: 'package',
    modelFile: '/models/jasper-package-9.fbx',
    modules: ['module-left-arm', 'module-armless', 'module-armless', 'module-chaise'],
  },
  {
    id: 'package-13', name: 'Jasper Package 13', description: 'Modular Sofa with Chaise — 2860mm W',
    basePrice: 3499, width: 2860, depth: 1820, height: 850, category: 'package',
    modelFile: '/models/jasper-package-13.fbx',
    modules: ['module-left-arm', 'module-armless', 'module-chaise'],
  },
  {
    id: 'package-1a', name: 'Jasper Package 1A', description: 'Modular Sofa with Wide Left Chaise — 3640mm W',
    basePrice: 4899, width: 3640, depth: 2080, height: 850, category: 'package',
    modelFile: '/models/jasper-package-1a.fbx',
    modules: ['module-chaise', 'module-armless', 'module-armless', 'module-right-arm'],
  },
  {
    id: 'package-c2', name: 'Jasper Package C2', description: 'Modular Curve U-Shape Sofa — 3900mm W',
    basePrice: 5899, width: 3900, depth: 2080, height: 850, category: 'package',
    modelFile: '/models/jasper-package-c2.fbx',
    modules: ['module-left-arm', 'module-armless', 'module-corner', 'module-armless', 'module-right-arm'],
  },
]

export const ALL_PRODUCTS = [...JASPER_PACKAGES, ...MODULES]

export function getProductById(id) {
  return ALL_PRODUCTS.find(p => p.id === id) || null
}
