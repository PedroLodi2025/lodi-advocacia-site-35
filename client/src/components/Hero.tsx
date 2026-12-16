import { Button } from "@/components/ui/button";
import { useState } from "react";
import { ArrowRight, Scale, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";

const Hero = () => {
  const [hasVideoConsent, setHasVideoConsent] = useState(false);

  const scrollToContact = () => {
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const metrics = [
    { value: "+20", label: "Anos de atuação" },
    { value: "Nacional", label: "Atendimento online" },
    { value: "OAB/SP", label: "210.428" },
  ];

  return (
    <section
      id="hero"
      className="relative isolate flex items-center overflow-hidden pb-14 pt-28 lg:min-h-[88svh] lg:pb-20 lg:pt-32"
    >
      {/* Fundo institucional */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-cover bg-no-repeat"
        style={{
          backgroundImage: "url('/images/themis-hero.webp')",
          backgroundPosition: "50% 0%",
          opacity: "var(--hero-bg-opacity)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-[#09090B]/90 via-[#09090B]/40 to-transparent"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-[#09090B] to-transparent" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_0%,hsl(var(--primary)/0.12),transparent_55%),radial-gradient(ellipse_at_100%_100%,hsl(var(--primary)/0.06),transparent_50%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="container">
        <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          {/* Apresentação */}
          <div className="animate-fade-up space-y-7 text-center lg:text-left">
            <div className="space-y-5">
              <p className="eyebrow">Advocacia · {siteConfig.brand.oab}</p>

              <h1 className="text-4xl leading-[1.08] text-foreground sm:text-5xl lg:text-6xl">
                Atuação jurídica
                <span className="block text-primary">com responsabilidade</span>
              </h1>

              <div className="rule-gold mx-auto lg:mx-0" />

              <p className="mx-auto max-w-xl text-base text-muted-foreground lg:mx-0 lg:text-lg">
                Direito <strong className="font-semibold text-foreground">Bancário</strong>,{" "}
                <strong className="font-semibold text-foreground">do Trabalho</strong>,{" "}
                <strong className="font-semibold text-foreground">de Família</strong> e{" "}
                <strong className="font-semibold text-foreground">do Consumidor</strong>.
              </p>

              <p className="mx-auto max-w-xl text-sm text-muted-foreground lg:mx-0 lg:text-base">
                A Lodi Advocacia, com sede em Pirassununga/SP, presta atendimento presencial e online em
                âmbito nacional, com informações jurídicas sobre relações bancárias, de trabalho, familiares e
                de consumo.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Button size="lg" onClick={scrollToContact} type="button">
                Fale com o escritório
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <dl className="grid grid-cols-3 gap-4 border-t border-border pt-8 lg:max-w-lg">
              {metrics.map((metric) => (
                <div key={metric.label} className="space-y-1 text-center lg:text-left">
                  <dt className="sr-only">{metric.label}</dt>
                  <dd className="font-display text-2xl font-semibold text-primary lg:text-3xl">
                    {metric.value}
                  </dd>
                  <dd className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                    {metric.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Vídeo institucional */}
          <div className="animate-fade-in relative lg:translate-x-12">
            <div className="panel overflow-hidden p-2.5 shadow-lg lg:p-3">
              <div className="relative aspect-video overflow-hidden rounded-sm bg-muted">
                {hasVideoConsent ? (
                  <iframe
                    className="absolute inset-0 h-full w-full"
                    src={siteConfig.video.youtubeEmbedUrl}
                    title="Vídeo institucional — Lodi Advocacia"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <img src="/placeholder.svg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
                    <div className="relative z-10 mx-5 max-w-sm rounded-md border border-border-strong bg-background/95 p-5 text-center shadow-md">
                      <p className="font-display text-lg font-semibold text-foreground">Vídeo institucional</p>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        O vídeo será carregado do YouTube somente após sua autorização.
                      </p>
                      <Button className="mt-4" type="button" onClick={() => setHasVideoConsent(true)}>
                        Autorizar e carregar vídeo
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-start gap-3 px-3 pb-1 pt-4">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-primary/10">
                  <Scale className="h-4 w-4 text-primary" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-card-foreground">
                    Conheça o Dr. Pedro Henrique Monteiro Lodi
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Vídeo institucional
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              <span>Informação institucional e canais de contato</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
