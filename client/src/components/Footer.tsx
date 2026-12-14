import { Separator } from "@/components/ui/separator";

const LOGO_SRC = "/lodi-logo-transparent.png";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-4 lg:gap-8">
          {/* Marca */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-4">
              <img
                src={LOGO_SRC}
                alt="Lodi Advocacia"
                width={330}
                height={403}
                loading="lazy"
                className="h-14 w-auto"
              />
              <div>
                <p className="font-display text-xl font-semibold text-card-foreground">Lodi Advocacia</p>
                <p className="text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  OAB/SP 210.428
                </p>
              </div>
            </div>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
              Escritório especializado em Direito Bancário, Direito do Trabalho, Direito de Família e
              Direito do Consumidor, atuando com ética, responsabilidade e conhecimento técnico.
            </p>

            <p className="mt-5 border-l-2 border-primary/60 pl-4 font-display text-base italic text-primary">
              “Atuação ética, clara e responsável na defesa dos direitos dos cidadãos.”
            </p>
          </div>

          {/* Contato */}
          <div>
            <h4 className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Contato
            </h4>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="text-muted-foreground">WhatsApp</dt>
                <dd className="text-card-foreground">(19) 99939-1285</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">E-mail</dt>
                <dd className="text-card-foreground">contato@lodiadvocacia.com.br</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Site</dt>
                <dd className="text-card-foreground">www.lodiadvocacia.com.br</dd>
              </div>
            </dl>
          </div>

          {/* Endereço */}
          <div>
            <h4 className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Endereço
            </h4>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="text-muted-foreground">Escritório</dt>
                <dd className="leading-relaxed text-card-foreground">
                  Rua Gal. Luiz F. de Matos, 3338
                  <br />
                  Jardim Roma
                  <br />
                  Pirassununga/SP
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Atendimento</dt>
                <dd className="text-card-foreground">
                  Segunda à Sexta: 8h às 18h
                  <br />
                  Sábado: 8h às 12h
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <Separator className="my-10" />

        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="text-center md:text-left">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Lodi Advocacia. Todos os direitos reservados.
            </p>
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Dr. Pedro Henrique M. Lodi</span> — OAB/SP
              210.428
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <a href="#privacy" className="text-muted-foreground transition-colors duration-200 ease-institutional hover:text-primary">
              Política de Privacidade
            </a>
            <span aria-hidden="true" className="text-border">|</span>
            <a href="#terms" className="text-muted-foreground transition-colors duration-200 ease-institutional hover:text-primary">
              Termos de Uso
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6">
          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            Este site está em conformidade com o Código de Ética e Disciplina da OAB. As informações
            aqui contidas têm caráter meramente informativo e não constituem consultoria jurídica. Para
            orientação específica sobre seu caso, consulte diretamente nosso escritório.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
