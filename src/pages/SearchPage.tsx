
// @ts-nocheck

import React, { useMemo } from 'react';
import { useApp } from '../context';
import { loadArticles } from '../storage';
import {
  Search,
  Newspaper,
  ArrowLeft,
  CalendarDays,
  X,
} from 'lucide-react';

import {
  ArticleCard,
  SectionTitle,
} from '../components/ui';

import { getArticleText } from '../articleTranslations';

export default function SearchPage() {
  const { route, navigate, lang } = useApp();

  // Get search query from the URL
  const query =
    route.name === 'search' ? (route.q || '').trim() : '';

  // Load published news articles
  const articles = useMemo(() => {
    return (loadArticles() || []).filter(
      (article) =>
        article.status === 'published' ||
        article.status === undefined
    );
  }, []);

  // Search news articles
  const searchResults = useMemo(() => {
    if (!query) return [];

    const searchTerm = query.toLowerCase();

    return articles.filter((article) => {
      let translatedTitle = '';
      let translatedDescription = '';
      let translatedContent = '';

      try {
        const translated = getArticleText(article, lang);

        if (typeof translated === 'string') {
          translatedContent = translated;
        } else if (translated) {
          translatedTitle =
            translated.title || '';
          translatedDescription =
            translated.description || translated.summary || '';
          translatedContent =
            translated.content || translated.body || '';
        }
      } catch (error) {
        console.error('Article translation error:', error);
      }

      const searchableText = [
        article.title,
        article.description,
        article.summary,
        article.content,
        article.body,
        article.category,
        article.district,
        article.location,
        article.author,
        article.tags,
        translatedTitle,
        translatedDescription,
        translatedContent,
      ]
        .flat()
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchableText.includes(searchTerm);
    });
  }, [articles, query, lang]);

  return (
    <div className="min-h-screen bg-[#f7f4ef]">

      {/* Search Header */}
      <section className="bg-gradient-to-r from-[#00132F] via-[#003478] to-[#1266B5] px-4 py-7 sm:px-8 sm:py-9">
        <div className="mx-auto max-w-7xl">

          <button
            onClick={() => navigate({ name: 'home' })}
            className="mb-5 flex items-center gap-2 text-sm font-semibold text-white/80 transition hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to Home
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-white">
              <Search size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">
                Search News
              </h1>

              <p className="mt-1 text-sm text-blue-100">
                Find the latest news from MSR NEWS
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Search Results */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-8">

        {/* Search Query */}
        <div className="mb-7 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">

          <div className="flex items-center justify-between gap-3">

            <div className="flex min-w-0 items-center gap-3">
              <Search
                size={20}
                className="shrink-0 text-[#003478]"
              />

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Your search
                </p>

                <p className="truncate text-lg font-bold text-[#00132F]">
                  {query || 'No search entered'}
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate({ name: 'home' })}
              className="flex shrink-0 items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-600 transition hover:bg-red-50 hover:text-red-600"
              title="Clear search and return home"
            >
              <X size={16} />
              <span className="hidden sm:inline">Clear</span>
            </button>

          </div>

        </div>

        {/* Results Heading */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-xl font-bold text-[#00132F]">
              Search Results
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {query
                ? `${searchResults.length} news article${searchResults.length === 1 ? '' : 's'} found`
                : 'Enter a keyword to search news'}
            </p>
          </div>

          {query && (
            <div className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-[#003478]">
              {searchResults.length} Results
            </div>
          )}

        </div>

        {/* Results */}
        {!query ? (

          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-14 text-center">

            <Search
              size={45}
              className="mx-auto mb-4 text-gray-300"
            />

            <h3 className="text-lg font-bold text-[#00132F]">
              Search for News
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Use the search icon in the header to find news articles.
            </p>

            <button
              onClick={() => navigate({ name: 'home' })}
              className="mt-5 rounded-lg bg-[#003478] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00132F]"
            >
              Go to Home
            </button>

          </div>

        ) : searchResults.length === 0 ? (

          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-14 text-center">

            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <Newspaper
                size={32}
                className="text-gray-400"
              />
            </div>

            <h3 className="text-xl font-bold text-[#00132F]">
              No Results Found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              We couldn't find any news articles matching
              {' '}<strong>"{query}"</strong>.
              Try another keyword or search for a category or district.
            </p>

            <button
              onClick={() => navigate({ name: 'home' })}
              className="mt-6 rounded-lg bg-[#003478] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00132F]"
            >
              Back to Home
            </button>

          </div>

        ) : (

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {searchResults.map((article) => (
              <div key={article.id} className="min-w-0">
                <ArticleCard article={article} />
              </div>
            ))}

          </div>

        )}

      </section>

    </div>
  );
}
