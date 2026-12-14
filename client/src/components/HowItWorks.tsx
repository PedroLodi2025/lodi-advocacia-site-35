import { Button } from "@/components/ui/button";
import { FileCheck, FileText, Gavel, MessageCircle, Search } from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";

const HowItWorks = () => {
  const steps = [
    {
      icon: MessageCircle,
      number: "01",
      title: "Contato pelo site ou WhatsApp",
      description:
        "Use o formulário, o WhatsApp ou o atendimento automatizado para apresentar sua dúvida e indicar o canal de retorno.",
    },
    {
      icon: FileText,
      number: "02",
      title: "Envio de informações",
      description:
        "Quando solicitado e pelo canal indicado, envie apenas as informações necessárias para a análise inicial.",
    },
    {
      icon: Search,
      number: "03",
      title: "Análise inicial das informações",
      description:
        "As informações recebidas são avaliadas para identificar o contexto da demanda e os próximos passos possíveis.",
    },
    {
      icon: FileCheck,
      number: "04",
      title: "Informações sobre a contratação",
      description:
        "Quando aplicável, são informados honorários, condições e escopo da atuação antes de qualquer contratação.",
    },
    {
      icon: Gavel,
      number: "05",
      title: "Início da atuação",
      description:
        "A atuação começa após o alinhamento das condições e a formalização da contratação correspondente.",
    },
  ];

  const scrollToContact = () => {
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openChat = () => window.open(siteConfig.channels.automated.url, "_blank", "noopener,noreferrer");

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
            Conheça, de forma informativa, as etapas que podem fazer parte de um primeiro contato jurídico.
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
            Deseja apresentar uma dúvida?
          </h3>
          <p className="mt-4 text-sm text-muted-foreground lg:text-base">
            Escolha um canal de contato e descreva brevemente a situação que deseja apresentar.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={scrollToContact}>
              Fale com o escritório
            </Button>
            <Button size="lg" variant="outline" onClick={openChat}>
              <MessageCircle className="h-4 w-4" />
              Atendimento automatizado ({siteConfig.channels.automated.providerName})
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
