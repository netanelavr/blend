import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { COUNTRIES, DEFAULT_COUNTRY, type CountryCode } from "./types";

export type Locale = "en" | "he";
export type Theme = "light" | "dark";

type Messages = {
  pageTitle: string;
  productLine: string;
  blendedChart: string;
  weeklyChart: string;
  move: string;
  week: string;
  thisWeeksClimber: string;
  onChart: string;
  place: string;
  places: string;
  thisWeek: string;
  searchHistory: string;
  songOrArtist: string;
  noSongsFound: string;
  peak: string;
  wks: string;
  top: string;
  song: string;
  weeks12: string;
  newOnChart: string;
  new: string;
  reentry: string;
  falling: string;
  noNewcomers: string;
  noBigDrops: string;
  longestRuns: string;
  noLongRunners: string;
  weekSingular: string;
  weeksPlural: string;
  backToChart: string;
  songCard: string;
  syntheticData: string;
  current: string;
  rankTrajectory: string;
  chartAppearances: string;
  songNotFound: string;
  notCurrentFixture: string;
  updatedNightly: string;
  top50: string;
  equalWeight: string;
  radioNote: string;
  sources: string;
  sourcesList: string;
  sourcesVia: string;
  personalChart: string;
  syntheticFixtures: string;
  lightMode: string;
  darkMode: string;
  switchToEnglish: string;
  switchToHebrew: string;
  displaySettings: string;
  country: string;
  chooseCountry: string;
  noCountryData: string;
  noCountryDataBody: string;
  dominantArtists: string;
  noDominantArtists: string;
  overlap: string;
  sourcesShort: string;
  velocity: string;
  velocityHint: string;
  appleShazamGap: string;
  gapHint: string;
  metrics: string;
  loadingChart: string;
  soon: string;
  showOnChart: string;
  openSongDetail: string;
  climberNotOnChart: string;
  climberNotOnChartBody: string;
  noSongsFoundHint: string;
  noChange: string;
  up: string;
  down: string;
  openingHeadlineEn: string;
  openingHeadlineHe: string;
  jumpToTop50: string;
  weekInThreeStories: string;
  storyClimber: string;
  storyNewcomers: string;
  storyFalls: string;
  followTheClimb: string;
  climbHint: string;
  climbGap: string;
  climbSummary: string;
  climbSummaryEmpty: string;
  fixturesBannerKicker: string;
  openSong: string;
  switchToIsrael: string;
  noSongsFoundFor: string;
  clearSearch: string;
  backToChartCta: string;
  sourceFilter: string;
  sourceViewCombined: string;
  sourceAppleMusic: string;
  sourceShazam: string;
  sourceSpotify: string;
  sourceChartTitle: string;
  sourceViewNote: string;
  sourceViewMoveHint: string;
  howCalculated: string;
  howCalculatedFormula: string;
  howCalculatedWeights: string;
  lastSync: string;
  lastSyncUnknown: string;
  skipToContent: string;
  sourceViewEmpty: string;
  sourceViewEmptyBody: string;
  sourcesGroup: string;
  sourceRankLabel: string;
  sourceOnChart: string;
  sourceNotOnChart: string;
};

