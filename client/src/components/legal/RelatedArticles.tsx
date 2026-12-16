import { useEffect, useState } from 'react';
import { getArticles, type Article } from '@/lib/articles';
import { resolveEditorialArticleDestination, getEditorialArticleRoute } from '@/lib/editorialRouting';

interface RelatedArticlesProps {
  category: string;
  includeArticleIds?: string[];
  excludeArticleIds?: string[];
  currentRoute?: string;
}

/** Exibe somente artigos públicos com destino válido, sem autorreferência ou cards vazios. */
const RelatedArticles = ({
  category,
  includeArticleIds = [],
  excludeArticleIds = [],
  currentRoute,
}: RelatedArticlesProps) => {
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
        if (currentRoute && getEditorialArticleRoute(article.id) === currentRoute) return false;
        return article.category.trim().toLocaleLowerCase('pt-BR') === normalizedCategory || included.has(article.id);
      });
      setArticles([
        ...matches.filter((article) => included.has(article.id)),
        ...matches.filter((article) => !included.has(article.id)),
      ].filter((article) => resolveEditorialArticleDestination(article)).slice(0, 3));
    });

    return () => {
      active = false;
    };
  }, [category, currentRoute, excludeArticleIds, includeArticleIds]);

  if (articles.length === 0) return null;

  return (
    <section className="legal-page__section" aria-label="Leitura complementar">
      <div className="legal-page__related">
        <header className="legal-page__section-header">
          <p className="legal-page__eyebrow" style={{ color: 'var(--legal-gold-dark)' }}>Leitura complementar</p>
        </header>
        <div className="legal-page__related-grid">
          {articles.map((article) => {
            const destination = resolveEditorialArticleDestination(article);
            if (!destination) return null;

            return (
              <article className="legal-page__related-card" key={article.id}>
                <a
                  href={destination.href}
                  target={destination.external ? '_blank' : undefined}
                  rel={destination.external ? 'noopener noreferrer' : undefined}
                  className="legal-page__related-link"
                  aria-label={`Ler artigo: ${article.title}`}
                >
                  {article.image_url ? (
                    <img src={article.image_url} alt={article.image_alt || article.title} loading="lazy" width="640" height="360" />
                  ) : null}
                  <h3>{article.title}</h3>
                  <p>{article.description}</p>
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default RelatedArticles;
