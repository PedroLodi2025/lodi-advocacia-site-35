import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  bankingPage,
  consumerPage,
  familyPage,
  historicalArticleEditorialMap,
  laborPage,
  previdenciarioPage,
} from '../client/src/lib/legalPages';
import { siteConfig } from '../client/src/lib/siteConfig';

const root = process.cwd();

describe('S6-C1 — página piloto trabalhista', () => {
  it('define conteúdo, rota e SEO específicos sem dados reais embutidos', () => {
    assert.equal(laborPage.slug, 'servicos/trabalhista');
    assert.equal(laborPage.kind, 'service');
    assert.equal(laborPage.seo.canonicalPath, '/servicos/trabalhista');
    assert.equal(laborPage.relatedArticleCategory, 'Direito do Trabalho');
    assert.equal(laborPage.faq.length, 4);
    assert.ok(laborPage.sections.some((section) => section.heading === 'Principais áreas de atuação'));
    assert.ok(laborPage.sources.some((source) => source.url.includes('planalto.gov.br')));
    assert.ok(laborPage.sources.some((source) => source.url.includes('tst.jus.br')));
  });

  it('usa exclusivamente o banner oficial local e canais centralizados', () => {
    assert.equal(laborPage.image.src, '/images/banners/direito-trabalhista.webp');
    assert.match(laborPage.image.caption, /oficial/i);
    assert.equal(siteConfig.legalAreas.find((area) => area.key === 'labor')?.route, '/servicos/trabalhista');
  });

  it('associa imagens autorais e subtítulos editoriais aos três blocos principais', () => {
    assert.deepEqual(laborPage.sections.map((section) => section.eyebrow), [
      'Análise Profissional do Caso Concreto',
      'Atuação Especializada',
      'Importância da Produção de Prova Antecipada',
    ]);
    assert.equal(laborPage.sections.filter((section) => section.image).length, 3);
    assert.ok(laborPage.sections.every((section) => section.image?.src.startsWith('/images/legal/')));
  });

  it('registra a rota piloto e preserva as rotas administrativas', () => {
    const app = fs.readFileSync(path.join(root, 'client/src/App.tsx'), 'utf8');
    assert.match(app, /path="\/servicos\/trabalhista"/);
    assert.match(app, /path="\/servicos\/bancario"/);
    assert.match(app, /path="\/servicos\/familia"/);
    assert.match(app, /path="\/servicos\/consumidor"/);
    assert.match(app, /path="\/servicos\/previdenciario"/);
    assert.match(app, /path="\/auth"/);
    assert.match(app, /path="\/admin"/);
    assert.match(app, /path="\/privacidade"/);
  });

  it('mantém a navegação local das cinco áreas jurídicas', () => {
    const header = fs.readFileSync(path.join(root, 'client/src/components/Header.tsx'), 'utf8');
    assert.match(header, /navigateToService/);
    assert.match(header, /service\.route/);
    assert.match(header, /scrollToSection\(service\.internalSection\)/);
    assert.equal(siteConfig.legalAreas.filter((area) => area.route).map((area) => area.key).join(','), 'banking,labor,family,consumer,previdenciario');
  });

  it('implementa as quatro páginas adicionais com o template e ativos locais', () => {
    const pages = [bankingPage, familyPage, consumerPage, previdenciarioPage];

    for (const page of pages) {
      assert.equal(page.kind, 'service');
      assert.match(page.slug, /^servicos\/(bancario|familia|consumidor|previdenciario)$/);
      assert.match(page.image.src, /\/images\/banners\/(direito-bancario|direito-familia|direito-consumidor|direito-previdenciario)\.webp$/);
      assert.equal(page.sections.length, 3);
      assert.equal(page.sections.filter((section) => section.image).length, 3);
      assert.equal(page.faq.length, 4);
      assert.equal(page.sources.length, 4);
      assert.ok(page.sections.every((section) => section.image?.src.startsWith('/images/legal/')));
      assert.ok(page.seo.canonicalPath === `/${page.slug}`);
    }
  });

  it('mantém imagens autorais 3:2 e marcação da origem dos novos ativos', () => {
    const assetDirectory = path.join(root, 'client/public/images/legal');
    for (const area of ['bancario', 'familia', 'consumidor', 'previdenciario']) {
      const assets = fs.readdirSync(assetDirectory).filter((file) => file.startsWith(`${area}-`) && file.endsWith('.webp'));
      assert.equal(assets.length, 3, `ativos ausentes para ${area}`);
      for (const asset of assets) {
        assert.strictEqual(fs.existsSync(path.join(assetDirectory, asset)), true);
      }
    }

    const documentation = fs.readFileSync(path.join(root, 'docs/S6-C3-imagens-autorais.md'), 'utf8');
    assert.match(documentation, /geração nativa/i);
    assert.match(documentation, /marca d[’']água/i);
    assert.match(documentation, /1200 × 800/);

    const banners = fs.readdirSync(path.join(root, 'client/public/images/banners')).filter((file) => file.endsWith('.webp'));
    assert.equal(banners.length, 5);
    assert.equal(fs.readdirSync(assetDirectory).filter((file) => file.endsWith('.webp')).length, 15);
  });

  it('registra a área previdenciária no rodapé e a pendência da S6-D', () => {
    const footer = fs.readFileSync(path.join(root, 'client/src/components/Footer.tsx'), 'utf8');
    const pending = fs.readFileSync(path.join(root, 'docs/S6-D-pendencias-editoriais.md'), 'utf8');
    assert.match(footer, /Direito Previdenciário/);
    assert.match(pending, /BPC\/LOAS para pessoas autistas/);
    assert.match(pending, /NJhnkTifh4PVWxuMzEhT/);
    assert.match(pending, /Firestore.*preservado/i);
  });

  it('roteia os dois artigos históricos sem alterar o Firestore', () => {
    assert.deepEqual(bankingPage.relatedArticleIds, [historicalArticleEditorialMap.bankingIllegalBlock]);
    assert.deepEqual(familyPage.excludedRelatedArticleIds, [historicalArticleEditorialMap.bpcAutisticBenefit]);
    assert.deepEqual(previdenciarioPage.relatedArticleIds, [historicalArticleEditorialMap.bpcAutisticBenefit]);
    assert.equal(previdenciarioPage.relatedArticleCategory, 'Direito Previdenciário');
    assert.match(previdenciarioPage.sections[1].bullets?.join(' ') ?? '', /BPC\/LOAS/);
  });

  it('mantém o layout híbrido isolado e o componente de artigos relacionados', () => {
    const layout = fs.readFileSync(path.join(root, 'client/src/components/legal/LegalPageLayout.tsx'), 'utf8');
    const stylesheet = fs.readFileSync(path.join(root, 'client/src/components/legal/legal-page.css'), 'utf8');
    const related = fs.readFileSync(path.join(root, 'client/src/components/legal/RelatedArticles.tsx'), 'utf8');

    assert.match(layout, /LegalPageLayout/);
    assert.match(layout, /RelatedArticles/);
    assert.match(layout, /meta\[name="description"\]/);
    assert.match(stylesheet, /\.legal-page/);
    assert.match(stylesheet, /#faf9f6/);
    assert.match(stylesheet, /#efeae2/);
    assert.match(stylesheet, /#292929/);
    assert.match(related, /getArticles/);
    assert.match(layout, /SourceIcon/);
    assert.match(stylesheet, /legal-page__split/);
    assert.match(stylesheet, /legal-page__source-icon/);
    assert.doesNotMatch(layout, />Conteúdos relacionados</);
    assert.match(related, /Novo artigo em breve/);
    assert.doesNotMatch(layout, /slug permanente|registro histórico/i);
    assert.doesNotMatch(related, /slug permanente|registro histórico/i);
  });
});

test('S6-C1 — o teste da página piloto é executável pelo Node test runner', () => {
  assert.ok(true);
});
