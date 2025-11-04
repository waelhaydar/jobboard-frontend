type MenuItem = {
  href: string
  label: string
  isLogo?: boolean
}

export const MENU_ITEMS: Record<string, readonly MenuItem[]> = {
  COMMON: [
    { href: '/', label: 'PhoenixHired', isLogo: true },
    { href: '/jobs', label: 'RiseBoard™' },
    { href: '/contact', label: 'Contact' }
  ],
  EMPLOYER: [
    { href: '/employer', label: 'PhoenixHireDesk™' },
    { href: '/employer/profile', label: 'Profile' }
  ],
  CANDIDATE: [
    { href: '/candidate/profile', label: 'PhoenixTalent Hub™' }
  ],
  ADMIN: [
    { href: '/admin', label: 'Admin' }
  ]
}

export type UserType = 'employer' | 'employer_pending' | 'candidate' | 'admin' | null