const messages: Record<Locale, Messages> = {
  en: {
    pageTitle: "Pulse — the real weekly chart",
    productLine: "The real weekly chart",
    blendedChart: "Apple × Shazam × Spotify — one list",
    weeklyChart: "Weekly chart",
    move: "Move",
    week: "Week",
    thisWeeksClimber: "This week’s climber",
    onChart: "on the chart",
    place: "place",
    places: "places",
    thisWeek: "this week",
    searchHistory: "Search all history",
    songOrArtist: "Song or artist…",
    noSongsFound: "No songs found",
    peak: "Peak",
    wks: "Wks",
    top: "Top",
    song: "Song",
    weeks12: "12 weeks",
    newOnChart: "New on the chart",
    new: "New",
    reentry: "Re-entry",
    falling: "Falling",
    noNewcomers: "No newcomers this week",
    noBigDrops: "No big drops this week",
    longestRuns: "Longest runs",
    noLongRunners: "No long runners yet",
    weekSingular: "week",
    weeksPlural: "weeks",
    backToChart: "Back to chart",
    songCard: "Song card",
    syntheticData: "synthetic data",
    current: "Current",
    rankTrajectory: "Rank trajectory",
    chartAppearances: "Chart appearances",
    songNotFound: "Song not found",
    notCurrentFixture: "This track is not in the current fixture set.",
    updatedNightly: "Updated nightly",
    top50: "Top 50",
    equalWeight: "Equal weight across three sources",
    radioNote: "Radio is not here yet — that’s part of the story.",
    sources: "Sources",
    sourcesList: "Apple Music · Shazam · Spotify",
    sourcesVia: "Spotify data via kworb.com",
    personalChart: "personal / non-commercial blended chart",
    syntheticFixtures: "Synthetic fixtures — not a live chart for this territory.",
    lightMode: "Light",
    darkMode: "Dark",
    switchToEnglish: "Switch to English",
    switchToHebrew: "Switch to Hebrew",
    displaySettings: "Display settings",
    country: "Country",
    chooseCountry: "Choose country",
    noCountryData: "No chart for this country yet",
    noCountryDataBody: "Schema is ready. Live IL is on; US and GB still use synthetic fixtures until sync covers them.",
    dominantArtists: "Dominant artists",
    noDominantArtists: "No dominant artists this week",
    overlap: "Sources",
    sourcesShort: "A · S · Sp",
    velocity: "Velocity",
    velocityHint: "Ranks gained / week over last 4 weeks",
    appleShazamGap: "Apple ↔ Shazam",
    gapHint: "Apple rank minus Shazam rank",
    metrics: "Metrics",
    loadingChart: "Loading chart…",
    soon: "Soon",
    showOnChart: "Show on chart",
    openSongDetail: "Open song",
    climberNotOnChart: "Climber isn’t on this week’s top 50",
    climberNotOnChartBody: "The track may have dropped off or isn’t in the live index yet.",
    noSongsFoundHint: "Try another song or artist name.",
    noChange: "No change",
    up: "Up",
    down: "Down",
    openingHeadlineEn: "What {country} is listening to",
    openingHeadlineHe: "מה {country} שומעת",
    jumpToTop50: "Top 50",
    weekInThreeStories: "The week in three stories",
    storyClimber: "Featured climber",
    storyNewcomers: "Newcomers & re-entries",
    storyFalls: "Biggest falls",
    followTheClimb: "Follow the climb",
    climbHint: "Hover, focus, or tap a week",
    climbGap: "Off chart",
    climbSummary: "{weeks} weeks on record — peak #{peak}, current #{current}",
    climbSummaryEmpty: "No rank history in this fixture",
    fixturesBannerKicker: "Synthetic fixtures",
    openSong: "Open song",
    switchToIsrael: "View Israel chart",
    noSongsFoundFor: "No results for “{query}”.",
    clearSearch: "Clear search",
    backToChartCta: "Back to chart",
    sourceFilter: "Chart view",
    sourceViewCombined: "Combined",
    sourceAppleMusic: "Apple Music",
    sourceShazam: "Shazam",
    sourceSpotify: "Spotify",
    sourceChartTitle: "{source} chart",
    sourceViewNote: "Showing this week’s ranks from one source. Move and 12-week spark use the blended archive (per-source history isn’t exported yet).",
    sourceViewMoveHint: "Week-over-week move is blended-only for now",
    howCalculated: "How it’s calculated",
    howCalculatedFormula: "score = rank/{size} if on chart, else {penalty}/{size}; blend = mean(Apple Music, Shazam, Spotify); sort ascending; top {top}.",
    howCalculatedWeights: "Weights: {weights}.",
    lastSync: "Last sync",
    lastSyncUnknown: "Last sync time isn’t in this export yet.",
    skipToContent: "Skip to content",
    sourceViewEmpty: "No songs on this source view",
    sourceViewEmptyBody: "Nothing in this week’s export has a rank for that source. Switch back to the combined chart.",
    sourcesGroup: "Sources: {list} ({count}/3)",
    sourceRankLabel: "{source} #{rank}",
    sourceOnChart: "{source} on chart",
    sourceNotOnChart: "{source} not on chart",
  },
  he: {
    pageTitle: "Pulse — המצעד השבועי האמיתי",
    productLine: "המצעד השבועי האמיתי",
    blendedChart: "אפל × שאזאם × ספוטיפיי — רשימה אחת",
    weeklyChart: "מצעד שבועי",
    move: "שינוי",
    week: "שבוע",
    thisWeeksClimber: "הזינוק של השבוע",
    onChart: "במצעד",
    place: "מקום",
    places: "מקומות",
    thisWeek: "השבוע",
    searchHistory: "חיפוש בכל ההיסטוריה",
    songOrArtist: "שיר או אמן…",
    noSongsFound: "לא נמצאו שירים",
    peak: "שיא",
    wks: "שבועות",
    top: "טופ",
    song: "שיר",
    weeks12: "12 שבועות",
    newOnChart: "חדש במצעד",
    new: "חדש",
    reentry: "חזרה",
    falling: "בירידה",
    noNewcomers: "אין כניסות חדשות השבוע",
    noBigDrops: "אין ירידות חדות השבוע",
    longestRuns: "השהייה הארוכה ביותר",
    noLongRunners: "עדיין אין שהיות ארוכות",
    weekSingular: "שבוע",
    weeksPlural: "שבועות",
    backToChart: "חזרה למצעד",
    songCard: "כרטיס שיר",
    syntheticData: "נתוני הדגמה",
    current: "נוכחי",
    rankTrajectory: "מסלול דירוג",
    chartAppearances: "הופעות במצעד",
    songNotFound: "השיר לא נמצא",
    notCurrentFixture: "השיר הזה לא נמצא בנתוני ההדגמה הנוכחיים.",
    updatedNightly: "מתעדכן מדי לילה",
    top50: "50 המובילים",
    equalWeight: "משקל שווה לשלושת המקורות",
    radioNote: "הרדיו עדיין לא כאן — זה חלק מהסיפור.",
    sources: "מקורות",
    sourcesList: "Apple Music · Shazam · Spotify",
    sourcesVia: "נתוני Spotify דרך kworb.com",
    personalChart: "מצעד משולב אישי ולא מסחרי",
    syntheticFixtures: "נתוני הדגמה — לא מצעד חי לטריטוריה זו.",
    lightMode: "בהיר",
    darkMode: "כהה",
    switchToEnglish: "מעבר לאנגלית",
    switchToHebrew: "מעבר לעברית",
    displaySettings: "הגדרות תצוגה",
    country: "מדינה",
    chooseCountry: "בחירת מדינה",
    noCountryData: "עדיין אין מצעד למדינה הזו",
    noCountryDataBody: "הסכמה מוכנה. IL חי מסנכרון; US ו-GB עדיין בנתוני הדגמה עד שיהיה סנכרון.",
    dominantArtists: "אמנים דומיננטיים",
    noDominantArtists: "אין אמנים דומיננטיים השבוע",
    overlap: "מקורות",
    sourcesShort: "A · S · Sp",
    velocity: "מהירות",
    velocityHint: "מקומות שעלו בממוצע לשבוע ב-4 השבועות האחרונים",
    appleShazamGap: "אפל ↔ שאזאם",
    gapHint: "דירוג אפל פחות דירוג שאזאם",
    metrics: "מדדים",
    loadingChart: "טוען מצעד…",
    soon: "בקרוב",
    showOnChart: "הצג במצעד",
    openSongDetail: "פתח כרטיס שיר",
    climberNotOnChart: "הזינוק לא במצעד השבוע",
    climberNotOnChartBody: "הזינוק של השבוע לא ברשימה הנוכחית. השליטה נשארת גלויה — נסו שוב אחרי עדכון הנתונים.",
    noSongsFoundHint: "נסו שם שיר או אמן אחר.",
    noChange: "ללא שינוי",
    up: "עלייה",
    down: "ירידה",
    openingHeadlineEn: "What {country} is listening to",
    openingHeadlineHe: "מה {country} שומעת",
    jumpToTop50: "50 המובילים",
    weekInThreeStories: "השבוע בשלושה סיפורים",
    storyClimber: "הזינוק של השבוע",
    storyNewcomers: "חדשים וחזרות",
    storyFalls: "הירידות הגדולות",
    followTheClimb: "לעקוב אחרי הזינוק",
    climbHint: "ריחוף, מיקוד או הקשה על שבוע",
    climbGap: "מחוץ למצעד",
    climbSummary: "{weeks} שבועות בתיעוד — שיא #{peak}, נוכחי #{current}",
    climbSummaryEmpty: "אין היסטוריית דירוג בנתוני ההדגמה",
    fixturesBannerKicker: "נתוני הדגמה",
    openSong: "לפתיחת השיר",
    switchToIsrael: "למצעד ישראל",
    noSongsFoundFor: "אין תוצאות עבור ”{query}”.",
    clearSearch: "נקה חיפוש",
    backToChartCta: "חזרה למצעד",
    sourceFilter: "תצוגת מצעד",
    sourceViewCombined: "משולב",
    sourceAppleMusic: "Apple Music",
    sourceShazam: "Shazam",
    sourceSpotify: "Spotify",
    sourceChartTitle: "מצעד {source}",
    sourceViewNote: "מוצגים דירוגי השבוע ממקור אחד. השינוי והגרף ל־12 שבועות מבוססים על הארכיון המשולב (עדיין אין היסטוריה לכל מקור בייצוא).",
    sourceViewMoveHint: "שינוי שבועי זמין כרגע רק במצעד המשולב",
    howCalculated: "איך זה מחושב",
    howCalculatedFormula: "ציון = דירוג/{size} אם במצעד, אחרת {penalty}/{size}; שילוב = ממוצע(Apple Music, Shazam, Spotify); מיון עולה; טופ {top}.",
    howCalculatedWeights: "משקלות: {weights}.",
    lastSync: "סנכרון אחרון",
    lastSyncUnknown: "זמן הסנכרון האחרון עדיין לא מופיע בייצוא הזה.",
    skipToContent: "דלג לתוכן",
    sourceViewEmpty: "אין שירים בתצוגת המקור הזו",
    sourceViewEmptyBody: "בייצוא של השבוע אין דירוג למקור הזה. חזרו למצעד המשולב.",
    sourcesGroup: "מקורות: {list} ({count}/3)",
    sourceRankLabel: "{source} #{rank}",
    sourceOnChart: "{source} במצעד",
    sourceNotOnChart: "{source} לא במצעד",
  },
};

