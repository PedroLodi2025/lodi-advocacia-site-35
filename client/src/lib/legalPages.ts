export interface LegalPageSection {
  heading: string;
  eyebrow?: string;
  paragraphs: string[];
  bullets?: string[];
  image?: {
    src: string;
    alt: string;
  };
}

export interface LegalPageFaq {
  question: string;
  answer: string;
}

export interface LegalPageSource {
  label: string;
  url: string;
  kind?: 'government' | 'court' | 'document';
  icon?: string;
}

export interface LegalPageModel {
  slug: string;
  kind: 'service' | 'topic';
  parentService?: string;
  title: string;
  eyebrow: string;
  summary: string;
  image: {
    src: string;
    alt: string;
    caption: string;
  };
  sections: LegalPageSection[];
  faq: LegalPageFaq[];
  relatedArticleCategory?: string;
  relatedArticleIds?: string[];
  excludedRelatedArticleIds?: string[];
  sources: LegalPageSource[];
  seo: {
    title: string;
    description: string;
    canonicalPath: string;
  };
}

/**
 * Local editorial routing for historical documents whose legacy Firestore
 * category does not yet express the public page where they belong.
 * Firestore records remain untouched.
 */
export const historicalArticleEditorialMap = {
  bankingIllegalBlock: 'vtkob30AbR7ZSAO8wqBm',
  bpcAutisticBenefit: 'NJhnkTifh4PVWxuMzEhT',
} as const;

/**
 * Página piloto da S6-C1. A imagem é um ativo institucional local autorizado
 * pelo proprietário para a página piloto da S6-C2.
 */
