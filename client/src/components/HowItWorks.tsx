import { Button } from "@/components/ui/button";
import { FileCheck, FileText, Gavel, MessageCircle, Search } from "lucide-react";

const HowItWorks = () => {
  const steps = [
    {
      icon: MessageCircle,
      number: "01",
      title: "Contato pelo Site ou WhatsApp",
      description:
        "Entre em contato conosco através do formulário do site, WhatsApp ou atendimento online para apresentar seu caso.",
    },
    {
      icon: FileText,
      number: "02",
      title: "Envio de Documentos e Informações",
      description:
        "Envie todos os documentos relevantes e informações detalhadas sobre sua situação jurídica.",
    },
    {
      icon: Search,
      number: "03",
      title: "Análise Técnica Inicial",
      description:
        "Nossa equipe realiza uma análise minuciosa do seu caso, verificando viabilidade e estratégias.",
    },
    {
      icon: FileCheck,
      number: "04",
      title: "Proposta Profissional Personalizada",
      description:
        "Apresentamos uma proposta detalhada com prazos, custos e estratégia jurídica específica para seu caso.",
    },
    {
      icon: Gavel,
      number: "05",
      title: "Início do Acompanhamento Jurídico",
      description:
        "Com sua aprovação, iniciamos o acompanhamento completo do seu processo com total transparência.",
    },
  ];

  const scrollToContact = () => {
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openChat = () => window.open("https://chatvolt.ai/@assistentelodi", "_blank", "noopener,noreferrer");

  return (
    <section className="section-y border-y border-border bg-card/40">
      <div className="container">
        <header className="mx-auto mb-14 max-w-3xl text-center lg:mb-20">
          <p className="eyebrow mb-4">Metodologia</p>
          <h2 className="text-3xl text-foreground sm:text-4xl lg:text-5xl">
            Como funciona o <span className="text-primary">atendimento</span>
          </h2>
          <div className="rule-gold mx-auto mt-6" />
          <p className="mt-6 text-base text-muted-foreground lg:text-lg">
            Um processo simples e transparente para garantir que você receba o melhor atendimento
            jurídico possível.
          </p>
        </header>

        {/* Linha do tempo — desktop */}
        <ol className="relative hidden lg:grid lg:grid-cols-5 lg:gap-6">
          <span aria-hidden="true" className="absolute left-0 right-0 top-7 h-px bg-border" />
          {steps.map(({ icon: Icon, number, title, description }) => (
            <li key={number} className="relative flex flex-col items-center text-center">
              <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-border-strong bg-card shadow-sm">
                <Icon className="h-5 w-5 text-primary" />
              </span>
              <span className="mt-4 font-display text-2xl font-semibold text-primary/70">{number}</span>
              <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-foreground">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
            </li>
          ))}
        </ol>

        {/* Linha do tempo — mobile/tablet */}
        <ol className="relative space-y-8 lg:hidden">
          <span aria-hidden="true" className="absolute bottom-6 left-6 top-6 w-px bg-border" />
          {steps.map(({ icon: Icon, number, title, description }) => (
            <li key={number} className="relative flex gap-5">
              <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border-strong bg-card shadow-sm">
                <Icon className="h-5 w-5 text-primary" />
              </span>
              <div className="pt-1">
                <p className="font-display text-sm font-semibold text-primary/80">{number}</p>
                <h3 className="font-display text-lg font-semibold leading-snug text-foreground">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mx-auto mt-16 max-w-2xl rounded-lg border border-border bg-card p-8 text-center shadow-md lg:mt-20 lg:p-10">
          <h3 className="font-display text-2xl font-semibold text-card-foreground lg:text-3xl">
            Pronto para começar?
          </h3>
          <p className="mt-4 text-sm text-muted-foreground lg:text-base">
            Dê o primeiro passo para resolver sua questão jurídica. Entre em contato agora mesmo.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={scrollToContact}>
              Iniciar conversa
            </Button>
            <Button size="lg" variant="outline" onClick={openChat}>
              <MessageCircle className="h-4 w-4" />
              Chat online
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
