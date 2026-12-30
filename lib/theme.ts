export interface MonthTheme {
  month: number // 0 = January ... 11 = December
  name: string // e.g. "January"
  title: string // sitcom/movie title
  aesthetic: string // short vibe description
  element: string // emoji / visual motif related to the title
  colors: {
    primary: string // tailwind-ish hex
    secondary: string
    accent: string
    bg: string
    bgSecondary: string
    text: string
    textMuted: string
    border: string
    gradient: string
  }
}

/**
 * Monthly aesthetics — one theme per month of 2027.
 *
 * Each theme carries a sitcom/movie title, a matching emoji/motif (element),
 * and a color palette inspired by that title's aesthetic. The `colors` feed
 * CSS variables applied to <html> via ThemeProvider, and `element` is rendered
 * alongside the month name so the theme is visually identifiable at a glance.
 */
export const MONTHLY_THEMES: MonthTheme[] = [
  {
    month: 0,
    name: "January",
    title: "Friends",
    aesthetic: "Central Perk warmth / coffee-house cozy",
    element: "☕",
    colors: {
      primary: "#d2691e",
      secondary: "#8b4513",
      accent: "#f4a460",
      bg: "#fdf5e7",
      bgSecondary: "#ffe4b5",
      text: "#5c3317",
      textMuted: "#a0522d",
      border: "#ffe4b5",
      gradient: "linear-gradient(135deg, #fdf5e7 0%, #ffe4b5 100%)",
    },
  },
  {
    month: 1,
    name: "February",
    title: "Big Bang Theory",
    aesthetic: "Sci-fi lab / neutron yellow & violet",
    element: "⚛️",
    colors: {
      primary: "#5e35b1",
      secondary: "#303f9f",
      accent: "#ffeb3b",
      bg: "#f3e5f5",
      bgSecondary: "#e1bee7",
      text: "#4527a0",
      textMuted: "#7e57c2",
      border: "#e1bee7",
      gradient: "linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)",
    },
  },
  {
    month: 2,
    name: "March",
    title: "Brooklyn 99",
    aesthetic: "NYPD precinct / deep blue & mustard",
    element: "👮",
    colors: {
      primary: "#1e3a8a",
      secondary: "#43341f",
      accent: "#f59e0b",
      bg: "#eff6ff",
      bgSecondary: "#dbeafe",
      text: "#1e3a8a",
      textMuted: "#4b5563",
      border: "#bfdbfe",
      gradient: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)",
    },
  },
  {
    month: 3,
    name: "April",
    title: "Suits",
    aesthetic: "Corporate law / charcoal & crisp white",
    element: "👔",
    colors: {
      primary: "#1f2937",
      secondary: "#6b7280",
      accent: "#fbbf24",
      bg: "#f9fafb",
      bgSecondary: "#f3f4f6",
      text: "#111827",
      textMuted: "#4b5563",
      border: "#e5e7eb",
      gradient: "linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)",
    },
  },
  {
    month: 4,
    name: "May",
    title: "Yeh Jawaani Hai Deewani",
    aesthetic: "Himalayan treks / sunrise orange & teal",
    element: "🏔️",
    colors: {
      primary: "#ea580c",
      secondary: "#0f766e",
      accent: "#f59e0b",
      bg: "#fff7ed",
      bgSecondary: "#fed7aa",
      text: "#7c2d12",
      textMuted: "#0f766e",
      border: "#fdba74",
      gradient: "linear-gradient(135deg, #fff7ed 0%, #fdba74 100%)",
    },
  },
  {
    month: 5,
    name: "June",
    title: "500 Days of Summer",
    aesthetic: "Summer heartbreak / vintage red & archival grey",
    element: "🌅",
    colors: {
      primary: "#dc2626",
      secondary: "#4b5563",
      accent: "#ef4444",
      bg: "#fef2f2",
      bgSecondary: "#fee2e2",
      text: "#7f1d1d",
      textMuted: "#6b7280",
      border: "#fee2e2",
      gradient: "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)",
    },
  },
  {
    month: 6,
    name: "July",
    title: "Harry Potter",
    aesthetic: "Hogwarts magic / deep purple & gold",
    element: "🧙‍♂️",
    colors: {
      primary: "#3b0764",
      secondary: "#713f12",
      accent: "#eab308",
      bg: "#faf5ff",
      bgSecondary: "#f3e8ff",
      text: "#3b0764",
      textMuted: "#6d28d9",
      border: "#ede9fe",
      gradient: "linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)",
    },
  },
  {
    month: 7,
    name: "August",
    title: "Office",
    aesthetic: "Dunder Mifflin / paper white & dull red",
    element: "📋",
    colors: {
      primary: "#9ca3af",
      secondary: "#dc2626",
      accent: "#fbbf24",
      bg: "#ffffff",
      bgSecondary: "#f9fafb",
      text: "#374151",
      textMuted: "#6b7280",
      border: "#e5e7eb",
      gradient: "linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)",
    },
  },
  {
    month: 8,
    name: "September",
    title: "GOT",
    aesthetic: "Iron Throne / midnight black & blood red",
    element: "🐉",
    colors: {
      primary: "#020617",
      secondary: "#b91c1c",
      accent: "#7f1d1d",
      bg: "#0f172a",
      bgSecondary: "#1e293b",
      text: "#f8fafc",
      textMuted: "#94a3b8",
      border: "#334155",
      gradient: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    },
  },
  {
    month: 9,
    name: "October",
    title: "Naruto",
    aesthetic: "Hidden Leaf / orange spiral & headband blue",
    element: "🍥",
    colors: {
      primary: "#f97316",
      secondary: "#1d4ed8",
      accent: "#ffedd5",
      bg: "#fffbeb",
      bgSecondary: "#fef3c7",
      text: "#78350f",
      textMuted: "#1d4ed8",
      border: "#fef08a",
      gradient: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
    },
  },
  {
    month: 10,
    name: "November",
    title: "Stranger Things",
    aesthetic: "Upside Down / festive red & Christmas light glow",
    element: "🔦",
    colors: {
      primary: "#be123c",
      secondary: "#f59e0b",
      accent: "#fbbf24",
      bg: "#fdf2f8",
      bgSecondary: "#fde68a",
      text: "#881337",
      textMuted: "#a16207",
      border: "#fcd34d",
      gradient: "linear-gradient(135deg, #fdf2f8 0%, #fde68a 100%)",
    },
  },
  {
    month: 11,
    name: "December",
    title: "Zindagi Na Milegi Dobara",
    aesthetic: "Spanish road trip / ocean blue & sun-kissed gold",
    element: "🏊‍♂️",
    colors: {
      primary: "#0284c7",
      secondary: "#0c4a6e",
      accent: "#f59e0b",
      bg: "#f0f9ff",
      bgSecondary: "#e0f2fe",
      text: "#0c4a6e",
      textMuted: "#2dd4bf",
      border: "#bfdbfe",
      gradient: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
    },
  },
]

