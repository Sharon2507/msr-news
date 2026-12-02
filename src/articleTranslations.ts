import type { Article, Language } from './types';

export function getArticleText(article: Article, lang: Language) {
  const translated = article.translations?.[lang];

  return {
    headline: translated?.headline || article.headline,
    summary: translated?.summary || article.summary,
    content: translated?.content || article.content,
  };
}