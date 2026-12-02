
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  Play,
  Pause,
  Square,
  Clock,
  Languages,
  Volume2,
  AudioLines,
} from 'lucide-react';

// --------------------------------------------------
// AUDIO NEWS TYPE
// --------------------------------------------------

interface AudioItem {
  id: number;
  category: string;
  title: string;
  description: string;
  teluguTitle: string;
  teluguDescription: string;
  englishText: string;
  teluguText: string;
  duration: string;
}

type Language = 'te' | 'en';

// --------------------------------------------------
// AUDIO NEWS DATA
// --------------------------------------------------

const audioItems: AudioItem[] = [
  {
    id: 1,
    category: 'Headlines',
    title: 'Today’s Top News Headlines',
    description: 'Listen to the important news updates of the day.',
    teluguTitle: 'నేటి ముఖ్యమైన వార్తలు',
    teluguDescription: 'ఈ రోజు ముఖ్యమైన వార్తల వివరాలను వినండి.',
    englishText:
      'Welcome to MSR News. Here are the important headlines of the day. Stay connected with MSR News for the latest updates from your district, Telangana, and across India.',
    teluguText:
      'ఎంఎస్ఆర్ న్యూస్‌కు స్వాగతం. ఈ రోజు ముఖ్యమైన వార్తలను తెలుసుకోండి. మీ జిల్లా, తెలంగాణ మరియు దేశవ్యాప్తంగా తాజా వార్తల కోసం ఎంఎస్ఆర్ న్యూస్‌తో కలిసి ఉండండి.',
    duration: 'Demo audio',
  },
  {
    id: 2,
    category: 'Politics',
    title: 'Politics News Update',
    description: 'Latest political developments and public updates.',
    teluguTitle: 'రాజకీయ వార్తలు',
    teluguDescription: 'తాజా రాజకీయ పరిణామాలు మరియు ప్రజా సమాచారం.',
    englishText:
      'This is the MSR News politics update. Follow the latest government announcements, public development programs, and political activities. These are sample demo updates.',
    teluguText:
      'ఇది ఎంఎస్ఆర్ న్యూస్ రాజకీయ వార్తల విభాగం. ప్రభుత్వ ప్రకటనలు, అభివృద్ధి కార్యక్రమాలు మరియు రాజకీయ కార్యకలాపాల తాజా సమాచారాన్ని తెలుసుకోండి. ఇవి నమూనా వార్తలు.',
    duration: 'Demo audio',
  },
  {
    id: 3,
    category: 'Sports',
    title: 'Sports News Update',
    description: 'Stay updated with sports news and match highlights.',
    teluguTitle: 'క్రీడా వార్తలు',
    teluguDescription: 'క్రీడా వార్తలు మరియు మ్యాచ్ వివరాలు తెలుసుకోండి.',
    englishText:
      'Welcome to the MSR News sports update. Listen to the latest sports headlines, match results, and updates from the world of sports. These are sample demo updates.',
    teluguText:
      'ఎంఎస్ఆర్ న్యూస్ క్రీడా వార్తలకు స్వాగతం. తాజా క్రీడా ముఖ్యాంశాలు, మ్యాచ్ ఫలితాలు మరియు క్రీడా ప్రపంచంలోని సమాచారాన్ని వినండి. ఇవి నమూనా వార్తలు.',
    duration: 'Demo audio',
  },
  {
    id: 4,
    category: 'Business',
    title: 'Business News Update',
    description: 'Business, finance, and market-related updates.',
    teluguTitle: 'వ్యాపార వార్తలు',
    teluguDescription: 'వ్యాపారం, ఆర్థిక రంగం మరియు మార్కెట్ సమాచారం.',
    englishText:
      'This is the MSR News business update. Get information about business activities, financial developments, and market trends. These are sample demo updates.',
    teluguText:
      'ఇది ఎంఎస్ఆర్ న్యూస్ వ్యాపార వార్తలు. వ్యాపార కార్యకలాపాలు, ఆర్థిక పరిణామాలు మరియు మార్కెట్ ధోరణుల గురించి తెలుసుకోండి. ఇవి నమూనా వార్తలు.',
    duration: 'Demo audio',
  },
  {
    id: 5,
    category: 'Entertainment',
    title: 'Entertainment News Update',
    description: 'Latest cinema and entertainment updates.',
    teluguTitle: 'వినోద వార్తలు',
    teluguDescription: 'సినిమా మరియు వినోద రంగంలోని తాజా వార్తలు.',
    englishText:
      'Welcome to the MSR News entertainment update. Listen to the latest cinema announcements, film updates, and entertainment news. These are sample demo updates.',
    teluguText:
      'ఎంఎస్ఆర్ న్యూస్ వినోద వార్తలకు స్వాగతం. సినిమా ప్రకటనలు, చిత్రాల అప్‌డేట్స్ మరియు వినోద రంగంలోని తాజా వార్తలను వినండి. ఇవి నమూనా వార్తలు.',
    duration: 'Demo audio',
  },
];

