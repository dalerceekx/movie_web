import type { Category, Movie } from '@/types'

/**
 * Backend tayyor bo'lmaganda UI to'g'ri ishlashi uchun demo ma'lumotlar
 */
export const MOCK_CATEGORIES: Category[] = [
  {
    id: 1,
    name: 'Jangari',
    slug: 'jangari',
    description: "Jangari vaqtlar, qurollar, jang sahnalari",
    icon: '🔥',
  },
  {
    id: 2,
    name: 'Drama',
    slug: 'drama',
    description: "Hayotiy voqealar, chuqur his-tuyg'ular",
    icon: '🎭',
  },
  {
    id: 3,
    name: 'Komediya',
    slug: 'komediya',
    description: "Kulgili voqealar, hazil-mutoyibali filmlar",
    icon: '😄',
  },
  {
    id: 4,
    name: 'Fantastika',
    slug: 'fantastika',
    description: "Ilmiy-fantastik filmlar",
    icon: '🚀',
  },
  {
    id: 5,
    name: 'Qo\'rqinchli',
    slug: 'qorqinchli',
    description: "Qo'rqinchli filmlar va trillerlar",
    icon: '👻',
  },
  {
    id: 6,
    name: 'Sarguzasht',
    slug: 'sarguzasht',
    description: "Sarguzasht filmlar, ekspeditsiyalar",
    icon: '🗺️',
  },
  {
    id: 7,
    name: 'Tarixiy',
    slug: 'tarixiy',
    description: "Tarixiy voqealar asosida",
    icon: '📜',
  },
  {
    id: 8,
    name: 'Animatsiya',
    slug: 'animatsiya',
    description: "Multfilmlar, animatsiyalar",
    icon: '🎨',
  },
]