export const laborPage: LegalPageModel = {
  slug: 'servicos/trabalhista',
  kind: 'service',
  title: 'Direito do Trabalho',
  eyebrow: 'Atuação trabalhista',
  summary:
    'Informação jurídica clara sobre relações de trabalho, direitos e documentos que podem ajudar na análise de cada situação concreta.',
  image: {
    src: '/images/banners/direito-trabalhista.webp',
    alt: 'Banner oficial de Direito do Trabalho com a representação da Justiça e a Carteira de Trabalho Digital',
    caption: 'Banner institucional oficial de Direito do Trabalho, fornecido e aprovado pelo proprietário.',
  },
  sections: [
    {
      eyebrow: 'Análise Profissional do Caso Concreto',
      heading: 'Atuação trabalhista com análise do caso concreto',
      image: {
        src: '/images/legal/analise-documentos.webp',
        alt: 'Profissionais analisando juntos um documento em uma mesa de trabalho',
      },
      paragraphs: [
        'As relações de trabalho envolvem contrato, rotina, documentos, normas coletivas e circunstâncias que podem mudar a análise jurídica. A orientação inicial deve considerar o conjunto dos fatos, sem concluir pela existência de um direito antes da avaliação individual.',
        'A Lodi Advocacia apresenta informações gerais sobre temas trabalhistas e os possíveis próximos passos para organizar documentos e esclarecer uma situação. O atendimento não substitui a análise profissional do caso concreto.',
      ],
    },
    {
      eyebrow: 'Atuação Especializada',
      heading: 'Principais áreas de atuação',
      image: {
        src: '/images/legal/atuacao-equipe.webp',
        alt: 'Profissionais em uma reunião de trabalho analisando documentos',
      },
      paragraphs: [
        'A página reúne temas recorrentes das relações de trabalho, sempre com linguagem informativa e sem promessa de resultado:',
      ],
      bullets: [
        'Assédio moral e situações de constrangimento no ambiente de trabalho;',
        'Verbas rescisórias e modalidades de encerramento do contrato;',
        'Jornada de trabalho, controle de horários e horas extras;',
        'Reconhecimento de vínculo empregatício e análise dos elementos da relação de trabalho;',
        'Outros direitos decorrentes do contrato, da legislação e das normas coletivas aplicáveis.',
      ],
    },
    {
      eyebrow: 'Importância da Produção de Prova Antecipada',
      heading: 'Informações que podem ajudar na análise',
      image: {
        src: '/images/legal/producao-prova.webp',
        alt: 'Documentos organizados em uma mesa para análise cuidadosa de uma situação profissional',
      },
      paragraphs: [
        'Conforme a situação, contratos, registros de jornada, recibos, comunicações, documentos de rescisão e outros elementos da rotina profissional podem ajudar a reconstruir os fatos. A utilidade de cada documento depende do contexto e da forma como foi produzido.',
        'Antes de compartilhar informações sensíveis, utilize os canais de contato do escritório e evite publicar dados pessoais ou documentos em espaços abertos.',
      ],
    },
  ],
  faq: [
    {
      question: 'Toda cobrança ou conflito no trabalho configura assédio moral?',
      answer:
        'Não necessariamente. A caracterização depende do contexto, da forma, da repetição ou da gravidade das condutas e dos demais elementos do caso. Humilhações, constrangimentos e exposições indevidas devem ser analisados com cuidado, sem conclusão automática.',
    },
    {
      question: 'Quais documentos podem ser úteis em uma análise trabalhista?',
      answer:
        'Contratos, holerites, registros de ponto, mensagens, comunicações internas, documentos de rescisão e informações sobre testemunhas podem ajudar, conforme o caso. A reunião de documentos não garante um resultado e deve respeitar a privacidade de terceiros.',
    },
    {
      question: 'Horas extras são devidas em toda situação de trabalho além do horário?',
      answer:
        'A resposta depende do regime de jornada, do controle de horários, de acordos ou convenções coletivas e de outras circunstâncias previstas na legislação. A existência e o cálculo de eventual direito exigem análise individual.',
    },
    {
      question: 'O reconhecimento de vínculo depende apenas do nome dado ao contrato?',
      answer:
        'A análise considera a realidade da prestação de serviços e os elementos documentais e fáticos da relação. O nome utilizado pelas partes é apenas um dos elementos que podem ser avaliados.',
    },
  ],
  relatedArticleCategory: 'Direito do Trabalho',
  sources: [
    {
      label: 'Consolidação das Leis do Trabalho — Planalto',
      url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm',
      kind: 'government',
      icon: '/images/legal/sources/planalto-leis.webp',
    },
    {
      label: 'Cartilha de Prevenção ao Assédio Moral e Sexual — TST',
      url: 'https://www.tst.jus.br/documents/10157/26144164/Campanha%2Bass%C3%A9dio%2Bmoral%2Be%2Bsexual%2B-%2Ba5%2B-%2B12092022.pdf',
      kind: 'court',
      icon: '/images/legal/sources/tst-assedio.webp',
    },
    {
      label: 'Direitos das trabalhadoras e dos trabalhadores — MTE',
      url: 'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/trabalho-sustentavel/trabalhadores-e-trabalhadoras',
      kind: 'government',
      icon: '/images/legal/sources/mte-direitos.webp',
    },
    {
      label: 'Prevenção e combate à discriminação e ao assédio — MTE',
      url: 'https://www.gov.br/trabalho-e-emprego/pt-br/servicos/mte/prevencao-e-combate-a-discriminacao-e-assedio-no-trabalho',
      kind: 'government',
      icon: '/images/legal/sources/mte-prevencao.webp',
    },
  ],
  seo: {
    title: 'Direito do Trabalho em Pirassununga | Lodi Advocacia',
    description:
      'Informações jurídicas sobre relações de trabalho, assédio moral, verbas rescisórias, jornada e vínculo empregatício, com atendimento em Pirassununga e online.',
    canonicalPath: '/servicos/trabalhista',
  },
};

