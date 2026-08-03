export type Property = {
  id: string
  title: string
  location: string
  price: number
  bedrooms: number
  bathrooms: number
  area: number
  type: '公寓' | '套房' | '雅房' | '透天厝' | '頂樓加蓋'
  image: string
  tag?: string
  coords: { x: number; y: number }
}

export const properties: Property[] = [
  {
    id: 'p1',
    title: '信義豪宅',
    location: '台北市信義區',
    price: 65000,
    bedrooms: 2,
    bathrooms: 2,
    area: 35,
    type: '公寓',
    image: '/manus-storage/taipei-hero_0ac1aaa5.mp4',
    tag: '精選',
    coords: { x: 22, y: 34 },
  },
  {
    id: 'p2',
    title: '大安精緻套房',
    location: '台北市大安區',
    price: 22000,
    bedrooms: 1,
    bathrooms: 1,
    area: 12,
    type: '套房',
    image: '/manus-storage/daan-studio_f24f5d17.mp4',
    tag: '新上架',
    coords: { x: 47, y: 22 },
  },
  {
    id: 'p3',
    title: '台南老屋透天',
    location: '台南市中西區',
    price: 18000,
    bedrooms: 2,
    bathrooms: 2,
    area: 45,
    type: '透天厝',
    image: '/manus-storage/tainan-townhouse_9dffeb26.mp4',
    coords: { x: 63, y: 58 },
  },
  {
    id: 'p4',
    title: '中山雅緻公寓',
    location: '台北市中山區',
    price: 38000,
    bedrooms: 3,
    bathrooms: 3,
    area: 52,
    type: '公寓',
    image: 'https://cdn.magicpatterns.com/patterns/generated-images/f2864c56-5f6c-45fb-9f6d-0a851f049f7f.jpg',
    tag: '頂級',
    coords: { x: 34, y: 71 },
  },
  {
    id: 'p5',
    title: '新竹科技園區套房',
    location: '新竹市東區',
    price: 15000,
    bedrooms: 2,
    bathrooms: 1,
    area: 18,
    type: '套房',
    image: 'https://cdn.magicpatterns.com/patterns/generated-images/e58f4ea7-aa45-4bfd-8503-7f5f2d07ff69.jpg',
    coords: { x: 78, y: 40 },
  },
  {
    id: 'p6',
    title: '高雄港景雅房',
    location: '高雄市鹽埕區',
    price: 8500,
    bedrooms: 1,
    bathrooms: 1,
    area: 8,
    type: '雅房',
    image: 'https://cdn.magicpatterns.com/patterns/generated-images/7d151e79-162c-456e-858d-76532f538733.jpg',
    coords: { x: 56, y: 82 },
  },
]

export const formatPrice = (value: number): string =>
  `NT$ ${value.toLocaleString('zh-TW')}`
