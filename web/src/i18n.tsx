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
  biggestDebut: string;
  debutAt: string;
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
  weekInStories: string;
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
  sourceViewEmpty: string;
  sourceViewEmptyBody: string;
  sourcesGroup: string;
  sourceRankLabel: string;
  sourceOnChart: string;
  sourceNotOnChart: string;
  share: string;
  shareChart: string;
  shareSong: string;
  linkCopied: string;
  copyFailed: string;
};

const messages: Record<Locale, Messages> = {
  en: {
    pageTitle: "Blend — the real weekly chart",
    productLine: "The real weekly chart",
    blendedChart: "Apple Music × Shazam × Spotify — one list",
    weeklyChart: "Weekly chart",
    move: "Move",
    week: "Week",
    thisWeeksClimber: "This week’s climber",
    biggestDebut: "Biggest debut",
    debutAt: "Opened at",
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
    sourcesList: "Apple Music · Shazam · Spotify (via kworb.com)",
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
    noCountryDataBody: "Schema is ready. Live sync covers the picker list; pick another country or check back after tonight's run.",
    dominantArtists: "Dominant artists",
    noDominantArtists: "No dominant artists this week",
    overlap: "Sources",
    sourcesShort: "A · S · Sp",
    velocity: "Velocity",
    velocityHint: "Ranks gained / week over last 4 weeks",
    appleShazamGap: "Apple Music ↔ Shazam",
    gapHint: "Apple Music rank minus Shazam rank",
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
    weekInStories: "This week's stories",
    storyClimber: "Featured climber",
    storyNewcomers: "Newcomers & re-entries",
    storyFalls: "Biggest falls",
    followTheClimb: "Follow the climb",
    climbHint: "Hover, focus, or tap a week",
    climbGap: "Off chart",
    climbSummary: "{weeks} {weeksWord} on chart — peak #{peak}, current #{current}",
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
    sourceViewEmpty: "No songs on this source view",
    sourceViewEmptyBody: "Nothing in this week’s export has a rank for that source. Switch back to the combined chart.",
    sourcesGroup: "Sources: {list} ({count}/3)",
    sourceRankLabel: "{source} #{rank}",
    sourceOnChart: "{source} on chart",
    sourceNotOnChart: "{source} not on chart",
    share: "Share",
    shareChart: "Share this chart",
    shareSong: "Share this song",
    linkCopied: "Link copied",
    copyFailed: "Couldn’t copy the link",
  },
  he: {
    pageTitle: "Blend — המצעד השבועי האמיתי",
    productLine: "המצעד השבועי האמיתי",
    blendedChart: "Apple Music × שאזאם × ספוטיפיי — רשימה אחת",
    weeklyChart: "מצעד שבועי",
    move: "שינוי",
    week: "שבוע",
    thisWeeksClimber: "הזינוק של השבוע",
    biggestDebut: "הבכורה הגדולה",
    debutAt: "נפתח ב־",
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
    sourcesList: "Apple Music · Shazam · Spotify (דרך kworb.com)",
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
    noCountryDataBody: "הסכמה מוכנה. הסנכרון החי מכסה את רשימת המדינות; בחרו מדינה אחרת או בדקו אחרי הריצה הלילית.",
    dominantArtists: "אמנים דומיננטיים",
    noDominantArtists: "אין אמנים דומיננטיים השבוע",
    overlap: "מקורות",
    sourcesShort: "A · S · Sp",
    velocity: "מהירות",
    velocityHint: "מקומות שעלו בממוצע לשבוע ב-4 השבועות האחרונים",
    appleShazamGap: "Apple Music ↔ שאזאם",
    gapHint: "דירוג Apple Music פחות דירוג שאזאם",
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
    weekInStories: "סיפורי השבוע",
    storyClimber: "הזינוק של השבוע",
    storyNewcomers: "חדשים וחזרות",
    storyFalls: "הירידות הגדולות",
    followTheClimb: "לעקוב אחרי הזינוק",
    climbHint: "ריחוף, מיקוד או הקשה על שבוע",
    climbGap: "מחוץ למצעד",
    climbSummary: "{weeks} {weeksWord} במצעד — שיא #{peak}, נוכחי #{current}",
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
    sourceViewEmpty: "אין שירים בתצוגת המקור הזו",
    sourceViewEmptyBody: "בייצוא של השבוע אין דירוג למקור הזה. חזרו למצעד המשולב.",
    sourcesGroup: "מקורות: {list} ({count}/3)",
    sourceRankLabel: "{source} #{rank}",
    sourceOnChart: "{source} במצעד",
    sourceNotOnChart: "{source} לא במצעד",
    share: "שיתוף",
    shareChart: "שיתוף המצעד",
    shareSong: "שיתוף השיר",
    linkCopied: "הקישור הועתק",
    copyFailed: "לא ניתן להעתיק את הקישור",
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

/** English listening-copy names — US/UK need the definite article. */
const LISTENING_NAME_EN: Record<CountryCode, string> = {
  IL: "Israel",
  AE: "the United Arab Emirates",
  AR: "Argentina",
  AT: "Austria",
  AU: "Australia",
  BE: "Belgium",
  BG: "Bulgaria",
  BR: "Brazil",
  BY: "Belarus",
  CA: "Canada",
  CH: "Switzerland",
  CL: "Chile",
  CO: "Colombia",
  CR: "Costa Rica",
  CZ: "Czechia",
  DE: "Germany",
  DK: "Denmark",
  EC: "Ecuador",
  EG: "Egypt",
  ES: "Spain",
  FI: "Finland",
  FR: "France",
  GB: "the United Kingdom",
  GR: "Greece",
  HU: "Hungary",
  ID: "Indonesia",
  IE: "Ireland",
  IN: "India",
  IT: "Italy",
  JP: "Japan",
  KR: "South Korea",
  KZ: "Kazakhstan",
  MA: "Morocco",
  MX: "Mexico",
  MY: "Malaysia",
  NG: "Nigeria",
  NL: "the Netherlands",
  NO: "Norway",
  NZ: "New Zealand",
  PE: "Peru",
  PH: "the Philippines",
  PL: "Poland",
  PT: "Portugal",
  RO: "Romania",
  RU: "Russia",
  SA: "Saudi Arabia",
  SE: "Sweden",
  SG: "Singapore",
  TH: "Thailand",
  TR: "Turkey",
  TW: "Taiwan",
  UA: "Ukraine",
  US: "the United States",
  UY: "Uruguay",
  VE: "Venezuela",
  VN: "Vietnam",
  ZA: "South Africa",
};

/** Hebrew listening-copy names (no article). */
const LISTENING_NAME_HE: Record<CountryCode, string> = {
  IL: "ישראל",
  AE: "איחוד האמירויות",
  AR: "ארגנטינה",
  AT: "אוסטריה",
  AU: "אוסטרליה",
  BE: "בלגיה",
  BG: "בולגריה",
  BR: "ברזיל",
  BY: "בלארוס",
  CA: "קנדה",
  CH: "שווייץ",
  CL: "צ׳ילה",
  CO: "קולומביה",
  CR: "קוסטה ריקה",
  CZ: "צ׳כיה",
  DE: "גרמניה",
  DK: "דנמרק",
  EC: "אקוודור",
  EG: "מצרים",
  ES: "ספרד",
  FI: "פינלנד",
  FR: "צרפת",
  GB: "בריטניה",
  GR: "יוון",
  HU: "הונגריה",
  ID: "אינדונזיה",
  IE: "אירלנד",
  IN: "הודו",
  IT: "איטליה",
  JP: "יפן",
  KR: "דרום קוריאה",
  KZ: "קזחסטן",
  MA: "מרוקו",
  MX: "מקסיקו",
  MY: "מלזיה",
  NG: "ניגריה",
  NL: "הולנד",
  NO: "נורווגיה",
  NZ: "ניו זילנד",
  PE: "פרו",
  PH: "הפיליפינים",
  PL: "פולין",
  PT: "פורטוגל",
  RO: "רומניה",
  RU: "רוסיה",
  SA: "ערב הסעודית",
  SE: "שוודיה",
  SG: "סינגפור",
  TH: "תאילנד",
  TR: "טורקיה",
  TW: "טייוואן",
  UA: "אוקראינה",
  US: "ארצות הברית",
  UY: "אורוגוואי",
  VE: "ונצואלה",
  VN: "וייטנאם",
  ZA: "דרום אפריקה",
};

export function listeningCountryName(code: CountryCode, locale: Locale): string {
  return locale === "he" ? LISTENING_NAME_HE[code] : LISTENING_NAME_EN[code];
}

/** Raw ?country= value (trimmed), or null if missing. */
function countryParamRaw(): string | null {
  try {
    const raw = new URLSearchParams(window.location.search).get("country")?.trim();
    return raw || null;
  } catch {
    return null;
  }
}

/** Parse ?country=us (lowercase) → CountryCode; invalid/missing → null. */
export function countryFromLocation(): CountryCode | null {
  const raw = countryParamRaw();
  if (!raw) return null;
  const code = raw.toUpperCase() as CountryCode;
  return COUNTRY_CODES.includes(code) ? code : null;
}

/** Write ?country=<lowercase> without dropping other params (e.g. song). */
export function writeCountryUrl(code: CountryCode, replace = true) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set("country", code.toLowerCase());
    const next = url.pathname + url.search + url.hash;
    if (replace) window.history.replaceState({}, "", next);
    else window.history.pushState({}, "", next);
  } catch {
    // ignore
  }
}