export const bankingPage: LegalPageModel = {
  slug: 'servicos/bancario',
  kind: 'service',
  title: 'Direito Bancário',
  eyebrow: 'Atuação bancária',
  summary:
    'Informação jurídica clara sobre bloqueios, contratos bancários, financiamentos, fraudes e cobranças, sempre com análise individual da situação.',
  image: {
    src: '/images/banners/direito-bancario.webp',
    alt: 'Banner oficial de Direito Bancário com composição institucional em preto e dourado',
    caption: 'Banner institucional oficial de Direito Bancário, fornecido e aprovado pelo proprietário.',
  },
  sections: [
    {
      eyebrow: 'Análise Profissional do Caso Concreto',
      heading: 'Relações bancárias exigem leitura do caso concreto',
      image: {
        src: '/images/legal/bancario-analise-caso.webp',
        alt: 'Documentos financeiros, calculadora e telefone organizados para análise de uma relação bancária',
      },
      paragraphs: [
        'Contratos bancários, extratos, notificações e movimentações financeiras podem formar um conjunto complexo. A compreensão da situação depende da origem da obrigação, do histórico da relação e dos documentos disponíveis.',
        'As informações desta página são gerais e não permitem concluir, sem avaliação individual, pela existência de abusividade, irregularidade ou direito à restituição.',
      ],
    },
    {
      eyebrow: 'Atuação Especializada',
      heading: 'Bloqueios, contratos e fraudes bancárias',
      image: {
        src: '/images/legal/bancario-atuacao.webp',
        alt: 'Pessoa analisando documentos bancários e contrato com calculadora sobre uma mesa',
      },
      paragraphs: [
        'A análise pode envolver diferentes situações da vida financeira, com atenção aos documentos, aos prazos e às circunstâncias concretas:',
      ],
      bullets: [
        'Bloqueios judiciais e penhoras de valores em contas bancárias;',
        'Impenhorabilidade de valores protegidos conforme a origem e a situação analisada;',
        'Revisão de contratos bancários, empréstimos e financiamentos;',
        'Fraudes bancárias, golpes e transações realizadas por Pix;',
        'Cobranças indevidas, tarifas e lançamentos não reconhecidos;',
        'Organização de documentos para negociação ou avaliação de medidas cabíveis.',
      ],
    },
    {
      eyebrow: 'Importância da Produção de Prova Antecipada',
      heading: 'Documentos que podem ajudar na análise',
      image: {
        src: '/images/legal/bancario-producao-prova.webp',
        alt: 'Telefone, registros financeiros, envelope e dispositivo de armazenamento organizados como documentação de uma questão bancária',
      },
      paragraphs: [
        'Contratos, extratos completos, comprovantes, mensagens, protocolos de atendimento e registros de transações podem ajudar a reconstruir a sequência dos fatos. A utilidade de cada documento depende do contexto e da forma como foi obtido.',
        'Em situações de fraude ou golpe, preserve os comprovantes e comunique rapidamente a instituição financeira pelos canais oficiais. Evite compartilhar dados bancários e documentos pessoais em espaços abertos.',
      ],
    },
  ],
  faq: [
    {
      question: 'Toda penhora ou bloqueio em conta bancária é indevido?',
      answer:
        'Não. A regularidade depende do processo, da ordem judicial, da origem dos valores, dos limites da medida e de outras circunstâncias. A análise exige acesso aos documentos e ao histórico do caso.',
    },
    {
      question: 'Quais valores podem ter proteção contra penhora?',
      answer:
        'A proteção depende da origem do valor, da natureza da obrigação e das circunstâncias previstas na legislação e interpretadas pelos tribunais. Não é possível concluir apenas pelo saldo ou pelo nome da conta.',
    },
    {
      question: 'Um contrato bancário pode ser revisado?',
      answer:
        'A possibilidade depende do contrato, da forma de contratação, dos encargos, dos pagamentos realizados e de outros elementos. A simples insatisfação com o valor da parcela não comprova, por si só, uma irregularidade.',
    },
    {
      question: 'O que fazer depois de um golpe envolvendo Pix?',
      answer:
        'Entre em contato imediatamente com a instituição financeira, utilize o canal de contestação disponível, preserve os comprovantes e avalie o registro da ocorrência. O mecanismo de devolução depende da análise da fraude e não garante recuperação dos valores.',
    },
  ],
  relatedArticleCategory: 'Direito Bancário',
  relatedArticleIds: [historicalArticleEditorialMap.bankingIllegalBlock],
  sources: [
    {
      label: 'Código de Processo Civil — Planalto',
      url: 'https://planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105compilada.htm',
      kind: 'government',
    },
    {
      label: 'Segurança no Pix — Banco Central',
      url: 'https://www.bcb.gov.br/estabilidadefinanceira/pix-seguranca',
      kind: 'government',
    },
    {
      label: 'Contrato bancário — precedentes do STJ',
      url: 'https://processo.stj.jus.br/SCON/recrep/toc.jsp?materia=%27BANCARIO%27.MAT.',
      kind: 'court',
    },
    {
      label: 'Código de Defesa do Consumidor — Planalto',
      url: 'https://planalto.gov.br/ccivil_03/leis/l8078compilado.htm',
      kind: 'government',
    },
  ],
  seo: {
    title: 'Direito Bancário em Pirassununga | Lodi Advocacia',
    description:
      'Informações jurídicas sobre bloqueios, penhoras, contratos bancários, financiamentos, fraudes, Pix e cobranças indevidas, com atendimento em Pirassununga e online.',
    canonicalPath: '/servicos/bancario',
  },
};

