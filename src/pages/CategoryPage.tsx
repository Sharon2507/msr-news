
// @ts-nocheck
import { useMemo } from 'react';
import { useApp } from '../context';
import { loadArticles } from '../storage';
import {
  ArticleCard,
  SectionTitle,
  BackButton,
} from '../components/ui';
import type { Category } from '../types';

const VALID_CATEGORIES: string[] = [
  'Latest News',
  'Politics',
  'Sports',
  'Finance',
  'Business',
  'Education',
  'Health',
  'Entertainment',
  'Cinema',
  'Technology',
  'Local News',
  'District News',
  'Headlines',
];

export function CategoryPage({ category }: { category: string }) {
  const { t, district } = useApp();

  const cat = (
    VALID_CATEGORIES.includes(category) ? category : 'Home'
  ) as Category;

  const articles = useMemo(() => {
    const all = loadArticles().filter(
      (a) => a.status === 'published'
    );

    if (cat === 'Latest News' || cat === 'Headlines') {
      return [...all].sort(
        (a, b) => +new Date(b.date) - +new Date(a.date)
      );
    }

    if (cat === 'Local News') {
      return all.filter((a) => a.category === 'Local News');
    }

    if (cat === 'District News') {
      const filtered = all.filter(
        (a) => a.category === 'District News'
      );

      return district !== 'All Districts'
        ? filtered.filter((a) => a.district === district)
        : filtered;
    }

    return all.filter((a) => a.category === cat);
  }, [cat, district]);

  const featured =
    articles.find((a) => a.featured) ?? articles[0];

  const rest = articles.filter(
    (a) => a.id !== featured?.id
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6">

      <BackButton label="Back to Home" />

      {/* BLUE GRADIENT CATEGORY HEADER */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#00132F] via-[#003478] to-[#1266B5] text-white rounded-xl px-5 py-4 sm:px-7 sm:py-5 mb-6 shadow-md">

        {/* Decorative gradient circles */}
        <div className="absolute -right-10 -top-16 w-52 h-52 rounded-full bg-white/10 blur-2xl pointer-events-none" />

        <div className="absolute right-24 -bottom-20 w-44 h-44 rounded-full bg-blue-300/10 blur-2xl pointer-events-none" />

        <div className="relative z-10">

          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-blue-200 font-bold mb-2">
            <span className="w-2 h-2 rounded-full bg-red-400" />
            Section
          </div>

          <h1 className="font-headline text-2xl sm:text-3xl font-black tracking-tight">
            {t(`nav.${cat}`)}
          </h1>

          <p className="text-sm text-blue-100/80 mt-1">
            {articles.length} article
            {articles.length !== 1 ? 's' : ''}
            {district !== 'All Districts' &&
              cat === 'District News'
              ? ` in ${district}`
              : ''}
          </p>

          <div className="w-12 h-1 bg-red-500 rounded-full mt-3" />

        </div>
      </div>

      {/* EMPTY STATE */}
      {articles.length === 0 ? (
        <div className="bg-white rounded-lg p-12 text-center text-news-slate border border-news-ash">
          No articles in this section yet.
        </div>
      ) : (
        <>
          {/* FEATURED ARTICLE */}
          {featured && (
            <section className="mb-8">
              <SectionTitle title="Featured" />

              <ArticleCard
                article={featured}
                variant="feature"
              />
            </section>
          )}

          {/* MORE ARTICLES */}
          <section className="mb-8">
            <SectionTitle title="More in this section" />

            {rest.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {rest.map((a) => (
                  <ArticleCard
                    key={a.id}
                    article={a}
                  />
                ))}
              </div>
            ) : (
              !featured && (
                <div className="bg-white rounded-lg p-8 text-center text-news-slate border border-news-ash">
                  No more articles in this section.
                </div>
              )
            )}
          </section>
        </>
      )}
    </div>
  );
}
