import { BookOpen, Heart, Shield, Target } from "lucide-react";

const Experience = () => {
  const highlights = [
    {
      icon: Heart,
      title: "Atendimento Técnico e Humanizado",
      description:
        "Combinamos excelência jurídica com cuidado pessoal, tratando cada cliente com respeito e dedicação.",
    },
    {
      icon: BookOpen,
      title: "Constante Atualização Jurídica",
      description:
        "Acompanhamos mudanças legislativas e entendimentos jurídicos relevantes para orientar cada atendimento.",
    },
    {
      icon: Target,
      title: "Atuação em diferentes áreas",
      description:
        "O escritório reúne informações e experiência em áreas jurídicas relacionadas ao cotidiano de pessoas e empresas.",
    },
    {
      icon: Shield,
      title: "Compromisso com Ética e Clareza",
      description:
        "A comunicação busca ser clara sobre as informações disponíveis e os próximos passos de cada atendimento.",
    },
  ];

  const stats = [
    {
      value: "20+",
      label: "Anos de atuação",
      detail: "Experiência jurídica informada pelo escritório",
    },
    {
      value: "Presencial",
      label: "Atendimento em Pirassununga",
      detail: "Com possibilidade de atendimento online",
    },
    {
      value: "Nacional",
      label: "Âmbito de atendimento",
      detail: "Atendimento presencial e online em âmbito nacional",
    },
  ];

  return (
    <section id="about" className="section-y scroll-mt-24 border-y border-border bg-card/40">
      <div className="container">
        <header className="mx-auto mb-14 max-w-3xl text-center lg:mb-20">
          <p className="eyebrow mb-4">O escritório</p>
          <h2 className="text-3xl text-foreground sm:text-4xl lg:text-5xl">
            Experiência <span className="text-primary">profissional</span>
          </h2>
          <div className="rule-gold mx-auto mt-6" />
          <p className="mt-6 text-base text-muted-foreground lg:text-lg">
            Mais de 20 anos de atuação jurídica, com atendimento presencial em Pirassununga/SP e atendimento
            online em âmbito nacional.
          </p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="group relative flex h-full flex-col gap-4 rounded-lg border border-border bg-card p-6 shadow-sm transition-all duration-300 ease-institutional hover:-translate-y-1 hover:border-border-strong hover:shadow-md"
            >
              <span
                aria-hidden="true"
                className="absolute left-6 top-0 h-px w-10 -translate-y-px bg-primary/0 transition-colors duration-300 ease-institutional group-hover:bg-primary"
              />
              <span className="flex h-11 w-11 items-center justify-center rounded-sm border border-border-strong bg-primary/10 transition-colors duration-300 ease-institutional group-hover:bg-primary/20">
                <Icon className="h-5 w-5 text-primary" />
              </span>
              <h3 className="font-display text-xl font-semibold leading-snug text-card-foreground">
                {title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>

        <div className="mt-16 grid gap-8 rounded-lg border border-border bg-card p-8 shadow-md lg:mt-20 lg:grid-cols-3 lg:p-12">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={[
                "space-y-2 text-center lg:text-left",
                index > 0 ? "border-t border-border pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0" : "",
              ].join(" ")}
            >
              <p className="font-display text-4xl font-semibold text-primary lg:text-5xl">{stat.value}</p>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                {stat.label}
              </p>
              <p className="text-sm text-muted-foreground">{stat.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