export const familyPage: LegalPageModel = {
  slug: 'servicos/familia',
  kind: 'service',
  title: 'Direito de Família',
  eyebrow: 'Relações familiares',
  summary:
    'Informação jurídica clara sobre divórcio, união estável, guarda, convivência, alimentos, partilha e outras questões familiares.',
  image: {
    src: '/images/banners/direito-familia.webp',
    alt: 'Banner oficial de Direito de Família com composição institucional em preto e dourado',
    caption: 'Banner institucional oficial de Direito de Família, fornecido e aprovado pelo proprietário.',
  },
  sections: [
    {
      eyebrow: 'Análise Profissional do Caso Concreto',
      heading: 'Questões familiares pedem análise cuidadosa do contexto',
      image: {
        src: '/images/legal/familia-analise-caso.webp',
        alt: 'Documentos civis, calendário e alianças organizados para análise de uma situação familiar',
      },
      paragraphs: [
        'As decisões relacionadas à família envolvem histórias pessoais, vínculos, patrimônio, responsabilidades e, muitas vezes, interesses de crianças e adolescentes. A orientação deve considerar o contexto completo e a proteção das pessoas envolvidas.',
        'O conteúdo desta página é informativo. A existência de um direito, a medida adequada e a melhor forma de formalização dependem da análise individual dos fatos e dos documentos.',
      ],
    },
    {
      eyebrow: 'Atuação Especializada',
      heading: 'Divórcio, guarda, convivência e alimentos',
      image: {
        src: '/images/legal/familia-atuacao.webp',
        alt: 'Duas pessoas em conversa reservada com documentos sobre uma mesa de atendimento',
      },
      paragraphs: [
        'Entre os temas que podem fazer parte de uma avaliação jurídica familiar estão:',
      ],
      bullets: [
        'Divórcio e dissolução de união estável;',
        'Guarda de filhos e regulamentação da convivência;',
        'Fixação, revisão e cumprimento de obrigações alimentares;',
        'Partilha de bens e definição dos efeitos patrimoniais da relação;',
        'Organização de acordos e cumprimento de obrigações familiares;',
        'Medidas necessárias para preservar direitos e reduzir conflitos.',
      ],
    },
    {
      eyebrow: 'Importância da Produção de Prova Antecipada',
      heading: 'Documentos que ajudam a organizar a situação',
      image: {
        src: '/images/legal/familia-producao-prova.webp',
        alt: 'Calendário, pasta de documentos, chaves e canetas organizados sobre uma mesa clara',
      },
      paragraphs: [
        'Certidões, comprovantes de renda, despesas, documentos patrimoniais, registros de comunicação e informações sobre a rotina podem ajudar a compreender a situação. A seleção deve respeitar a privacidade das pessoas envolvidas.',
        'Antes de compartilhar documentos ou imagens, organize os arquivos e utilize canais de contato reservados. A documentação deve ser avaliada conforme sua origem, integridade e relação com os fatos.',
      ],
    },
  ],
  faq: [
    {
      question: 'É possível realizar um divórcio consensual?',
      answer:
        'Em determinadas situações, o divórcio pode ser consensual e seguir a via adequada ao caso. A existência de filhos menores, a necessidade de resolver alimentos, guarda ou partilha e outros fatores influenciam a forma de formalização.',
    },
    {
      question: 'Como são analisadas guarda e convivência?',
      answer:
        'A análise deve considerar o melhor interesse da criança ou do adolescente, a rotina, as condições concretas e a capacidade de cooperação dos responsáveis. Não há resposta automática aplicável a todas as famílias.',
    },
    {
      question: 'Como são definidos os alimentos?',
      answer:
        'A definição considera as necessidades de quem recebe, as possibilidades de quem paga e as circunstâncias do caso, além de documentos que permitam compreender despesas e rendimentos.',
    },
    {
      question: 'Mensagens e documentos podem ser úteis?',
      answer:
        'Podem ajudar a esclarecer fatos, desde que sua origem e integridade possam ser avaliadas. Preserve os arquivos sem edições e evite divulgar informações pessoais de crianças ou terceiros.',
    },
  ],
  relatedArticleCategory: 'Direito de Família',
  excludedRelatedArticleIds: [historicalArticleEditorialMap.bpcAutisticBenefit],
  sources: [
    {
      label: 'Código Civil — Planalto',
      url: 'https://planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm',
      kind: 'government',
    },
    {
      label: 'Cartilha do Divórcio — CNJ',
      url: 'https://www.cnj.jus.br/wp-content/uploads/conteudo/destaques/arquivo/2015/04/456de3f0e6b9bddfea68e572bd0d50a0.pdf',
      kind: 'court',
    },
    {
      label: 'Ato normativo sobre divórcio e família — CNJ',
      url: 'https://atos.cnj.jus.br/atos/detalhar/179',
      kind: 'court',
    },
    {
      label: 'Estatuto da Criança e do Adolescente — Planalto',
      url: 'https://www.planalto.gov.br/ccivil_03/leis/l8069.htm',
      kind: 'government',
    },
  ],
  seo: {
    title: 'Direito de Família em Pirassununga | Lodi Advocacia',
    description:
      'Informações jurídicas sobre divórcio, união estável, guarda, convivência, alimentos e partilha de bens, com atendimento em Pirassununga e online.',
    canonicalPath: '/servicos/familia',
  },
};