interface Preferences {
  locale: Locale;
  theme: Theme;
  country: CountryCode;
  setLocale: (locale: Locale) => void;
  setCountry: (country: CountryCode) => void;
  toggleLocale: () => void;
  toggleTheme: () => void;
  t: (key: keyof Messages) => string;
  countryName: (code: CountryCode) => string;
}

const PreferencesContext = createContext<Preferences | null>(null);
const COUNTRY_CODES = COUNTRIES.map((c) => c.code) as CountryCode[];

function stored<T extends string>(key: string, fallback: T, allowed: readonly T[]): T {
  try {
    const value = window.localStorage.getItem(key) as T | null;
    return value && allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => stored("chart-pulse-locale", "en", ["en", "he"]));
  const [theme, setTheme] = useState<Theme>(() => stored("chart-pulse-theme", "light", ["light", "dark"]));
  const [country, setCountry] = useState<CountryCode>(() =>
    stored("chart-pulse-country", DEFAULT_COUNTRY, COUNTRY_CODES)
  );

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale === "he" ? "he" : "en";
    root.dir = locale === "he" ? "rtl" : "ltr";
    root.dataset.theme = theme;
    document.title = messages[locale].pageTitle;
    try {
      window.localStorage.setItem("chart-pulse-locale", locale);
      window.localStorage.setItem("chart-pulse-theme", theme);
      window.localStorage.setItem("chart-pulse-country", country);
    } catch {
      // Preferences still work for the current session when storage is unavailable.
    }
    // After theme tokens apply, lift the one-frame transition suppress from toggleTheme.
    if (root.classList.contains("theme-switching")) {
      void root.offsetHeight;
      const id = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          root.classList.remove("theme-switching");
        });
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [locale, theme, country]);

  const value = useMemo<Preferences>(
    () => ({
      locale,
      theme,
      country,
      setLocale,
      setCountry,
      toggleLocale: () => setLocale((current) => (current === "en" ? "he" : "en")),
      toggleTheme: () => {
        document.documentElement.classList.add("theme-switching");
        setTheme((current) => (current === "light" ? "dark" : "light"));
      },
      t: (key) => messages[locale][key],
      countryName: (code) => {
        const meta = COUNTRIES.find((c) => c.code === code);
        if (!meta) return code;
        return locale === "he" ? meta.nameHe : meta.nameEn;
      },
    }),
    [locale, theme, country]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences must be used inside PreferencesProvider");
  return value;
}

export function formatChartDate(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "he" ? "he-IL" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}
