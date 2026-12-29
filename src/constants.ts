import catalog from '../shared/catalog.json';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  pricesBySize?: Record<string, number>;
  image: string;
  category: string;
  tag?: string;
  imageFit?: 'cover' | 'contain';
}

// Prices live in shared/catalog.json so the server can recompute totals
// from the same source of truth. Here we only keep presentation data.
type ProductBase = Omit<Product, 'price' | 'pricesBySize'>;
type CatalogEntry = { price: number; pricesBySize?: Record<string, number> };

const CATALOG_PRICES: Record<string, CatalogEntry> = catalog.products;

const withPrices = (items: ProductBase[]): Product[] =>
  items.map((item) => {
    const entry = CATALOG_PRICES[item.id];
    if (!entry) {
      throw new Error(`Missing price for product "${item.id}" in shared/catalog.json`);
    }
    return { ...item, price: entry.price, pricesBySize: entry.pricesBySize };
  });

export function getProductDisplayPrice(product: Product, selectedSize: string): string {
  if (!product.pricesBySize) {
    return `C$${product.price}`;
  }
  if (!selectedSize) {
    return '';
  }
  const sizePrice = new Map(Object.entries(product.pricesBySize)).get(selectedSize);
  return sizePrice !== undefined ? `C$${sizePrice}` : '';
}

export interface CartItemType {
  product: Product;
  size: string;
  price: number;
}

export const PRODUCTS: Product[] = withPrices([
  {
    id: 'th1',
    name: 'Arnés Táctico Negro',
    description: 'Unidad de Seguridad • K-9 de Servicio',
    image: new URL('./assets/products/harnesses/harness-black.webp', import.meta.url).href,
    category: 'Harnesses',
    tag: 'Más Vendido'
  },
  {
    id: 'col2',
    name: 'Collar Azteca Naranja',
    description: 'Patrón Azteca • Naranja y Verde Agua',
    image: new URL('./assets/products/collars/collar-aztec-orange.webp', import.meta.url).href,
    category: 'Collars',
    tag: 'Más Popular'
  },
  {
    id: 'bed6',
    name: 'Nube Real Púrpura',
    description: 'Tacto de Terciopelo Suave • Acolchado Extra',
    image: new URL('./assets/products/beds/bed-purple.webp', import.meta.url).href,
    category: 'Beds',
    tag: 'Nueva Edición'
  }
]);

export const CATEGORIES = [
  { name: 'Arneses', icon: 'HarnessIcon' },
  { name: 'Collares', icon: 'CollarIcon' },
  { name: 'Camas', icon: 'Bed' },
  { name: 'Platos', icon: 'BowlIcon' },
  { name: 'Juguetes', icon: 'TeddyBear' },
  { name: 'Otros', icon: 'MoreHorizontal' }
];

export const TACTICAL_HARNESSES: Product[] = withPrices([
  {
    id: 'th1',
    name: 'Arnés Táctico Negro',
    description: 'Unidad de Seguridad • K-9 de Servicio',
    image: new URL('./assets/products/harnesses/harness-black.webp', import.meta.url).href,
    category: 'Harnesses',
    tag: 'Más Vendido'
  },
  {
    id: 'th2',
    name: 'Arnés Táctico Khaki',
    description: 'K-9 de Servicio • Equipo Táctico',
    image: new URL('./assets/products/harnesses/harness-khaki.webp', import.meta.url).href,
    category: 'Harnesses'
  },
  {
    id: 'th3',
    name: 'Arnés Táctico Púrpura',
    description: 'K-9 de Servicio • En Entrenamiento',
    image: new URL('./assets/products/harnesses/harness-purple.webp', import.meta.url).href,
    category: 'Harnesses',
    tag: 'Más Popular'
  },
  {
    id: 'th4',
    name: 'Arnés Táctico Azul',
    description: 'Perro de Servicio • Unidad K9',
    image: new URL('./assets/products/harnesses/harness-blue-black.webp', import.meta.url).href,
    category: 'Harnesses'
  },
  {
    id: 'th5',
    name: 'Arnés Táctico Gris',
    description: 'K-9 Policial • Cintas Reflectantes',
    image: new URL('./assets/products/harnesses/harness-grey.webp', import.meta.url).href,
    category: 'Harnesses',
    tag: 'Premium'
  },
  {
    id: 'th6',
    name: 'Arnés Táctico Rosado',
    description: 'Perro de Servicio • Brillante y Audaz',
    image: new URL('./assets/products/harnesses/harness-pink.webp', import.meta.url).href,
    category: 'Harnesses'
  }
]);