export const consumerPage: LegalPageModel = {
  slug: 'servicos/consumidor',
  kind: 'service',
  title: 'Direito do Consumidor',
  eyebrow: 'Relações de consumo',
  summary:
    'Informação jurídica clara sobre contratos, financiamentos, cobranças, produtos, serviços, negativação e responsabilidade dos fornecedores.',
  image: {
    src: '/images/banners/direito-consumidor.webp',
    alt: 'Banner oficial de Direito do Consumidor com composição institucional em preto e dourado',
    caption: 'Banner institucional oficial de Direito do Consumidor, fornecido e aprovado pelo proprietário.',
  },
  sections: [
    {
      eyebrow: 'Análise Profissional do Caso Concreto',
      heading: 'Relações de consumo exigem atenção aos documentos',
      image: {
        src: '/images/legal/consumidor-analise-caso.webp',
        alt: 'Contrato, calculadora e documentos organizados para análise de uma relação de consumo',
      },
      paragraphs: [
        'Uma relação de consumo pode envolver contrato, oferta, comprovantes, protocolos, pagamentos e comunicações entre consumidor e fornecedor. A análise precisa considerar o produto ou serviço, a sequência dos fatos e a documentação disponível.',
        'A informação apresentada é geral e não permite concluir automaticamente pela existência de falha, dano ou dever de indenizar. Cada situação deve ser examinada em seu contexto.',
      ],
    },
    {
      eyebrow: 'Atuação Especializada',
      heading: 'Contratos, cobranças e responsabilidade dos fornecedores',
      image: {
        src: '/images/legal/consumidor-atuacao.webp',
        alt: 'Caixa de produto, telefone e recibos organizados para documentar uma questão de consumo',
      },
      paragraphs: [
        'A avaliação pode abranger temas recorrentes das relações de consumo, sempre sem promessa de resultado:',
      ],
      bullets: [
        'Revisão de financiamentos e análise de cláusulas contratuais;',
        'Cobranças indevidas e pagamentos não reconhecidos;',
        'Cláusulas contratuais abusivas e informações insuficientes;',
        'Vícios ou falhas de produtos e serviços;',
        'Negativação indevida e registros que precisam ser conferidos;',
        'Responsabilidade dos fornecedores conforme os fatos e a legislação aplicável.',
      ],
    },
    {
      eyebrow: 'Importância da Produção de Prova Antecipada',
      heading: 'Informações e documentos que podem ajudar',
      image: {
        src: '/images/legal/consumidor-producao-prova.webp',
        alt: 'Produto, recibo, telefone e documentos organizados para registrar uma questão de consumo',
      },
      paragraphs: [
        'Notas fiscais, contratos, anúncios, comprovantes, fotografias, protocolos de atendimento e mensagens podem ajudar a reconstruir a relação e o problema comunicado. Preserve os arquivos originais e registre datas e canais utilizados.',
        'Antes de compartilhar dados pessoais, oculte informações que não sejam necessárias e utilize os canais reservados de contato. A documentação deve ser analisada de acordo com sua autenticidade e pertinência.',
      ],
    },
  ],
  faq: [
    {
      question: 'Toda cobrança indevida gera indenização?',
      answer:
        'Não necessariamente. É preciso verificar a origem da cobrança, a conduta do fornecedor, os pagamentos realizados, os registros de atendimento e os efeitos concretos da situação.',
    },
    {
      question: 'Um financiamento pode ser revisado?',
      answer:
        'A possibilidade depende do contrato, da operação, dos encargos, da forma de contratação e dos pagamentos realizados. Uma diferença entre parcelas ou expectativa financeira não demonstra, sozinha, abusividade.',
    },
    {
      question: 'O que fazer diante de uma negativação que não reconheço?',
      answer:
        'Confira a origem do registro, reúna os documentos, solicite informações pelos canais do fornecedor e preserve os protocolos. A medida adequada depende da existência da dívida e das circunstâncias da inscrição.',
    },
    {
      question: 'O fornecedor deve reparar todo problema em produto ou serviço?',
      answer:
        'A resposta depende do tipo de problema, do prazo, da tentativa de solução, do contrato e dos demais elementos previstos na legislação. Guarde a nota fiscal, os protocolos e os registros do defeito ou falha.',
    },
  ],
  relatedArticleCategory: 'Direito do Consumidor',
  sources: [
    {
      label: 'Código de Defesa do Consumidor — Planalto',
      url: 'https://planalto.gov.br/ccivil_03/leis/l8078compilado.htm',
      kind: 'government',
    },
    {
      label: 'SENACON — Ministério da Justiça',
      url: 'https://www.gov.br/mj/pt-br/assuntos/seus-direitos/consumidor/banco-nacional-de-decisoes-administrativas/senacon',
      kind: 'government',
    },
    {
      label: 'Jurisprudência do consumidor — STJ',
      url: 'https://processo.stj.jus.br/SCON/pesquisar.jsp?O=RR&b=ACOR&p=true&preConsultaPP=3222%2F0&thesaurus=JURIDICO&tp=T',
      kind: 'court',
    },
    {
      label: 'Portal do consumidor — Ministério da Justiça',
      url: 'https://www.gov.br/mj/pt-br/assuntos/seus-direitos/consumidor',
      kind: 'government',
    },
  ],
  seo: {
    title: 'Direito do Consumidor em Pirassununga | Lodi Advocacia',
    description:
      'Informações jurídicas sobre contratos, financiamentos, cobranças indevidas, produtos, serviços, negativação e responsabilidade dos fornecedores, com atendimento em Pirassununga e online.',
    canonicalPath: '/servicos/consumidor',
  },
};

