import { Button } from "@/components/ui/button";
import { Check, MessageCircle, Scale, Shield, Users, Home } from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";

const Rights = () => {
  const rights = [
    {
      icon: Shield,
      title: "Situações Comuns no Dia a Dia",
      description:
        "Bloqueios bancários, relações de trabalho, questões de consumo e temas familiares podem exigir análise das circunstâncias e da legislação aplicável.",
      examples: ["Penhora incorreta", "Demissão irregular", "Cobrança abusiva", "Pensão alimentícia"],
    },
    {
      icon: Users,
      title: "Proteção Legal ao Consumidor e Trabalhador",
      description:
        "A legislação estabelece direitos nas relações de consumo e de trabalho. Conheça as regras aplicáveis à sua situação.",
      examples: ["CDC - Código de Defesa", "CLT - Direitos Trabalhistas", "Assédio no trabalho", "Produtos defeituosos"],
    },
    {
      icon: Home,
      title: "Medidas Legais em Casos Familiares",
      description:
        "Questões familiares delicadas requerem atenção cuidadosa às circunstâncias e aos interesses das pessoas envolvidas.",
      examples: ["Guarda compartilhada", "Pensão alimentícia", "BPC para autistas", "União estável"],
    },
    {
      icon: Scale,
      title: "A Importância da Assessoria Jurídica",
      description:
        "A orientação de um advogado pode contribuir para compreender direitos, deveres e alternativas jurídicas em cada situação.",
      examples: ["Análise do caso", "Orientação jurídica", "Esclarecimento de dúvidas", "Acompanhamento do caso"],
    },
  ];

  const scrollToContact = () => {
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="rights" className="section-y scroll-mt-24">
      <div className="container">
        <header className="mx-auto mb-14 max-w-3xl text-center lg:mb-20">
          <p className="eyebrow mb-4">Informação jurídica</p>
          <h2 className="text-3xl text-foreground sm:text-4xl lg:text-5xl">
            Entenda seus <span className="text-primary">direitos</span>
          </h2>
          <div className="rule-gold mx-auto mt-6" />
          <p className="mt-6 text-base text-muted-foreground lg:text-lg">
            Conteúdo informativo para compreender situações jurídicas e identificar quando buscar orientação
            profissional.
          </p>
        </header>

        <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
          {rights.map(({ icon: Icon, title, description, examples }) => (
            <article
              key={title}
              className="group flex h-full flex-col rounded-lg border border-border bg-card p-6 shadow-sm transition-all duration-300 ease-institutional hover:border-border-strong hover:shadow-md lg:p-8"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-primary/10 transition-colors duration-300 ease-institutional group-hover:bg-primary/20">
                  <Icon className="h-5 w-5 text-primary" />
                </span>
                <h3 className="font-display text-xl font-semibold leading-snug text-card-foreground">
                  {title}
                </h3>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{description}</p>

              <div className="mt-6 border-t border-border pt-5">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Exemplos de situações
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {examples.map((example) => (
                    <li key={example} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{example}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-16 rounded-lg border border-border-strong bg-card p-8 text-center shadow-md lg:mt-20 lg:p-12">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm border border-border-strong bg-primary/10">
            <Scale className="h-5 w-5 text-primary" />
          </span>
          <h3 className="mt-6 font-display text-2xl font-semibold text-foreground lg:text-3xl">
            Informação para sua decisão
          </h3>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground lg:text-base">
            A orientação jurídica pode ajudar a compreender documentos, alternativas e próximos passos antes de
            uma decisão.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={scrollToContact}>
              Fale com o escritório
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => window.open(siteConfig.channels.automated.url, "_blank", "noopener,noreferrer")}
            >
              <MessageCircle className="h-4 w-4" />
              Atendimento automatizado ({siteConfig.channels.automated.providerName})
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Rights;