export const COLLARS: Product[] = withPrices([
  {
    id: 'col1',
    name: 'Collar Geométrico Verde Agua',
    description: 'Estampado Geométrico • Verde Agua y Naranja',
    image: new URL('./assets/products/collars/collar-geometric.webp', import.meta.url).href,
    category: 'Collars',
    tag: 'Más Vendido'
  },
  {
    id: 'col2',
    name: 'Collar Azteca Naranja',
    description: 'Patrón Azteca • Naranja y Verde Agua',
    image: new URL('./assets/products/collars/collar-aztec-orange.webp', import.meta.url).href,
    category: 'Collars',
    tag: 'Más Popular'
  },
  {
    id: 'col3',
    name: 'Collar Chevron Púrpura',
    description: 'Patrón Chevron • Estilo Moderno',
    image: new URL('./assets/products/collars/collar-purple-chevron.webp', import.meta.url).href,
    category: 'Collars'
  },
  {
    id: 'col4',
    name: 'Collar Tribal Azul',
    description: 'Patrón Tribal • Diseño Étnico',
    image: new URL('./assets/products/collars/collar-blue-aztec.webp', import.meta.url).href,
    category: 'Collars'
  },
  {
    id: 'col5',
    name: 'Collar Boho Verde y Amarillo',
    description: 'Estilo Boho • Colores Vibrantes',
    image: new URL('./assets/products/collars/collar-green-yellow.webp', import.meta.url).href,
    category: 'Collars',
    tag: 'Más Popular'
  },
  {
    id: 'col6',
    name: 'Collar Azteca Púrpura',
    description: 'Patrón Azteca • Púrpura Vibrante',
    image: new URL('./assets/products/collars/collar-purple-aztec.webp', import.meta.url).href,
    category: 'Collars',
    tag: 'Nueva Edición'
  }
]);

export const TOYS: Product[] = withPrices([
  {
    id: 'toy1',
    name: 'Girasol Rompecabezas',
    description: 'Juguete Interactivo • Enriquecimiento Nivel 1',
    image: new URL('./assets/products/toys/toy-puzzle-green.webp', import.meta.url).href,
    category: 'Toys',
    tag: 'Más Vendido'
  },
  {
    id: 'toy2',
    name: 'Rompecabezas Galaxia Azul',
    description: 'Comedero Lento • Diseño Anti-Ansiedad',
    image: new URL('./assets/products/toys/toy-puzzle-blue.webp', import.meta.url).href,
    category: 'Toys',
    tag: 'Más Popular'
  },
  {
    id: 'toy3',
    name: 'Laberinto Flor Roja',
    description: 'Desafío Nivel 2 • Juguete de Enriquecimiento',
    image: new URL('./assets/products/toys/toy-puzzle-red.webp', import.meta.url).href,
    category: 'Toys'
  }
]);

export const BEDS: Product[] = withPrices([
  {
    id: 'bed1',
    name: 'Cama Paraíso Lima',
    description: 'Cojín Lavable • Felpa Ultrasuave',
    image: new URL('./assets/products/beds/bed-lime.webp', import.meta.url).href,
    category: 'Beds',
    tag: 'Tendencia'
  },
  {
    id: 'bed2',
    name: 'Cama Confort Carmesí',
    description: 'Espuma Ortopédica • Funda Duradera',
    image: new URL('./assets/products/beds/bed-red.webp', import.meta.url).href,
    category: 'Beds',
    tag: 'Más Vendido'
  },
  {
    id: 'bed3',
    name: 'Cama Sueño Chicle',
    description: 'Tela Transpirable • Funda Desmontable',
    image: new URL('./assets/products/beds/bed-pink.webp', import.meta.url).href,
    category: 'Beds'
  },
  {
    id: 'bed4',
    name: 'Santuario Mar Profundo',
    description: 'Polar Premium • Base Antideslizante',
    image: new URL('./assets/products/beds/bed-blue.webp', import.meta.url).href,
    category: 'Beds',
    tag: 'Premium'
  },
  {
    id: 'bed5',
    name: 'Cama Azul Cielo Matutino',
    description: 'Fibra de Gel Refrescante • Confort de Verano',
    image: new URL('./assets/products/beds/bed-lightblue.webp', import.meta.url).href,
    category: 'Beds'
  },
  {
    id: 'bed6',
    name: 'Nube Real Púrpura',
    description: 'Tacto de Terciopelo Suave • Acolchado Extra',
    image: new URL('./assets/products/beds/bed-purple.webp', import.meta.url).href,
    category: 'Beds',
    tag: 'Nueva Edición'
  }
]);

