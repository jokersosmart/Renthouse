export type Property = {
  id: string
  title: string
  location: string
  price: number
  bedrooms: number
  bathrooms: number
  area: number
  type: 'Apartment' | 'Studio' | 'Loft' | 'Penthouse'
  image: string
  tag?: string
  coords: { x: number; y: number }
}

export const properties: Property[] = [
  {
    id: 'p1',
    title: 'Harborview Residences',
    location: 'Marina District, San Diego',
    price: 2850,
    bedrooms: 2,
    bathrooms: 2,
    area: 1120,
    type: 'Apartment',
    image: 'https://cdn.magicpatterns.com/patterns/generated-images/e58f4ea7-aa45-4bfd-8503-7f5f2d07ff69.jpg',
    tag: 'Featured',
    coords: { x: 22, y: 34 },
  },
  {
    id: 'p2',
    title: 'The Linden Studio',
    location: 'Little Italy, San Diego',
    price: 1640,
    bedrooms: 1,
    bathrooms: 1,
    area: 540,
    type: 'Studio',
    image: 'https://cdn.magicpatterns.com/patterns/generated-images/7d151e79-162c-456e-858d-76532f538733.jpg',
    tag: 'New',
    coords: { x: 47, y: 22 },
  },
  {
    id: 'p3',
    title: 'Foundry Loft 04',
    location: 'East Village, San Diego',
    price: 3200,
    bedrooms: 2,
    bathrooms: 2,
    area: 1480,
    type: 'Loft',
    image: 'https://cdn.magicpatterns.com/patterns/generated-images/aee7d2dd-a23b-445d-b0cf-cf584adc8f5f.jpg',
    coords: { x: 63, y: 58 },
  },
  {
    id: 'p4',
    title: 'Skyline Penthouse',
    location: 'Bankers Hill, San Diego',
    price: 6400,
    bedrooms: 3,
    bathrooms: 3,
    area: 2340,
    type: 'Penthouse',
    image: 'https://cdn.magicpatterns.com/patterns/generated-images/f2864c56-5f6c-45fb-9f6d-0a851f049f7f.jpg',
    tag: 'Premium',
    coords: { x: 34, y: 71 },
  },
  {
    id: 'p5',
    title: 'Alder Court Apartments',
    location: 'North Park, San Diego',
    price: 2190,
    bedrooms: 2,
    bathrooms: 1,
    area: 960,
    type: 'Apartment',
    image: 'https://cdn.magicpatterns.com/patterns/generated-images/e58f4ea7-aa45-4bfd-8503-7f5f2d07ff69.jpg',
    coords: { x: 78, y: 40 },
  },
  {
    id: 'p6',
    title: 'Bayside Micro Studio',
    location: 'Coronado, San Diego',
    price: 1450,
    bedrooms: 1,
    bathrooms: 1,
    area: 420,
    type: 'Studio',
    image: 'https://cdn.magicpatterns.com/patterns/generated-images/7d151e79-162c-456e-858d-76532f538733.jpg',
    coords: { x: 56, y: 82 },
  },
]

export const formatPrice = (value: number): string =>
  `$${value.toLocaleString('en-US')}`

