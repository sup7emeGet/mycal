export type IndianHolidayKind = 'national' | 'festival' | 'observance'

export interface IndianHoliday {
  date: string // YYYY-MM-DD
  name: string
  kind: IndianHolidayKind
  badge: string
  emoji: string
  description: string
}

interface YearlessHoliday {
  mmdd: string
  name: string
  kind: IndianHolidayKind
  badge: string
  emoji: string
  description: string
}

const RECURRING_FIXED: YearlessHoliday[] = [
  {
    mmdd: '01-01',
    name: "New Year's Day",
    kind: 'observance',
    badge: 'Holiday',
    emoji: '🎉',
    description: 'First day of the Gregorian calendar year.',
  },
  {
    mmdd: '01-26',
    name: 'Republic Day',
    kind: 'national',
    badge: 'National Holiday',
    emoji: '🇮🇳',
    description:
      'National holiday celebrating the adoption of the Constitution of India in 1950.',
  },
  {
    mmdd: '04-14',
    name: 'Ambedkar Jayanti',
    kind: 'festival',
    badge: 'Public Holiday',
    emoji: '⚖️',
    description:
      'Birth anniversary of Dr. B. R. Ambedkar, architect of the Indian Constitution.',
  },
  {
    mmdd: '05-01',
    name: 'Labour Day',
    kind: 'observance',
    badge: 'Observance',
    emoji: '🛠️',
    description: "International Workers' Day / Maharashtra Day & Gujarat Day.",
  },
  {
    mmdd: '08-15',
    name: 'Independence Day',
    kind: 'national',
    badge: 'National Holiday',
    emoji: '🇮🇳',
    description:
      "National holiday marking India's independence from British rule in 1947.",
  },
  {
    mmdd: '09-05',
    name: "Teachers' Day",
    kind: 'observance',
    badge: 'Observance',
    emoji: '📚',
    description:
      'Honoring educators on the birth anniversary of Dr. Sarvepalli Radhakrishnan.',
  },
  {
    mmdd: '10-02',
    name: 'Gandhi Jayanti',
    kind: 'national',
    badge: 'National Holiday',
    emoji: '🕊️',
    description:
      'National holiday commemorating the birth anniversary of Mahatma Gandhi.',
  },
  {
    mmdd: '11-14',
    name: "Children's Day",
    kind: 'observance',
    badge: 'Observance',
    emoji: '🎈',
    description:
      "Bal Diwas celebrating children on Pandit Jawaharlal Nehru's birth anniversary.",
  },
  {
    mmdd: '12-25',
    name: 'Christmas Day',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🎄',
    description: 'Celebration marking the birth of Jesus Christ.',
  },
]