export const BOWLS: Product[] = withPrices([
  {
    id: 'bowl1',
    name: 'Cerámica - Salvia',
    description: 'Acabado mate esmaltado a mano • Cerámica hipoalergénica',
    image: new URL('./assets/products/bowls/bowl-green.webp', import.meta.url).href,
    category: 'Bowls',
    tag: 'Tendencia'
  },
  {
    id: 'bowl2',
    name: 'Cerámica - Crema',
    description: 'Gres minimalista • Apto para lavavajillas',
    image: new URL('./assets/products/bowls/bowl-beige.webp', import.meta.url).href,
    category: 'Bowls'
  },
  {
    id: 'bowl3',
    name: 'Cerámica - Rosa',
    description: 'Arcilla pesada premium • Diseño antiderrames',
    image: new URL('./assets/products/bowls/bowl-pink.webp', import.meta.url).href,
    category: 'Bowls',
    tag: 'Más Vendido'
  },
  {
    id: 'bowl4',
    name: 'Cerámica - Cielo',
    description: 'Esmalte azul etéreo • Resistente a los arañazos',
    image: new URL('./assets/products/bowls/bowl-blue.webp', import.meta.url).href,
    category: 'Bowls'
  },
  {
    id: 'bowl5',
    name: 'Acero Inoxidable - Celeste',
    description: 'Acero aislado de doble pared • Acabado espejo',
    image: new URL('./assets/products/bowls/bowl-metal-blue.webp', import.meta.url).href,
    category: 'Bowls',
    tag: 'Duradero'
  },
  {
    id: 'bowl6',
    name: 'Acero Inoxidable - Rojo',
    description: 'Base de goma antideslizante • Laca de alto brillo',
    image: new URL('./assets/products/bowls/bowl-metal-red.webp', import.meta.url).href,
    category: 'Bowls'
  },
  {
    id: 'bowl7',
    name: 'Acero Inoxidable - Naranja',
    description: 'Pintura en polvo sin BPA • Listo para la aventura',
    image: new URL('./assets/products/bowls/bowl-metal-orange.webp', import.meta.url).href,
    category: 'Bowls'
  },
  {
    id: 'bowl8',
    name: 'Acero Inoxidable - Rosado',
    description: 'Ligero y resistente • Fácil de limpiar',
    image: new URL('./assets/products/bowls/bowl-metal-pink.webp', import.meta.url).href,
    category: 'Bowls',
    tag: 'Más Popular'
  }
]);

export const OTHERS: Product[] = withPrices([
  {
    id: 'other1',
    name: 'Kit Feliz Cumpleaños Rosa',
    description: '¡Incluye bandana, gorrito y cartel!',
    image: new URL('./assets/products/others/hb_kit_pink.webp', import.meta.url).href,
    category: 'Others',
    tag: 'Tendencia'
  },
  {
    id: 'other2',
    name: 'Kit Feliz Cumpleaños Azul',
    description: '¡Incluye bandana, gorrito y cartel!',
    image: new URL('./assets/products/others/hb_kit_blue.webp', import.meta.url).href,
    category: 'Others'
  },
  {
    id: 'other3',
    name: 'Lima Corta-úñas Recargable',
    description: 'Inalámbrica y recargable • Cuidado seguro y silencioso',
    image: new URL('./assets/products/others/clipper.webp', import.meta.url).href,
    category: 'Others',
    tag: 'Nuevo',
    imageFit: 'contain'
  }
]);