export const previdenciarioPage: LegalPageModel = {
  slug: 'servicos/previdenciario',
  kind: 'service',
  title: 'Direito Previdenciário',
  eyebrow: 'Proteção previdenciária e assistencial',
  summary:
    'Informação jurídica clara sobre benefícios previdenciários, incapacidade, pensão por morte e proteção assistencial, sempre com análise individual da situação.',
  image: {
    src: '/images/banners/direito-previdenciario.webp',
    alt: 'Banner de Direito Previdenciário com a representação da Justiça e proteção social para pessoas idosas',
    caption: 'Banner institucional autoral, criado para esta página com referência visual da Themis aprovada pelo proprietário.',
  },
  sections: [
    {
      eyebrow: 'Análise Profissional do Caso Concreto',
      heading: 'Benefícios exigem análise do histórico e da realidade concreta',
      image: {
        src: '/images/legal/previdenciario-analise-caso.webp',
        alt: 'Pessoa organizando documentos de contribuição e benefícios para análise previdenciária',
      },
      paragraphs: [
        'A análise de um benefício pode envolver histórico contributivo, registros do CNIS, vínculos de trabalho, condições pessoais, documentos médicos e requisitos próprios de cada prestação. A avaliação depende da combinação desses elementos e das regras aplicáveis ao caso.',
        'As informações desta página são gerais e não permitem concluir automaticamente pela existência de um direito ou pela possibilidade de concessão. O atendimento deve considerar os fatos, os documentos disponíveis e a situação individual.',
      ],
    },
    {
      eyebrow: 'Atuação Especializada',
      heading: 'Aposentadorias, benefícios e proteção assistencial',
      image: {
        src: '/images/legal/previdenciario-atuacao.webp',
        alt: 'Pessoa em atendimento organizando documentos sobre aposentadoria e proteção social',
      },
      paragraphs: [
        'A orientação pode abranger diferentes benefícios e situações, respeitando a distinção entre prestações contributivas e assistenciais:',
      ],
      bullets: [
        'Aposentadorias e requisitos relacionados ao histórico contributivo;',
        'Benefícios por incapacidade e documentação médica pertinente;',
        'Pensão por morte e análise da condição dos dependentes;',
        'Revisão de benefícios e conferência dos períodos considerados;',
        'BPC/LOAS, que é benefício assistencial e não aposentadoria;',
        'BPC para pessoas autistas, conforme os critérios legais e a avaliação da situação concreta;',
        'Indeferimentos administrativos e avaliação das medidas cabíveis, sem promessa de resultado.',
      ],
    },
    {
      eyebrow: 'Importância da Produção de Prova Antecipada',
      heading: 'Documentos que ajudam na avaliação do benefício',
      image: {
        src: '/images/legal/previdenciario-producao-prova.webp',
        alt: 'Documentos pessoais, carteira de trabalho e registros organizados para avaliação de benefício',
      },
      paragraphs: [
        'Extrato do CNIS, carteira de trabalho, comprovantes de contribuição, documentos médicos, avaliações, CadÚnico, comprovantes de renda e decisões administrativas podem ajudar a reconstruir a situação. A utilidade de cada documento depende da origem, da integridade e da relação com o pedido.',
        'Antes de compartilhar informações sensíveis, organize os documentos e utilize os canais reservados do escritório. Evite publicar dados pessoais, laudos ou documentos de terceiros em espaços abertos.',
      ],
    },
  ],
  faq: [
    {
      question: 'Qual é a diferença entre BPC/LOAS e aposentadoria?',
      answer:
        'O BPC/LOAS é um benefício assistencial e não exige contribuições previdenciárias anteriores como requisito próprio, mas depende de critérios legais, avaliação da deficiência ou idade e situação socioeconômica. A aposentadoria é um benefício previdenciário ligado a requisitos contributivos e às demais condições previstas para a modalidade.',
    },
    {
      question: 'Pessoas autistas podem receber BPC/LOAS?',
      answer:
        'Pode haver direito quando a pessoa atende aos requisitos legais, inclusive a existência de impedimento de longo prazo com barreiras à participação e os critérios socioeconômicos aplicáveis. O diagnóstico de autismo, isoladamente, não gera concessão automática.',
    },
    {
      question: 'É preciso ter contribuições para todos os benefícios?',
      answer:
        'Não. Benefícios previdenciários normalmente dependem da condição de segurado, de contribuições e de outros requisitos próprios. O BPC/LOAS não exige contribuição anterior, mas possui requisitos assistenciais específicos que também precisam ser avaliados.',
    },
    {
      question: 'O que fazer diante do indeferimento de um benefício?',
      answer:
        'É importante guardar a decisão, o motivo do indeferimento, os protocolos e os documentos apresentados. A partir disso, podem ser avaliados o recurso administrativo e outras medidas cabíveis, conforme os fatos e os requisitos aplicáveis.',
    },
  ],
  relatedArticleCategory: 'Direito Previdenciário',
  relatedArticleIds: [historicalArticleEditorialMap.bpcAutisticBenefit],
  sources: [
    {
      label: 'Informações e serviços do INSS',
      url: 'https://www.gov.br/inss/pt-br',
      kind: 'government',
    },
    {
      label: 'Legislação previdenciária — Ministério da Previdência Social',
      url: 'https://www.gov.br/previdencia/pt-br/assuntos/previdencia-social/legislacao/leis',
      kind: 'government',
    },
    {
      label: 'Dúvidas frequentes sobre o BPC — MDS',
      url: 'https://www.gov.br/mds/pt-br/acoes-e-programas/beneficio-de-prestacao-continuada-bpc/duvidas-frequentes/duvidas-frequentes-1',
      kind: 'government',
    },
    {
      label: 'Lei Orgânica da Assistência Social — Planalto',
      url: 'https://planalto.gov.br/ccivil_03/leis/l8742compilado.htm',
      kind: 'government',
    },
  ],
  seo: {
    title: 'Direito Previdenciário em Pirassununga | Lodi Advocacia',
    description:
      'Informações jurídicas sobre aposentadorias, benefícios por incapacidade, pensão por morte e BPC/LOAS, com atendimento em Pirassununga e online.',
    canonicalPath: '/servicos/previdenciario',
  },
};
