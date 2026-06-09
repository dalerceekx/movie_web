export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
export const APP_NAME = 'KinoPlatforma'
export const ITEMS_PER_PAGE = 20

export const ROUTES = {
  HOME: '/',
  MOVIES: '/movies',
  MOVIE_DETAIL: (id: string | number) => `/movies/${id}`,
  WATCH: (id: string | number) => `/watch/${id}`,
  CATEGORIES: '/categories',
  CATEGORY: (slug: string) => `/categories/${slug}`,
  SEARCH: '/search',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
  FAVORITES: '/favorites',
  HISTORY: '/history',
  ADMIN: {
    ROOT: '/admin',
    DASHBOARD: '/admin',
    MOVIES: '/admin/movies',
    USERS: '/admin/users',
    CATEGORIES: '/admin/categories',
  },
} as const

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Yangi' },
  { value: 'popular', label: 'Mashhur' },
  { value: 'rating', label: "Eng yuqori baholangan" },
  { value: 'title', label: 'Alifbo tartibida' },
] as const