// --------------------------------------------------
// CATEGORY FILTERS
// --------------------------------------------------

const filters = [
  'All',
  'Top Stories',
  'Headlines',
  'Politics',
  'Sports',
  'Business',
  'Entertainment',
];

// --------------------------------------------------
// CATEGORY COLORS
// --------------------------------------------------

const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    headlines: 'bg-red-50 text-red-700',
    politics: 'bg-blue-50 text-blue-700',
    sports: 'bg-orange-50 text-orange-700',
    business: 'bg-indigo-50 text-indigo-700',
    entertainment: 'bg-purple-50 text-purple-700',
  };

  return colors[category.toLowerCase()] ?? 'bg-gray-100 text-gray-700';
};

// --------------------------------------------------
// WAVEFORM DECORATION
// --------------------------------------------------

function Waveform({
  light = false,
  compact = false,
}: {
  light?: boolean;
  compact?: boolean;
}) {
  const bars = [
    12, 22, 34, 18, 42, 28, 50, 36, 58, 25,
    44, 62, 32, 48, 68, 38, 54, 28, 45, 60,
    34, 48, 24, 40, 56, 30, 46, 20, 36, 52,
  ];

  return (
    <div
      className={`flex items-center justify-center gap-[3px] ${
        compact ? 'h-8' : 'h-16'
      }`}
    >
      {bars.map((height, index) => (
        <span
          key={index}
          className={`rounded-full ${
            light ? 'bg-white/80' : 'bg-red-500/80'
          }`}
          style={{
            height: `${compact ? height * 0.45 : height}px`,
            width: compact ? '2px' : '3px',
          }}
        />
      ))}
    </div>
  );
}

// --------------------------------------------------
// AUDIO NEWS PAGE
// --------------------------------------------------