function stored<T extends string>(key: string, fallback: T, allowed: readonly T[]): T {
  try {
    const value = window.localStorage.getItem(key) as T | null;
    return value && allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function initialCountry(): CountryCode {
  if (typeof window === "undefined") return DEFAULT_COUNTRY;
  const raw = countryParamRaw();
  if (raw) {
    const code = raw.toUpperCase() as CountryCode;
    // Invalid ?country=zz → default (do not keep the previous localStorage pick).
    return COUNTRY_CODES.includes(code) ? code : DEFAULT_COUNTRY;
  }
  return stored("chart-pulse-country", DEFAULT_COUNTRY, COUNTRY_CODES);
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => stored("chart-pulse-locale", "en", ["en", "he"]));
  const [theme, setTheme] = useState<Theme>(() => stored("chart-pulse-theme", "light", ["light", "dark"]));
  const [country, setCountryState] = useState<CountryCode>(() => initialCountry());

  const setCountry = (next: CountryCode) => {
    setCountryState(next);
    writeCountryUrl(next, true);
  };

  // Keep ?country= in sync (shareable + reload) without wiping ?song=.
  useEffect(() => {
    writeCountryUrl(country, true);
  }, [country]);

  // Browser back/forward for ?country=
  useEffect(() => {
    const onPop = () => {
      const raw = countryParamRaw();
      if (raw) {
        const code = raw.toUpperCase() as CountryCode;
        const next = COUNTRY_CODES.includes(code) ? code : DEFAULT_COUNTRY;
        if (next !== country) setCountryState(next);
        return;
      }
      const fromUrl = countryFromLocation();
      if (fromUrl && fromUrl !== country) setCountryState(fromUrl);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [country]);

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