const VARIABLE_HOLIDAYS: IndianHoliday[] = [
  // ================= 2026 =================
  {
    date: '2026-01-14',
    name: 'Makar Sankranti / Pongal',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🪁',
    description: 'Harvest festival celebrating the sun entering Capricorn (Makara).',
  },
  {
    date: '2026-02-15',
    name: 'Maha Shivaratri',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🔱',
    description: 'Major Hindu festival dedicated to Lord Shiva.',
  },
  {
    date: '2026-03-04',
    name: 'Holi',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🎨',
    description: 'Festival of colors celebrating spring and the triumph of good.',
  },
  {
    date: '2026-03-21',
    name: 'Eid-ul-Fitr',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🌙',
    description:
      'Marks the end of Ramadan (date subject to local moon sighting in India).',
  },
  {
    date: '2026-03-26',
    name: 'Ram Navami',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🙏',
    description: 'Celebrates the birth of Lord Rama.',
  },
  {
    date: '2026-03-31',
    name: 'Mahavir Jayanti',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '✨',
    description: 'Birth anniversary of Lord Mahavira, the 24th Jain Tirthankara.',
  },
  {
    date: '2026-04-03',
    name: 'Good Friday',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '✝️',
    description: 'Christian observance commemorating the crucifixion of Jesus Christ.',
  },
  {
    date: '2026-05-01',
    name: 'Buddha Purnima',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🪷',
    description: 'Celebrates the birth, enlightenment, and nirvana of Gautama Buddha.',
  },
  {
    date: '2026-05-28',
    name: 'Eid-ul-Adha (Bakrid)',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🕌',
    description:
      'Festival of sacrifice (tentative date, subject to moon sighting in India).',
  },
  {
    date: '2026-06-26',
    name: 'Muharram',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🕯️',
    description:
      'Islamic remembrance observance of Ashura (subject to moon sighting).',
  },
  {
    date: '2026-08-28',
    name: 'Raksha Bandhan',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🧵',
    description: 'Celebration honoring the bond between brothers and sisters.',
  },
  {
    date: '2026-09-04',
    name: 'Janmashtami',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🦚',
    description: 'Celebrates the birth of Lord Krishna.',
  },
  {
    date: '2026-09-14',
    name: 'Ganesh Chaturthi',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🐘',
    description: 'Ten-day Hindu festival celebrating the birth of Lord Ganesha.',
  },
  {
    date: '2026-10-20',
    name: 'Dussehra (Vijayadashami)',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🏹',
    description: "Celebrates Lord Rama's victory over Ravana and good over evil.",
  },
  {
    date: '2026-11-08',
    name: 'Diwali (Deepavali)',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🪔',
    description: 'Festival of lights celebrating light over darkness.',
  },
  {
    date: '2026-11-11',
    name: 'Bhai Dooj',
    kind: 'festival',
    badge: 'Festival',
    emoji: '✨',
    description: 'Festival celebrating the bond between siblings after Diwali.',
  },
  {
    date: '2026-11-24',
    name: 'Guru Nanak Jayanti',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🙏',
    description: 'Birth anniversary of Guru Nanak Dev Ji, founder of Sikhism.',
  },

  // ================= 2027 =================
  {
    date: '2027-01-15',
    name: 'Makar Sankranti / Pongal',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🪁',
    description: 'Harvest festival celebrating the sun entering Capricorn (Makara).',
  },
  {
    date: '2027-03-06',
    name: 'Maha Shivaratri',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🔱',
    description: 'Major Hindu festival dedicated to Lord Shiva.',
  },
  {
    date: '2027-03-10',
    name: 'Eid-ul-Fitr',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🌙',
    description:
      'Marks the end of Ramadan (date subject to local moon sighting in India).',
  },
  {
    date: '2027-03-22',
    name: 'Holi',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🎨',
    description:
      'Rangwali Holi / Dhulandi — festival of colors (Holika Dahan on Mar 21).',
  },
  {
    date: '2027-03-26',
    name: 'Good Friday',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '✝️',
    description: 'Christian observance commemorating the crucifixion of Jesus Christ.',
  },
  {
    date: '2027-04-15',
    name: 'Ram Navami',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🙏',
    description: 'Celebrates the birth of Lord Rama.',
  },
  {
    date: '2027-04-19',
    name: 'Mahavir Jayanti',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '✨',
    description: 'Birth anniversary of Lord Mahavira, the 24th Jain Tirthankara.',
  },
  {
    date: '2027-05-17',
    name: 'Eid-ul-Adha (Bakrid)',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🕌',
    description:
      'Festival of sacrifice (tentative date, subject to moon sighting in India).',
  },
  {
    date: '2027-05-20',
    name: 'Buddha Purnima',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🪷',
    description: 'Celebrates the birth, enlightenment, and nirvana of Gautama Buddha.',
  },
  {
    date: '2027-06-16',
    name: 'Muharram',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🕯️',
    description:
      'Islamic remembrance observance of Ashura (subject to moon sighting).',
  },
  {
    date: '2027-08-17',
    name: 'Raksha Bandhan',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🧵',
    description: 'Celebration honoring the bond between brothers and sisters.',
  },
  {
    date: '2027-08-25',
    name: 'Janmashtami',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🦚',
    description: 'Celebrates the birth of Lord Krishna.',
  },
  {
    date: '2027-09-04',
    name: 'Ganesh Chaturthi',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🐘',
    description: 'Ten-day Hindu festival celebrating the birth of Lord Ganesha.',
  },
  {
    date: '2027-10-09',
    name: 'Dussehra (Vijayadashami)',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🏹',
    description: "Celebrates Lord Rama's victory over Ravana and good over evil.",
  },
  {
    date: '2027-10-29',
    name: 'Diwali (Deepavali)',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🪔',
    description: 'Festival of lights celebrating light over darkness.',
  },
  {
    date: '2027-10-31',
    name: 'Bhai Dooj',
    kind: 'festival',
    badge: 'Festival',
    emoji: '✨',
    description: 'Festival celebrating the bond between siblings after Diwali.',
  },
  {
    date: '2027-11-14',
    name: 'Guru Nanak Jayanti',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🙏',
    description: 'Birth anniversary of Guru Nanak Dev Ji, founder of Sikhism.',
  },

  // ================= 2028 =================
  {
    date: '2028-01-15',
    name: 'Makar Sankranti / Pongal',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🪁',
    description: 'Harvest festival celebrating the sun entering Capricorn (Makara).',
  },
  {
    date: '2028-02-23',
    name: 'Maha Shivaratri',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🔱',
    description: 'Major Hindu festival dedicated to Lord Shiva.',
  },
  {
    date: '2028-02-27',
    name: 'Eid-ul-Fitr',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🌙',
    description:
      'Marks the end of Ramadan (tentative date, subject to moon sighting in India).',
  },
  {
    date: '2028-03-11',
    name: 'Holi',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🎨',
    description:
      'Rangwali Holi / Dhulandi — festival of colors (Holika Dahan on Mar 10).',
  },
  {
    date: '2028-04-03',
    name: 'Ram Navami',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🙏',
    description: 'Celebrates the birth of Lord Rama.',
  },
  {
    date: '2028-04-07',
    name: 'Mahavir Jayanti',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '✨',
    description: 'Birth anniversary of Lord Mahavira, the 24th Jain Tirthankara.',
  },
  {
    date: '2028-04-14',
    name: 'Good Friday',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '✝️',
    description: 'Christian observance commemorating the crucifixion of Jesus Christ.',
  },
  {
    date: '2028-05-06',
    name: 'Eid-ul-Adha (Bakrid)',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🕌',
    description:
      'Festival of sacrifice (tentative date, subject to moon sighting in India).',
  },
  {
    date: '2028-05-08',
    name: 'Buddha Purnima',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🪷',
    description: 'Celebrates the birth, enlightenment, and nirvana of Gautama Buddha.',
  },
  {
    date: '2028-06-04',
    name: 'Muharram',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🕯️',
    description:
      'Islamic remembrance observance of Ashura (tentative date, subject to moon sighting).',
  },
  {
    date: '2028-08-05',
    name: 'Raksha Bandhan',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🧵',
    description: 'Celebration honoring the bond between brothers and sisters.',
  },
  {
    date: '2028-08-13',
    name: 'Janmashtami',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🦚',
    description: 'Celebrates the birth of Lord Krishna.',
  },
  {
    date: '2028-08-23',
    name: 'Ganesh Chaturthi',
    kind: 'festival',
    badge: 'Festival',
    emoji: '🐘',
    description: 'Ten-day Hindu festival celebrating the birth of Lord Ganesha.',
  },
  {
    date: '2028-09-27',
    name: 'Dussehra (Vijayadashami)',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🏹',
    description: "Celebrates Lord Rama's victory over Ravana and good over evil.",
  },
  {
    date: '2028-10-17',
    name: 'Diwali (Deepavali)',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🪔',
    description: 'Festival of lights celebrating light over darkness.',
  },
  {
    date: '2028-10-19',
    name: 'Bhai Dooj',
    kind: 'festival',
    badge: 'Festival',
    emoji: '✨',
    description: 'Festival celebrating the bond between siblings after Diwali.',
  },
  {
    date: '2028-11-02',
    name: 'Guru Nanak Jayanti',
    kind: 'festival',
    badge: 'Gazetted Holiday',
    emoji: '🙏',
    description: 'Birth anniversary of Guru Nanak Dev Ji, founder of Sikhism.',
  },
]