export function getThemeForMonth(monthIndex: number): MonthTheme {
  return MONTHLY_THEMES.find((t) => t.month === monthIndex) ?? MONTHLY_THEMES[0]
}

export function getCurrentMonthTheme(now: Date = new Date()): MonthTheme {
  return getThemeForMonth(now.getMonth())
}

export function applyThemeToDOM(theme: MonthTheme, darkMode = false) {
  if (typeof document === "undefined") return
  const root = document.documentElement
  const c = theme.colors

  // When dark mode is on, override surface colors with dark values while
  // keeping the theme's primary/accent/secondary brand colors.
  const bg = darkMode ? "#020617" : c.bg
  const bgSecondary = darkMode ? "#0f172a" : c.bgSecondary
  const text = darkMode ? "#f8fafc" : c.text
  const textMuted = darkMode ? "#94a3b8" : c.textMuted
  const border = darkMode ? "#1e293b" : c.border

  root.style.setProperty("--theme-primary", c.primary)
  root.style.setProperty("--theme-secondary", c.secondary)
  root.style.setProperty("--theme-accent", c.accent)
  root.style.setProperty("--theme-bg", bg)
  root.style.setProperty("--theme-bg-secondary", bgSecondary)
  root.style.setProperty("--theme-text", text)
  root.style.setProperty("--theme-text-muted", textMuted)
  root.style.setProperty("--theme-border", border)
  root.style.setProperty("--theme-gradient", c.gradient)
  root.setAttribute("data-theme", theme.title)
  root.setAttribute("data-month", theme.name)
  root.setAttribute("data-theme-element", theme.element)
  root.setAttribute("data-dark-mode", String(darkMode))
}