export const MOCK_MOVIES: Movie[] = [
  {
    id: 1,
    title: 'Yulduzli Osmon',
    slug: 'yulduzli-osmon',
    description:
      "Yulduzlar oralab sayohat qilgan kosmik kashfiyotchi haqida ilmiy-fantastik film. U notanish sayyoralarda sirli sivilizatsiyalarni topadi va ularning yordami bilan Yer uchun muhim kashfiyot qiladi.",
    posterUrl: 'https://images.unsplash.com/photo-1518676590747-82ac0ee6b9a1?w=500&h=750&fit=crop',
    backdropUrl:
      'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=1920&h=1080&fit=crop',
    rating: 8.7,
    year: 2024,
    durationMinutes: 142,
    country: 'AQSh',
    director: 'Kris Sander',
    cast: ['Tom Xolland', 'Zendaya', 'Mark Rofalo'],
    categories: [
      { id: 4, name: 'Fantastika', slug: 'fantastika' },
      { id: 6, name: 'Sarguzasht', slug: 'sarguzasht' },
    ],
    views: 125000,
    isPremium: false,
  },
  {
    id: 2,
    title: 'Qora Tun',
    slug: 'qora-tun',
    description:
      "Kichik shaharda sirli o'g'rilashlar sodir bo'la boshlaydi. Mahalliy detektiv bu jumboqni yecha olmaydi, lekin shaharga yaqinda ko'chib kelgan yosh ayol muhim iz topadi.",
    posterUrl:
      'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&h=750&fit=crop',
    backdropUrl:
      'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1920&h=1080&fit=crop',
    rating: 7.9,
    year: 2023,
    durationMinutes: 118,
    country: 'Buyuk Britaniya',
    director: 'Sara Poyar',
    cast: ['Emma Stoun', 'Rai Gosling', 'Mark Rafalo'],
    categories: [
      { id: 5, name: "Qo'rqinchli", slug: 'qorqinchli' },
      { id: 2, name: 'Drama', slug: 'drama' },
    ],
    views: 89000,
    isPremium: false,
  },
  {
    id: 3,
    title: 'So\'nggi Jang',
    slug: 'songgi-jang',
    description:
      "Ikki yirik davlat o'rtasidagi urush oxirgi bosqichga kiradi. Bir guruh askar muhim topshiriqni bajarish uchun orqa chiziqqa yuboriladi.",
    posterUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=750&fit=crop',
    backdropUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1920&h=1080&fit=crop',
    rating: 8.2,
    year: 2024,
    durationMinutes: 156,
    country: 'AQSh',
    director: 'Maykl Bey',
    cast: ['Bred Pit', 'Margarit Kuali'],
    categories: [{ id: 1, name: 'Jangari', slug: 'jangari' }],
    views: 215000,
    isPremium: false,
  },
  {
    id: 4,
    title: 'Kulgi Bayrami',
    slug: 'kulgi-bayrami',
    description:
      "Do'stlar guruhi notanish shaharda yo'qolib qoladi va kulgili voqealarga duch keladi. Ularni uyga qaytarish uchun bir qator qiziqarli sinovlardan o'tish kerak.",
    posterUrl:
      'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=500&h=750&fit=crop',
    backdropUrl:
      'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1920&h=1080&fit=crop',
    rating: 7.5,
    year: 2023,
    durationMinutes: 98,
    country: 'Frantsiya',
    director: 'Lyuk Besson',
    cast: ['Jan Reno', 'Marion Kotiyar'],
    categories: [{ id: 3, name: 'Komediya', slug: 'komediya' }],
    views: 67000,
    isPremium: false,
  },
  {
    id: 5,
    title: 'Tarix Sirlari',
    slug: 'tarix-sirlari',
    description:
      "Tarixchi yosh ayol qadimgi qo'lyozmani topadi va unda muhim sirli xabar borligini aniqlaydi. Bu uning butun dunyo qarashini o'zgartiradi.",
    posterUrl:
      'https://images.unsplash.com/photo-1489599512549-b4a59a8145cf?w=500&h=750&fit=crop',
    backdropUrl:
      'https://images.unsplash.com/photo-1489599512549-b4a59a8145cf?w=1920&h=1080&fit=crop',
    rating: 8.0,
    year: 2022,
    durationMinutes: 132,
    country: 'Italiya',
    director: 'Roberto Benini',
    cast: ['Monika Belluchchi', 'Alesandro Gassman'],
    categories: [
      { id: 7, name: 'Tarixiy', slug: 'tarixiy' },
      { id: 2, name: 'Drama', slug: 'drama' },
    ],
    views: 45000,
    isPremium: false,
  },
  {
    id: 6,
    title: 'Multfilm Sarguzashtlari',
    slug: 'multfilm-sarguzashtlari',
    description:
      "Yosh multfilm qahramonlari sehrli o'rmonda sirli xazina izlab, ko'plab sarguzashtlarga duch keladi. Oilaviy ko'rish uchun zo'r tanlov!",
    posterUrl:
      'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=500&h=750&fit=crop',
    backdropUrl:
      'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=1920&h=1080&fit=crop',
    rating: 8.8,
    year: 2024,
    durationMinutes: 95,
    country: 'Yaponiya',
    director: 'Miyadzaki Xayao',
    cast: ['Studio Ghibli'],
    categories: [
      { id: 8, name: 'Animatsiya', slug: 'animatsiya' },
      { id: 6, name: 'Sarguzasht', slug: 'sarguzasht' },
    ],
    views: 180000,
    isPremium: false,
  },
  {
    id: 7,
    title: 'Sirli O\'rmon',
    slug: 'sirli-ormon',
    description:
      "Bir guruh olimlar Amazon o'rmonida yo'qolgan ekspeditsiyani qidiradi. Ular bu yerda ilmiy izohlab bo'lmaydigan hodisalarni kashf etadi.",
    posterUrl:
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=500&h=750&fit=crop',
    backdropUrl:
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1920&h=1080&fit=crop',
    rating: 7.3,
    year: 2023,
    durationMinutes: 124,
    country: 'Braziliya',
    director: 'Fernando Meyrellis',
    cast: ['Vagner Mura', 'Alison Brie'],
    categories: [
      { id: 6, name: 'Sarguzasht', slug: 'sarguzasht' },
      { id: 5, name: "Qo'rqinchli", slug: 'qorqinchli' },
    ],
    views: 78000,
    isPremium: false,
  },
  {
    id: 8,
    title: 'Yangi Boshlanish',
    slug: 'yangi-boshlansih',
    description:
      "Xayotidan charchagan ayol yangi shaharda yangi hayot qurishga qaror qiladi. Uning oldida ko'plab qiyinchiliklar, lekin yangi do'stlar ham kutmoqda.",
    posterUrl:
      'https://images.unsplash.com/photo-1489599512549-b4a59a8145cf?w=500&h=750&fit=crop',
    backdropUrl:
      'https://images.unsplash.com/photo-1489599512549-b4a59a8145cf?w=1920&h=1080&fit=crop',
    rating: 8.4,
    year: 2024,
    durationMinutes: 110,
    country: 'Janubiy Koreya',
    director: 'Pak Chan-Uk',
    cast: ['Li Yo Jung', 'Kang Dong Von'],
    categories: [{ id: 2, name: 'Drama', slug: 'drama' }],
    views: 95000,
    isPremium: false,
  },
]
