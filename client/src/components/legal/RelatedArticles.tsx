import { useEffect, useState } from 'react';
import { getArticles, type Article } from '@/lib/articles';

interface RelatedArticlesProps {
  category: string;
  includeArticleIds?: string[];
  excludeArticleIds?: string[];
}

/** Exibe até três artigos públicos, mantendo espaços editoriais para futuras publicações. */
const RelatedArticles = ({ category, includeArticleIds = [], excludeArticleIds = [] }: RelatedArticlesProps) => {
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    let active = true;

    void getArticles().then((items) => {
      if (!active) return;

      const normalizedCategory = category.trim().toLocaleLowerCase('pt-BR');
      const included = new Set(includeArticleIds);
      const excluded = new Set(excludeArticleIds);
      const matches = items.filter((article) => {
        if (excluded.has(article.id)) return false;
        return article.category.trim().toLocaleLowerCase('pt-BR') === normalizedCategory || included.has(article.id);
      });
      setArticles(
        [
          ...matches.filter((article) => included.has(article.id)),
          ...matches.filter((article) => !included.has(article.id)),
        ].slice(0, 3),
      );
    });

    return () => {
      active = false;
    };
  }, [category, excludeArticleIds, includeArticleIds]);

  const slots = Array.from({ length: 3 }, (_, index) => articles[index] ?? null);

  return (
    <div className="legal-page__related-grid" aria-label="Leitura complementar">
      {slots.map((article, index) => article ? (
        <article className="legal-page__related-card" key={article.id}>
          {article.image_url ? (
            <img src={article.image_url} alt={article.image_alt || article.title} loading="lazy" width="640" height="360" />
          ) : null}
          <h3>{article.title}</h3>
          <p>{article.description}</p>
        </article>
      ) : (
        <article className="legal-page__related-card legal-page__related-card--placeholder" key={`placeholder-${index}`}>
          <div className="legal-page__related-placeholder-media" aria-hidden="true">
            <span>Novo artigo em breve</span>
          </div>
        </article>
      ))}
    </div>
  );
};

export default RelatedArticles;