export function AudioNewsPage() {
  const [language, setLanguage] = useState<Language>('te');
  const [activeFilter, setActiveFilter] = useState('All');

  const [currentItem, setCurrentItem] = useState<AudioItem | null>(null);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Filter audio items
  const filteredItems = useMemo(() => {
    if (activeFilter === 'All' || activeFilter === 'Top Stories') {
      return audioItems;
    }

    return audioItems.filter(
      (item) => item.category === activeFilter
    );
  }, [activeFilter]);

  // Featured audio
  const featuredItem = currentItem ?? filteredItems[0] ?? audioItems[0];

  // Stop audio
  const stopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    utteranceRef.current = null;
    setPlaying(false);
    setPaused(false);
    setProgress(0);
  };

  // Play audio using browser text-to-speech
  const playAudio = (item: AudioItem) => {
    if (!('speechSynthesis' in window)) {
      alert('Audio playback is not supported in this browser.');
      return;
    }

    window.speechSynthesis.cancel();

    const text =
      language === 'te' ? item.teluguText : item.englishText;

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = language === 'te' ? 'te-IN' : 'en-IN';
    utterance.rate = 0.9;
    utterance.pitch = 1;

    utterance.onstart = () => {
      setPlaying(true);
      setPaused(false);
    };

    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      if (event.charIndex !== undefined && text.length > 0) {
        setProgress(
          Math.min(100, (event.charIndex / text.length) * 100)
        );
      }
    };

    utterance.onend = () => {
      setPlaying(false);
      setPaused(false);
      setProgress(100);
      utteranceRef.current = null;
    };

    utterance.onerror = () => {
      setPlaying(false);
      setPaused(false);
      utteranceRef.current = null;
    };

    utteranceRef.current = utterance;

    setCurrentItem(item);
    setProgress(0);

    window.speechSynthesis.speak(utterance);
  };

  // Pause / resume
  const togglePause = () => {
    if (!('speechSynthesis' in window)) return;

    if (window.speechSynthesis.speaking && !paused) {
      window.speechSynthesis.pause();
      setPaused(true);
    } else if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else {
      playAudio(featuredItem);
    }
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Stop audio when language changes
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    utteranceRef.current = null;
    setPlaying(false);
    setPaused(false);
    setProgress(0);
  }, [language]);

  // Display language
  const title = (item: AudioItem) =>
    language === 'te' ? item.teluguTitle : item.title;

  const description = (item: AudioItem) =>
    language === 'te' ? item.teluguDescription : item.description;

  return (
    <div className="min-h-screen bg-[#f4f6fa]">
      {/* AUDIO NEWS HEADER */}
      <section className="bg-[#EAF2FF] border-b border-[#d7e5fa]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-full bg-gradient-to-br from-[#ed1c2e] to-[#b90018] text-white flex items-center justify-center shadow-md">
                <AudioLines size={27} strokeWidth={2.5} />
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-black text-[#00132F] tracking-tight">
                  Audio News
                </h1>

                <p className="text-sm sm:text-base text-gray-600 mt-1">
                  Listen to the latest news, anytime, anywhere
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4">
              <div className="hidden md:flex items-center gap-2 bg-white/80 rounded-full px-4 py-2">
                <span className="text-sm font-semibold text-gray-700">
                  News on the Go
                </span>
              </div>

              <div className="hidden sm:block">
                <Waveform />
              </div>

              {/* LANGUAGE SELECTION */}
              <div className="flex items-center gap-2 bg-white rounded-full px-3 py-2 border border-blue-100 shadow-sm">
                <Languages size={17} className="text-[#003478]" />

                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value as Language)
                  }
                  className="bg-transparent text-sm font-semibold text-[#00132F] outline-none cursor-pointer"
                  aria-label="Select audio language"
                >
                  <option value="te">తెలుగు</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN AUDIO CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
        {/* CATEGORY FILTERS */}
        <section className="mb-5">
          <div className="flex gap-2.5 overflow-x-auto pb-2">
            {filters.map((filter) => (
              <button
                type="button"
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-bold border transition-all ${
                  activeFilter === filter
                    ? 'bg-[#d90012] text-white border-[#d90012] shadow-sm'
                    : 'bg-white text-[#00132F] border-gray-200 hover:border-[#003478] hover:bg-blue-50'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </section>

        {/* FEATURED AUDIO PLAYER */}
        <section className="mb-8">
          <div className="bg-gradient-to-r from-[#00132F] via-[#003478] to-[#001b50] rounded-xl p-4 sm:p-5 shadow-lg overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-[230px_1fr] gap-5 lg:gap-6">
              {/* FEATURED VISUAL - NO HEADPHONES OR PLAY BUTTON */}
              <div className="relative min-h-[180px] sm:min-h-[200px] rounded-lg overflow-hidden bg-gradient-to-br from-[#174f9c] via-[#06306c] to-[#00132F] flex items-center justify-center">
                <div className="absolute w-48 h-48 rounded-full border border-white/10" />
                <div className="absolute w-36 h-36 rounded-full border border-white/10" />
                <div className="absolute w-24 h-24 rounded-full border border-white/10" />

                <div className="relative z-10 w-full px-4">
                  <Waveform light />
                  <p className="text-center text-white/80 text-xs font-semibold tracking-[0.2em] mt-2">
                    MSR AUDIO
                  </p>
                </div>
              </div>

              {/* FEATURED DETAILS */}
              <div className="min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="inline-flex items-center gap-1.5 bg-[#d90012] text-white text-xs font-bold px-3 py-1.5 rounded-md">
                      <AudioLines size={14} />
                      Top Audio
                    </span>

                    <span className="text-xs text-blue-100 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      MSR Audio
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white leading-tight">
                    {title(featuredItem)}
                  </h2>

                  <p className="text-sm sm:text-base text-blue-100 mt-2 max-w-2xl">
                    {description(featuredItem)}
                  </p>
                </div>

                {/* DECORATIVE WAVEFORM */}
                <div className="hidden sm:block mt-3">
                  <Waveform light />
                </div>

                {/* PROGRESS */}
                <div className="mt-4">
                  <div className="h-2.5 rounded-full bg-white/25 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-red-500 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-blue-100 mt-2">
                    <span>
                      {playing
                        ? 'Playing'
                        : paused
                        ? 'Paused'
                        : progress === 100
                        ? 'Finished'
                        : '00:00'}
                    </span>

                    <span>{Math.round(progress)}%</span>
                  </div>
                </div>

                {/* PLAYER BUTTONS */}
                <div className="flex items-center justify-between gap-3 mt-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={togglePause}
                      className="w-11 h-11 rounded-full bg-[#d90012] text-white flex items-center justify-center hover:bg-red-700 transition shadow-md"
                      aria-label={
                        playing && !paused ? 'Pause audio' : 'Play audio'
                      }
                    >
                      {playing && !paused ? (
                        <Pause size={21} fill="white" />
                      ) : (
                        <Play size={21} fill="white" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={stopAudio}
                      className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition"
                      aria-label="Stop audio"
                    >
                      <Square size={17} />
                    </button>

                    <span className="text-xs text-blue-100 hidden sm:inline">
                      {language === 'te' ? 'తెలుగు ఆడియో' : 'English Audio'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-blue-100">
                    <Volume2 size={19} />
                    <span className="text-xs">
                      {language === 'te' ? 'తెలుగు' : 'English'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* LATEST AUDIO NEWS */}
        <section className="mb-8">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-xl sm:text-2xl font-black text-[#00132F] flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#d90012] text-white flex items-center justify-center">
                <Play size={17} fill="white" />
              </span>
              Latest Audio News
            </h2>

            <span className="text-xs sm:text-sm text-gray-500 font-medium whitespace-nowrap">
              {filteredItems.length} updates
            </span>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            {filteredItems.length > 0 ? (
              filteredItems.map((item, index) => (
                <article
                  key={item.id}
                  className={`flex items-center gap-3 sm:gap-5 p-3 sm:p-4 hover:bg-gray-50 transition-colors ${
                    index !== filteredItems.length - 1
                      ? 'border-b border-gray-100'
                      : ''
                  }`}
                >
                  {/* AUDIO THUMBNAIL */}
                  <div className="w-[90px] h-[68px] sm:w-[125px] sm:h-[78px] shrink-0 rounded-lg bg-gradient-to-br from-[#003478] to-[#00132F] flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 opacity-30">
                      <div className="absolute -right-5 -top-5 w-20 h-20 rounded-full border border-white/40" />
                      <div className="absolute -left-5 -bottom-8 w-24 h-24 rounded-full border border-white/30" />
                    </div>

                    <AudioLines
                      size={32}
                      className="relative z-10 text-white"
                    />

                    <span className="absolute bottom-1 right-2 text-[9px] text-white/80 font-bold">
                      MSR
                    </span>
                  </div>

                  {/* NEWS DETAILS */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded ${getCategoryColor(
                          item.category
                        )}`}
                      >
                        {item.category}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-[#00132F] leading-snug line-clamp-1">
                      {title(item)}
                    </h3>

                    <p className="text-xs sm:text-sm text-gray-500 mt-1 line-clamp-1">
                      {description(item)}
                    </p>

                    <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mt-2">
                      <Clock size={12} />
                      {item.duration}
                    </div>
                  </div>

                  {/* PLAY BUTTON */}
                  <button
                    type="button"
                    onClick={() => playAudio(item)}
                    className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full border-2 border-gray-200 text-[#00132F] flex items-center justify-center hover:bg-[#d90012] hover:border-[#d90012] hover:text-white transition-all"
                    aria-label={`Play ${title(item)}`}
                  >
                    {currentItem?.id === item.id && playing && !paused ? (
                      <Pause size={19} />
                    ) : (
                      <Play size={19} fill="currentColor" />
                    )}
                  </button>
                </article>
              ))
            ) : (
              <div className="text-center py-12 text-gray-500">
                No audio news available in this category.
              </div>
            )}
          </div>
        </section>

        {/* DEMO INFORMATION */}
        <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-xs sm:text-sm text-[#003478]">
          <strong>Note:</strong> Audio playback currently uses your browser's
          text-to-speech voice. Actual recorded news audio can be connected
          later through reporter MP3 uploads.
        </div>
      </main>
    </div>
  );
}
