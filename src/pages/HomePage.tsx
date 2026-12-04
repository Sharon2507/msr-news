
import { useEffect, useState, useRef } from 'react';
import { useApp } from '../context';
import { loadArticles } from '../storage';
import {
  ArticleCard,
  BreakingBanner,
  SectionTitle,
} from '../components/ui';

import {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudDrizzle,
  CloudSnow,
  CloudFog,
  CloudLightning,
  Droplets,
  Wind,
  MapPin,
  Thermometer,
  ChevronLeft,
  ChevronRight,
  Trophy,
  ExternalLink,
} from 'lucide-react';

import 'bootstrap/dist/css/bootstrap.min.css';

type WeatherData = {
  location: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  wind: number;
  weatherCode: number;
  forecast: {
    date: string;
    max: number;
    min: number;
    code: number;
  }[];
};

type NewsArticle = import('../types').Article;

type MetalPriceResponse = {
  price: number;
  updatedAt?: string;
  symbol: string;
  currency: string;
};

export function HomePage() {
  const {
    district,
    navigate,
    location,
    session,
    currentUser,
    currentReporter,
  } = useApp();

  // ============================================
  // LOGGED-IN USER / REPORTER GREETING
  // ============================================

  const account =
    session?.type === 'reporter'
      ? currentReporter
      : session?.type === 'user'
        ? currentUser
        : null;

  const accountDetails = account as {
    fullName?: string;
    name?: string;
    reporterName?: string;
  } | null;

  const greetingName =
    accountDetails?.fullName ||
    accountDetails?.name ||
    accountDetails?.reporterName ||
    'there';

  const greetingRole: 'user' | 'reporter' =
    session?.type === 'reporter' ? 'reporter' : 'user';

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState('');

  // ============================================
  // LOAD PUBLISHED ARTICLES
  // ============================================

  const [articles, setArticles] = useState<NewsArticle[]>(() =>
    loadArticles().filter(
      (article) => article.status === 'published'
    )
  );

  useEffect(() => {
    const refreshArticles = () => {
      const updatedArticles = loadArticles().filter(
        (article) => article.status === 'published'
      );

      setArticles(updatedArticles);
    };

    window.addEventListener('storage', refreshArticles);
    window.addEventListener('focus', refreshArticles);

    const timer = window.setInterval(refreshArticles, 3000);

    return () => {
      window.removeEventListener('storage', refreshArticles);
      window.removeEventListener('focus', refreshArticles);
      window.clearInterval(timer);
    };
  }, []);

  // ============================================
  // BREAKING NEWS
  // ============================================

  const breaking = articles.filter((article) => {
    const news = article as NewsArticle & {
      isBreakingNews?: boolean;
    };

    return (
      news.breaking === true ||
      news.isBreakingNews === true
    );
  });

  // ============================================
  // FEATURED ARTICLES
  // ============================================

  const featured = articles.filter(
    (article) => article.featured
  );

  // ============================================
  // MAIN HEADLINES
  // ============================================

  const mainHeadlines =
    featured.length > 0 ? featured : articles;

  // ============================================
  // LATEST NEWS
  // ============================================

  const latest = [...articles].sort(
    (a, b) => +new Date(b.date) - +new Date(a.date)
  );

  // ============================================
  // CATEGORY ARTICLES
  // ============================================

  const politics = articles.filter(
    (article) => article.category === 'Politics'
  );

  const sports = articles.filter(
    (article) => article.category === 'Sports'
  );

  const finance = articles.filter(
    (article) =>
      article.category === 'Finance' ||
      article.category === 'Business'
  );

  const eduHealth = [
    ...articles.filter(
      (article) => article.category === 'Education'
    ),
    ...articles.filter(
      (article) => article.category === 'Health'
    ),
  ];

  const entCinema = [
    ...articles.filter(
      (article) => article.category === 'Entertainment'
    ),
    ...articles.filter(
      (article) => article.category === 'Cinema'
    ),
  ];

  const tech = articles.filter(
    (article) => article.category === 'Technology'
  );

  // ============================================
  // LOCAL NEWS
  // ============================================

  const local = articles.filter(
    (article) =>
      String(article.category || '').trim().toLowerCase() ===
      'local news'
  );

  const localTop = local
    .filter((article) => {
      if (district === 'All Districts') {
        return true;
      }

      return (
        String(article.district || '').trim().toLowerCase() ===
        String(district || '').trim().toLowerCase()
      );
    })
    .sort(
      (a, b) => +new Date(b.date) - +new Date(a.date)
    );

  // ============================================
  // WEATHER FORECAST
  // ============================================

  useEffect(() => {
    const controller = new AbortController();

    async function fetchWeather() {
      setWeatherLoading(true);
      setWeatherError('');

      try {
        const locationName =
          typeof location === 'string' && location.trim()
            ? location
            : 'Hyderabad';

        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            locationName
          )}&count=1&language=en&format=json`,
          { signal: controller.signal }
        );

        if (!geoResponse.ok) {
          throw new Error(
            'Unable to find the selected location.'
          );
        }

        const geoData = await geoResponse.json();
        const place = geoData.results?.[0];

        if (!place) {
          throw new Error('Location not found.');
        }

        const weatherResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=3&timezone=auto`,
          { signal: controller.signal }
        );

        if (!weatherResponse.ok) {
          throw new Error(
            'Unable to load weather information.'
          );
        }

        const data = await weatherResponse.json();

        setWeather({
          location: place.name,
          temperature: data.current.temperature_2m,
          feelsLike: data.current.apparent_temperature,
          humidity: data.current.relative_humidity_2m,
          wind: data.current.wind_speed_10m,
          weatherCode: data.current.weather_code,
          forecast: data.daily.time.map(
            (date: string, index: number) => ({
              date,
              max: data.daily.temperature_2m_max[index],
              min: data.daily.temperature_2m_min[index],
              code: data.daily.weather_code[index],
            })
          ),
        });
      } catch (error: unknown) {
        if (
          error instanceof Error &&
          error.name === 'AbortError'
        ) {
          return;
        }

        setWeatherError(
          error instanceof Error
            ? error.message
            : 'Weather information is unavailable.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setWeatherLoading(false);
        }
      }
    }

    fetchWeather();

    return () => controller.abort();
  }, [location]);

  return (
    <div className="bg-news-paper min-h-screen">

      {/* HIDE SCROLLBARS WHILE KEEPING SCROLL FUNCTIONALITY */}
      <style>{`
        .news-inner-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
          overscroll-behavior: contain;
        }

        .news-inner-scroll::-webkit-scrollbar {
          display: none;
          width: 0;
          height: 0;
        }

        /* TIME-BASED WELCOME GREETING CARD */
        .welcome-greeting-card {
          height: 75px;
          min-height: 75px;
          width: 100%;
          background-size: cover;
          background-position: center center;
          background-repeat: no-repeat;
          overflow: hidden;
          border: none;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
        }

        @media (max-width: 575px) {
          .welcome-greeting-card {
            height: 68px;
            min-height: 68px;
            background-size: cover;
            background-position: center center;
          }
        }
      `}</style>

      {/* BREAKING NEWS - FULL HOMEPAGE WIDTH */}
      <div className="w-full mt-0 pt-0">
        <BreakingBanner articles={breaking} />
      </div>

      {/* PERSONALIZED FULL-WIDTH WELCOME GREETING */}
      <div className="w-full px-0 pt-0 mt-0 mb-0 mx-0">
        <WelcomeGreeting
          name={greetingName}
          role={greetingRole}
          temperature={weather?.temperature ?? null}
          weatherLocation={
            weather?.location || String(location || 'Hyderabad')
          }
          weatherLoading={weatherLoading}
        />
      </div>

      {/* REDUCED HOMEPAGE OUTER SPACING */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-1 pb-2">

        {/* MAIN TWO-COLUMN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 items-start">

          {/* LEFT COLUMN */}
          <div className="lg:col-span-2 min-w-0 flex flex-col gap-3">

            {/* MAIN HEADLINES */}
            <section
              data-home-category="Home"
              data-header-category="Home"
            >
              <SectionTitle title="Main Headlines" />

              {mainHeadlines.length > 0 ? (
                <MainHeadlineCarousel articles={mainHeadlines} />
              ) : (
                <EmptyNews message="No main headlines available." />
              )}
            </section>

            {/* FEATURED */}
            <section
              data-home-category="Home"
              data-header-category="Home"
            >
              <SectionTitle title="Featured" />

              {featured.length > 0 ? (
                <NewsCarousel
                  articles={featured}
                  variant="compact"
                />
              ) : (
                <EmptyNews message="No featured news available." />
              )}
            </section>

            {/* POLITICS */}
            <div
              data-home-category="Politics"
              data-header-category="Politics"
            >
              <CategoryRow
                title="Politics"
                categoryKey="Politics"
                articles={politics}
                variant="image"
              />
            </div>

            {/* SPORTS */}
            <div
              data-home-category="Sports"
              data-header-category="Sports"
            >
              <CategoryRow
                title="Sports"
                categoryKey="Sports"
                articles={sports}
                variant="image"
              />
            </div>

            {/* FINANCE & BUSINESS */}
            <div
              data-home-category="Finance"
              data-header-category="Finance"
            >
              <CategoryRow
                title="Finance & Business"
                categoryKey="Finance"
                articles={finance}
                variant="image"
              />
            </div>

            {/* EDUCATION & HEALTH */}
            <div
              data-home-category="Education"
              data-header-category="Education"
            >
              <CategoryRow
                title="Education & Health"
                categoryKey="Education"
                articles={eduHealth}
                variant="image"
              />
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <aside className="min-w-0 flex flex-col gap-3">

            {/* LATEST NEWS */}
            <section>
              <SectionTitle title="Latest News" />

              <div className="bg-white rounded-xl border border-news-ash shadow-sm overflow-hidden">
                {latest.length > 0 ? (
                  <div className="news-inner-scroll h-[420px] overflow-y-auto divide-y divide-news-ash">
                    {latest.map((article, index) => (
                      <button
                        key={article.id}
                        type="button"
                        onClick={() =>
                          navigate({
                            name: 'article',
                            id: article.id,
                          })
                        }
                        className="w-full flex items-start gap-2 p-3 text-left hover:bg-gray-50 transition-colors"
                      >
                        <span className="w-6 h-6 min-w-6 rounded-full bg-news-red text-white flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </span>

                        <span className="text-sm font-semibold text-news-ink leading-snug">
                          {article.headline}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center text-news-slate">
                    No latest news available.
                  </div>
                )}
              </div>
            </section>

            {/* LOCAL NEWS */}
            <section
              data-home-category="Local News"
              data-header-category="Local News"
            >
              <SectionTitle title="Local News" />

              {localTop.length > 0 ? (
                <div className="news-inner-scroll h-[520px] overflow-y-auto flex flex-col gap-3 pr-1">
                  {localTop.map((article) => (
                    <div
                      key={article.id}
                      className="shrink-0"
                    >
                      <ArticleCard
                        article={article}
                        variant="compact"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyNews
                  message={
                    district === 'All Districts'
                      ? 'No local news available yet.'
                      : `No local news available for ${district} yet.`
                  }
                />
              )}
            </section>

            {/* WEATHER FORECAST */}
            <section>
              <SectionTitle title="Weather Forecast" />

              <div className="bg-white rounded-xl border border-news-ash shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-[#003478] to-[#00132F] text-white p-4">

                  <div className="flex items-center gap-2 text-sm text-blue-100">
                    <MapPin size={15} />
                    <span>
                      {weather?.location ||
                        (typeof location === 'string'
                          ? location
                          : 'Your Location')}
                    </span>
                  </div>

                  {weatherLoading ? (
                    <div className="py-8 text-center text-sm text-blue-100">
                      Loading weather...
                    </div>
                  ) : weatherError || !weather ? (
                    <div className="py-6 text-center text-sm text-blue-100">
                      {weatherError || 'Weather unavailable'}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between mt-3">
                      <div>
                        <div className="text-4xl font-bold">
                          {Math.round(weather.temperature)}°C
                        </div>

                        <p className="text-sm text-blue-100 mt-1">
                          {getWeatherDescription(weather.weatherCode)}
                        </p>
                      </div>

                      <WeatherIcon
                        code={weather.weatherCode}
                        size={54}
                      />
                    </div>
                  )}
                </div>

                {weather && !weatherLoading && (
                  <>
                    <div className="grid grid-cols-3 divide-x divide-news-ash py-3">
                      <WeatherInfo
                        icon={<Thermometer size={17} />}
                        label="Feels Like"
                        value={`${Math.round(weather.feelsLike)}°C`}
                      />

                      <WeatherInfo
                        icon={<Droplets size={17} />}
                        label="Humidity"
                        value={`${weather.humidity}%`}
                      />

                      <WeatherInfo
                        icon={<Wind size={17} />}
                        label="Wind"
                        value={`${Math.round(weather.wind)} km/h`}
                      />
                    </div>

                    <div className="border-t border-news-ash p-3">
                      <p className="text-xs font-bold text-gray-600 mb-3">
                        3-DAY FORECAST
                      </p>

                      <div className="grid grid-cols-3 gap-2">
                        {weather.forecast.map((day, index) => (
                          <div key={day.date} className="text-center">
                            <p className="text-xs text-gray-500 mb-2">
                              {index === 0
                                ? 'Today'
                                : new Date(day.date).toLocaleDateString(
                                    'en-IN',
                                    { weekday: 'short' }
                                  )}
                            </p>

                            <WeatherIcon code={day.code} size={23} />

                            <p className="text-sm font-bold text-gray-800 mt-2">
                              {Math.round(day.max)}°
                            </p>

                            <p className="text-xs text-gray-500">
                              {Math.round(day.min)}°
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </section>

            {/* SPORTS LIVE SCORECARD */}
            <section>
              <SectionTitle title="Sports Live Scores" />
              <SportsScoreCard />
            </section>

            {/* ADVERTISEMENTS */}
            <section>
              <SectionTitle title="Advertisements" />
              <AdvertisementCarousel />
            </section>

            {/* GOLD AND SILVER RATES */}
            <section>
              <GoldSilverRates />
            </section>

          </aside>
        </div>

        {/* ENTERTAINMENT & CINEMA */}
        <section
          data-home-category="Entertainment"
          data-header-category="Entertainment"
          className="mt-3 w-full"
        >
          <CategoryRow
            title="Entertainment & Cinema"
            categoryKey="Entertainment"
            articles={entCinema}
            variant="image"
          />
        </section>

        {/* TECHNOLOGY */}
        <section
          data-home-category="Technology"
          data-header-category="Technology"
          className="mt-3 w-full"
        >
          <CategoryRow
            title="Technology"
            categoryKey="Technology"
            articles={tech}
            variant="image"
          />
        </section>

      </div>
    </div>
  );
}

// ============================================
// PERSONALIZED TIME-BASED WELCOME GREETING
// ============================================

function WelcomeGreeting({
  name,
  role,
  temperature,
  weatherLocation,
  weatherLoading,
}: {
  name: string;
  role: 'user' | 'reporter';
  temperature: number | null;
  weatherLocation: string;
  weatherLoading: boolean;
}) {
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const hour = currentTime.getHours();

  let greeting = 'Good Morning!';
  let image = '/images/morning-bg.jpeg';

  if (hour >= 12 && hour < 17) {
    greeting = 'Good Afternoon!';
    image = '/images/afternoon-bg.jpeg';
  } else if (hour >= 17 || hour < 5) {
    greeting = 'Good Evening!';
    image = '/images/evening-bg.jpeg';
  }

  const displayName =
    name && name !== 'there' ? name : 'Reader';

  const message =
    role === 'reporter'
      ? `Welcome to MSR News, ${displayName}! Keep sharing news that matters.`
      : `Welcome to MSR News, ${displayName}! Sharing news that keeps you informed.`;

  const formattedTime = currentTime.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <div
      className="welcome-greeting-card relative flex flex-col justify-center px-3 sm:px-8"
      style={{
        backgroundImage: `
          linear-gradient(
            90deg,
            rgba(0, 19, 47, 0.82) 0%,
            rgba(0, 19, 47, 0.55) 55%,
            rgba(0, 19, 47, 0.18) 100%
          ),
          url("${image}")
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* TIME, TEMPERATURE AND LOCATION - TOP RIGHT */}
      <div className="absolute top-2 right-2 sm:top-3 sm:right-6 flex items-center gap-2 sm:gap-3 text-white drop-shadow-md">

        <span className="text-[10px] sm:text-xs font-bold whitespace-nowrap">
          {formattedTime}
        </span>

        <span className="h-4 w-px bg-white/60" />

        <span className="text-[10px] sm:text-xs font-bold whitespace-nowrap">
          {weatherLoading || temperature === null
            ? '--°C'
            : `${Math.round(temperature)}°C`}
        </span>

        <span className="h-4 w-px bg-white/60" />

        <span className="text-[10px] sm:text-xs font-bold whitespace-nowrap max-w-[90px] sm:max-w-[130px] truncate">
          {weatherLocation}
        </span>

      </div>

      {/* GREETING CONTENT */}
      <div className="relative z-10 min-w-0 pr-36 sm:pr-60">
        <h2 className="text-white text-sm sm:text-xl font-bold leading-tight mb-1 drop-shadow-md truncate">
          {greeting} {displayName}!
        </h2>

        <p className="text-white text-[10px] sm:text-sm font-medium leading-tight drop-shadow-sm line-clamp-1">
          {message}
        </p>
      </div>
    </div>
  );
}

// ============================================
// SPORTS LIVE SCORECARD - CRICKET ONLY
// ============================================

function SportsScoreCard() {
  const [activeTab, setActiveTab] = useState<
    'inprogress' | 'upcoming' | 'recent'
  >('inprogress');

  const tabContent = {
    inprogress: {
      status: 'LIVE MATCHES',
      teams: [
        { flag: '🇮🇳', name: 'India' },
        { flag: '🇦🇺', name: 'Australia' },
      ],
      action: 'View live scores',
      note: 'Check Cricbuzz for current live matches and scores.',
    },
    upcoming: {
      status: 'UPCOMING MATCHES',
      teams: [
        { flag: '🏴', name: 'England' },
        { flag: '🇿🇦', name: 'South Africa' },
      ],
      action: 'View fixtures',
      note: 'Check Cricbuzz for confirmed fixtures, dates and timings.',
    },
    recent: {
      status: 'RECENT RESULTS',
      teams: [
        { flag: '🇳🇿', name: 'New Zealand' },
        { flag: '🇵🇰', name: 'Pakistan' },
      ],
      action: 'View results',
      note: 'Check Cricbuzz for completed match results and scorecards.',
    },
  };

  const selected = tabContent[activeTab];

  return (
    <div className="bg-white rounded-xl border border-news-ash shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-[#003478] to-[#00132F] text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy size={19} />
          <span className="font-bold text-sm">Cricket Score Centre</span>
        </div>

        <span className="flex items-center gap-1.5 text-[10px] font-semibold text-blue-100">
          <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
          MATCH CENTRE
        </span>
      </div>

      <div className="p-3">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl">🏏</span>
          <h3 className="text-sm font-bold text-news-ink">Cricket</h3>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 bg-gray-100 rounded-lg mb-3">
          {([
            ['inprogress', 'In Progress'],
            ['upcoming', 'Upcoming'],
            ['recent', 'Recent'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`min-w-0 rounded-md px-1.5 py-2 text-[10px] sm:text-xs font-bold transition-colors ${
                activeTab === key
                  ? 'bg-[#D90012] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-white hover:text-news-ink'
              }`}
              aria-pressed={activeTab === key}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between gap-2 bg-gray-50 px-3 py-2 border-b border-gray-200">
            <span className="text-[10px] font-bold tracking-wide text-gray-600">
              {selected.status}
            </span>

            {activeTab === 'inprogress' && (
              <span className="inline-flex items-center gap-1 text-[9px] font-bold text-red-600">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                LIVE
              </span>
            )}
          </div>

          <div className="grid grid-cols-[1fr_auto] items-center gap-3 p-3">
            <div className="flex flex-col gap-3 min-w-0">
              {selected.teams.map((team) => (
                <div key={team.name} className="flex items-center gap-2 min-w-0">
                  <span className="text-xl leading-none" aria-hidden="true">
                    {team.flag}
                  </span>

                  <span className="text-xs sm:text-sm font-bold text-news-ink truncate">
                    {team.name}
                  </span>
                </div>
              ))}
            </div>

            <div className="min-w-[112px] text-right border-l border-gray-200 pl-3">
              <p className="text-[10px] text-gray-500 mb-1">
                {activeTab === 'inprogress'
                  ? 'Live score'
                  : activeTab === 'upcoming'
                    ? 'Match schedule'
                    : 'Match result'}
              </p>

              <a
                href="https://www.cricbuzz.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-end gap-1 text-[11px] font-bold text-news-red hover:underline"
              >
                {selected.action}
                <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <div className="px-3 py-2 bg-blue-50 border-t border-blue-100">
            <p className="text-[10px] leading-relaxed text-blue-900">
              {selected.note}
            </p>
          </div>
        </div>

        <p className="text-[9px] text-gray-400 text-center mt-2">
          Team names shown are illustrative. Scores and fixtures are not fetched in this card.
        </p>
      </div>
    </div>
  );
}

// ============================================
// EMPTY NEWS MESSAGE
// ============================================

function EmptyNews({ message }: { message: string }) {
  return (
    <div className="bg-white rounded-lg border border-news-ash p-5 text-center text-sm text-news-slate">
      {message}
    </div>
  );
}

// ============================================
// MAIN HEADLINES LARGE IMAGE CAROUSEL
// ============================================

function MainHeadlineCarousel({
  articles,
}: {
  articles: NewsArticle[];
}) {
  const { navigate } = useApp();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activeArticle = articles[currentIndex];

  useEffect(() => {
    if (articles.length <= 1 || isPaused) return;

    const timer = window.setInterval(() => {
      setCurrentIndex((current) =>
        (current + 1) % articles.length
      );
    }, 5000);

    return () => window.clearInterval(timer);
  }, [articles.length, isPaused]);

  useEffect(() => {
    setCurrentIndex(0);
  }, [articles.length]);

  if (!activeArticle) return null;

  const previousSlide = () => {
    setCurrentIndex((current) =>
      current === 0 ? articles.length - 1 : current - 1
    );
  };

  const nextSlide = () => {
    setCurrentIndex((current) =>
      (current + 1) % articles.length
    );
  };

  return (
    <div
      className="w-full"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative w-full h-[260px] sm:h-[340px] lg:h-[410px] rounded-2xl overflow-hidden bg-[#00132F] shadow-lg group">
        {activeArticle.image ? (
          <img
            key={activeArticle.id}
            src={activeArticle.image}
            alt={activeArticle.headline}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#003478] to-[#00132F]" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/5" />

        <button
          type="button"
          onClick={() => {
            const category = String(
              activeArticle.category || ''
            ).trim();

            if (category) {
              navigate({
                name: 'category',
                category,
              });
            } else {
              navigate({
                name: 'article',
                id: activeArticle.id,
              });
            }
          }}
          className="absolute inset-0 z-10 w-full h-full text-left flex flex-col justify-end p-5 sm:p-8 pb-12 sm:pb-14"
          aria-label={`View ${activeArticle.category || 'news'} category`}
        >
          <div className="max-w-3xl">
            <span className="inline-block bg-news-red text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded mb-3">
              {activeArticle.category || 'Top Headlines'}
            </span>

            <h2 className="text-white text-xl sm:text-3xl lg:text-4xl font-bold leading-tight drop-shadow-md line-clamp-3">
              {activeArticle.headline}
            </h2>

            {activeArticle.summary && (
              <p className="text-white/90 text-xs sm:text-sm lg:text-base mt-3 max-w-2xl leading-relaxed line-clamp-2">
                {activeArticle.summary}
              </p>
            )}

            <span className="inline-flex items-center gap-2 text-white text-xs sm:text-sm font-semibold mt-4">
              Read Full Story
              <ChevronRight size={17} />
            </span>
          </div>
        </button>

        {articles.length > 1 && (
          <button
            type="button"
            onClick={previousSlide}
            aria-label="Previous headline"
            className="absolute z-20 left-3 sm:left-5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/50 hover:bg-news-red text-white flex items-center justify-center backdrop-blur-sm transition-all"
          >
            <ChevronLeft size={25} />
          </button>
        )}

        {articles.length > 1 && (
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next headline"
            className="absolute z-20 right-3 sm:right-5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/50 hover:bg-news-red text-white flex items-center justify-center backdrop-blur-sm transition-all"
          >
            <ChevronRight size={25} />
          </button>
        )}

        {articles.length > 1 && (
          <div className="absolute z-20 top-4 right-4 bg-black/50 text-white text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-sm">
            {currentIndex + 1} / {articles.length}
          </div>
        )}

        {articles.length > 1 && (
          <div className="absolute z-20 bottom-4 left-0 right-0 flex items-center justify-center gap-2">
            {articles.map((article, index) => (
              <button
                key={article.id}
                type="button"
                onClick={() => setCurrentIndex(index)}
                aria-label={`Go to headline ${index + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentIndex === index
                    ? 'w-7 bg-news-red'
                    : 'w-2 bg-white/70 hover:bg-white'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// NEWS CAROUSEL
// ============================================

function NewsCarousel({
  articles,
  variant = 'default',
}: {
  articles: NewsArticle[];
  variant?: 'default' | 'compact' | 'image';
}) {
  return (
    <SlidingNewsCarousel
      articles={articles}
      variant={variant}
    />
  );
}

// ============================================
// ONE-CARD-AT-A-TIME CAROUSEL
// ============================================

function SlidingNewsCarousel({
  articles,
  variant = 'image',
}: {
  articles: NewsArticle[];
  variant?: 'default' | 'compact' | 'image';
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const moveOneCard = (direction: 'left' | 'right') => {
    const container = scrollRef.current;

    if (!container) return;

    const firstCard = container.querySelector(
      '[data-slide-card]'
    ) as HTMLElement | null;

    if (!firstCard) return;

    const gap = 12;
    const cardWidth = firstCard.getBoundingClientRect().width;

    container.scrollBy({
      left:
        direction === 'right'
          ? cardWidth + gap
          : -(cardWidth + gap),
      behavior: 'smooth',
    });
  };

  return (
    <div className="flex items-stretch gap-2 w-full min-w-0">
      <button
        type="button"
        onClick={() => moveOneCard('left')}
        aria-label="Previous article"
        className="shrink-0 self-center w-8 h-10 sm:w-9 sm:h-12 flex items-center justify-center rounded-lg bg-white border border-gray-200 text-news-ink shadow-sm hover:bg-news-red hover:text-white hover:border-news-red transition-all"
      >
        <ChevronLeft size={23} strokeWidth={2.5} />
      </button>

      <div
        ref={scrollRef}
        className="flex-1 min-w-0 flex gap-3 overflow-x-auto scroll-smooth snap-x snap-mandatory"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {articles.map((article) => (
          <div
            key={article.id}
            data-slide-card
            className="flex-none w-full sm:w-[calc((100%-12px)/2)] lg:w-[calc((100%-24px)/3)] snap-start"
          >
            <ArticleCard
              article={article}
              variant={variant}
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => moveOneCard('right')}
        aria-label="Next article"
        className="shrink-0 self-center w-8 h-10 sm:w-9 sm:h-12 flex items-center justify-center rounded-lg bg-white border border-gray-200 text-news-ink shadow-sm hover:bg-news-red hover:text-white hover:border-news-red transition-all"
      >
        <ChevronRight size={23} strokeWidth={2.5} />
      </button>
    </div>
  );
}

// ============================================
// WEATHER DESCRIPTION
// ============================================

function getWeatherDescription(code: number) {
  if (code === 0) return 'Clear sky';
  if (code === 1) return 'Mainly clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67].includes(code)) return 'Rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow';
  if ([80, 81, 82].includes(code)) return 'Rain showers';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';

  return 'Weather information';
}

// ============================================
// WEATHER ICON
// ============================================

function WeatherIcon({
  code,
  size = 24,
}: {
  code: number;
  size?: number;
}) {
  const iconProps = {
    size,
    strokeWidth: 1.8,
  };

  if (code === 0) {
    return <Sun {...iconProps} className="text-yellow-400" />;
  }

  if (code === 1 || code === 2) {
    return <CloudSun {...iconProps} className="text-yellow-300" />;
  }

  if (code === 3) {
    return <Cloud {...iconProps} className="text-gray-400" />;
  }

  if ([45, 48].includes(code)) {
    return <CloudFog {...iconProps} className="text-gray-400" />;
  }

  if ([51, 53, 55, 56, 57].includes(code)) {
    return <CloudDrizzle {...iconProps} className="text-blue-400" />;
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return <CloudRain {...iconProps} className="text-blue-500" />;
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return <CloudSnow {...iconProps} className="text-blue-200" />;
  }

  if ([95, 96, 99].includes(code)) {
    return <CloudLightning {...iconProps} className="text-yellow-500" />;
  }

  return <Cloud {...iconProps} className="text-gray-400" />;
}

// ============================================
// WEATHER INFO
// ============================================

function WeatherInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col items-center text-center gap-1 px-1">
      <span className="text-news-red">{icon}</span>
      <span className="text-[10px] text-gray-500">{label}</span>
      <span className="text-xs font-bold text-gray-800">
        {value}
      </span>
    </div>
  );
}

// ============================================
// AUTOMATIC ADVERTISEMENT CAROUSEL
// ============================================

function AdvertisementCarousel() {
  const advertisements = [
    {
      image:
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900',
      alt: 'Smart watch advertisement',
    },
    {
      image:
        'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=900',
      alt: 'Real estate advertisement',
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentIndex((current) =>
        (current + 1) % advertisements.length
      );
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  const activeAd = advertisements[currentIndex];

  return (
    <div className="w-full bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="bg-gray-100 text-gray-500 text-[10px] font-semibold tracking-widest text-center py-1">
        ADVERTISEMENT
      </div>

      <div className="relative w-full h-[130px] sm:h-[150px] overflow-hidden bg-gray-100">
        <img
          key={activeAd.image}
          src={activeAd.image}
          alt={activeAd.alt}
          loading="lazy"
          className="block w-full h-full object-cover transition-opacity duration-700"
        />

        <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
          {advertisements.map((ad, index) => (
            <button
              key={ad.image}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Show advertisement ${index + 1}`}
              aria-pressed={currentIndex === index}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentIndex === index
                  ? 'w-5 bg-white'
                  : 'w-1.5 bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================
// GOLD AND SILVER RATES
// ============================================

function GoldSilverRates() {
  const [activeMetal, setActiveMetal] = useState<'gold' | 'silver'>('gold');

  const [goldPrice, setGoldPrice] = useState<number | null>(null);
  const [silverPrice, setSilverPrice] = useState<number | null>(null);

  const [updatedAt, setUpdatedAt] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);

  useEffect(() => {
    let active = true;

    async function fetchMetalPrices() {
      try {
        const [goldResponse, silverResponse] = await Promise.all([
          fetch('https://api.gold-api.com/price/XAU/INR'),
          fetch('https://api.gold-api.com/price/XAG/INR'),
        ]);

        if (!goldResponse.ok || !silverResponse.ok) {
          throw new Error(
            'Unable to fetch current metal prices.'
          );
        }

        const goldData: MetalPriceResponse = await goldResponse.json();
        const silverData: MetalPriceResponse = await silverResponse.json();

        if (
          !Number.isFinite(goldData.price) ||
          !Number.isFinite(silverData.price) ||
          goldData.price <= 0 ||
          silverData.price <= 0
        ) {
          throw new Error('Invalid price data received.');
        }

        if (!active) return;

        const gramsPerTroyOunce = 31.1035;

        setGoldPrice(goldData.price / gramsPerTroyOunce);
        setSilverPrice(silverData.price / gramsPerTroyOunce);

        setUpdatedAt(
          goldData.updatedAt || new Date().toISOString()
        );

        setError('');
      } catch (err: unknown) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load metal prices.'
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchMetalPrices();

    const timer = window.setInterval(
      fetchMetalPrices,
      5 * 60 * 1000
    );

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const goldRates =
    goldPrice !== null
      ? [
          {
            label: '24K Gold',
            purity: '99.9%',
            price: goldPrice,
          },
          {
            label: '22K Gold',
            purity: '91.6%',
            price: (goldPrice * 22) / 24,
          },
          {
            label: '18K Gold',
            purity: '75%',
            price: (goldPrice * 18) / 24,
          },
        ]
      : [];

  const silverRates =
    silverPrice !== null
      ? [
          { label: '1 Gram', price: silverPrice },
          { label: '10 Grams', price: silverPrice * 10 },
          { label: '100 Grams', price: silverPrice * 100 },
          { label: '1 Kilogram', price: silverPrice * 1000 },
        ]
      : [];

  return (
    <div className="bg-white rounded-xl border border-news-ash shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-[#003478] to-[#00132F] text-white px-3 py-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold">
              Gold & Silver Rates
            </h3>

            <p className="text-[9px] text-blue-100 mt-0.5">
              Daily precious metal prices
            </p>
          </div>

          <span className="text-xl">💰</span>
        </div>
      </div>

      <div className="p-2">
        <div className="grid grid-cols-2 gap-2 mb-2">
          <button
            type="button"
            onClick={() => setActiveMetal('gold')}
            aria-pressed={activeMetal === 'gold'}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg border font-bold text-xs transition-all ${
              activeMetal === 'gold'
                ? 'bg-amber-100 border-amber-400 text-amber-900 shadow-sm'
                : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-amber-50'
            }`}
          >
            <span>🟡</span>
            Gold
          </button>

          <button
            type="button"
            onClick={() => setActiveMetal('silver')}
            aria-pressed={activeMetal === 'silver'}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg border font-bold text-xs transition-all ${
              activeMetal === 'silver'
                ? 'bg-slate-200 border-slate-400 text-slate-900 shadow-sm'
                : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-slate-100'
            }`}
          >
            <span>⚪</span>
            Silver
          </button>
        </div>

        {loading && (
          <div className="py-5 text-center">
            <div className="mx-auto w-6 h-6 border-2 border-gray-200 border-t-news-red rounded-full animate-spin" />

            <p className="text-xs text-gray-500 mt-2">
              Loading metal prices...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="py-4 text-center">
            <p className="text-xs text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="text-xs text-news-red font-semibold mt-2 hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {!loading &&
          !error &&
          activeMetal === 'gold' &&
          goldPrice !== null && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-xs font-bold text-news-ink">
                    Gold Prices
                  </h4>

                  <p className="text-[9px] text-gray-500">
                    Price per gram
                  </p>
                </div>

                <span className="text-xl">🟡</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {goldRates.map((item, index) => (
                  <div
                    key={item.label}
                    className={`min-w-0 rounded-lg px-2 py-2.5 border text-center ${
                      index === 0
                        ? 'bg-amber-50 border-amber-200'
                        : 'bg-gray-50 border-gray-100'
                    }`}
                  >
                    <p className="text-[10px] font-bold text-gray-800">
                      {item.label}
                    </p>

                    <p className="text-[9px] text-gray-500 mt-0.5">
                      Purity {item.purity}
                    </p>

                    <p className="text-xs font-bold text-amber-800 mt-1 break-words">
                      {formatPrice(item.price)}
                    </p>

                    <p className="text-[9px] text-gray-500">
                      Per gram
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        {!loading &&
          !error &&
          activeMetal === 'silver' &&
          silverPrice !== null && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-xs font-bold text-news-ink">
                    Silver Prices
                  </h4>

                  <p className="text-[9px] text-gray-500">
                    Indicative silver rates
                  </p>
                </div>

                <span className="text-xl">⚪</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {silverRates.map((item, index) => (
                  <div
                    key={item.label}
                    className={`min-w-0 rounded-lg px-2 py-2.5 border text-center ${
                      index === 0
                        ? 'bg-slate-100 border-slate-300'
                        : 'bg-gray-50 border-gray-100'
                    }`}
                  >
                    <p className="text-[10px] font-bold text-gray-800">
                      {item.label}
                    </p>

                    <p className="text-xs font-bold text-slate-800 mt-1 break-words">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        {!loading && !error && (
          <div className="border-t border-news-ash mt-2 pt-1.5">
            <p className="text-[9px] text-gray-500 text-center">
              Updated:{' '}
              {updatedAt
                ? new Date(updatedAt).toLocaleString('en-IN')
                : 'Not available'}
            </p>
          </div>
        )}

        <p className="text-[8px] text-gray-400 leading-relaxed mt-1.5">
          Indicative spot prices only. Actual jewellery prices may vary due to GST, making charges and jeweller premiums.
        </p>
      </div>
    </div>
  );
}

// ============================================
// CATEGORY ROW
// ============================================

function CategoryRow({
  title,
  categoryKey,
  articles,
  variant = 'default',
}: {
  title: string;
  categoryKey: string;
  articles: NewsArticle[];
  variant?: 'default' | 'image';
}) {
  const { navigate } = useApp();

  return (
    <section className="w-full min-w-0">
      <SectionTitle title={title} />

      {articles.length > 0 ? (
        <NewsCarousel
          articles={articles}
          variant={variant}
        />
      ) : (
        <EmptyNews
          message={`No ${title.toLowerCase()} news available yet.`}
        />
      )}

      <button
        type="button"
        onClick={() =>
          navigate({
            name: 'category',
            category: categoryKey,
          })
        }
        className="text-sm text-news-red hover:text-news-redDark font-semibold mt-2 inline-flex items-center gap-1"
      >
        More {title} →
      </button>
    </section>
  );
}

export default HomePage;