const SUPPORTED_YEARS = [2026, 2027, 2028]

const KIND_ORDER: Record<IndianHolidayKind, number> = {
  national: 0,
  festival: 1,
  observance: 2,
}

export const ALL_INDIAN_HOLIDAYS: IndianHoliday[] = (() => {
  const combined: IndianHoliday[] = [...VARIABLE_HOLIDAYS]
  for (const year of SUPPORTED_YEARS) {
    for (const fixed of RECURRING_FIXED) {
      combined.push({
        date: `${year}-${fixed.mmdd}`,
        name: fixed.name,
        kind: fixed.kind,
        badge: fixed.badge,
        emoji: fixed.emoji,
        description: fixed.description,
      })
    }
  }
  combined.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date)
    return KIND_ORDER[a.kind] - KIND_ORDER[b.kind]
  })
  return combined
})()

export const INDIAN_HOLIDAYS_BY_DATE: Record<string, IndianHoliday[]> = (() => {
  const map: Record<string, IndianHoliday[]> = {}
  for (const h of ALL_INDIAN_HOLIDAYS) {
    if (!map[h.date]) map[h.date] = []
    map[h.date].push(h)
  }
  return map
})()

const FIXED_BY_MMDD: Record<string, YearlessHoliday[]> = (() => {
  const map: Record<string, YearlessHoliday[]> = {}
  for (const h of RECURRING_FIXED) {
    if (!map[h.mmdd]) map[h.mmdd] = []
    map[h.mmdd].push(h)
  }
  return map
})()

/**
 * Returns read-only Indian holidays/festivals/observances for a YYYY-MM-DD date.
 * Variable lunar/festival dates cover 2026–2028; fixed national/observance dates
 * also resolve cleanly for any other year the user navigates to.
 */
export function getIndianHolidaysForDate(dateStr: string): IndianHoliday[] {
  const exact = INDIAN_HOLIDAYS_BY_DATE[dateStr]
  if (exact) return exact

  const mmdd = dateStr.slice(5, 10)
  const fallbackFixed = FIXED_BY_MMDD[mmdd]
  if (!fallbackFixed) return []

  return fallbackFixed.map((f) => ({
    date: dateStr,
    name: f.name,
    kind: f.kind,
    badge: f.badge,
    emoji: f.emoji,
    description: f.description,
  }))
}

export function getHolidayPillClasses(kind: IndianHolidayKind): string {
  if (kind === 'national') {
    return 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
  }
  if (kind === 'festival') {
    return 'border border-amber-400/35 bg-amber-500/18 text-amber-200'
  }
  return 'border border-teal-400/30 bg-teal-500/15 text-teal-200'
}

export function getHolidayCardClasses(kind: IndianHolidayKind): string {
  if (kind === 'national') {
    return 'border-emerald-400/40 bg-emerald-500/12 text-emerald-100'
  }
  if (kind === 'festival') {
    return 'border-amber-400/35 bg-amber-500/12 text-amber-100'
  }
  return 'border-teal-400/30 bg-teal-500/10 text-teal-100'
}
