import { ArrowLeft, CheckCircle2, ExternalLink, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import { siteConfig } from "@/lib/siteConfig";

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/60">
        <div className="container flex min-h-20 items-center justify-between gap-4">
          <Link href="/" className="font-display text-xl font-semibold text-foreground">
            {siteConfig.brand.name}
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-sm px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao site
          </Link>
        </div>
      </header>

      <main className="container section-y max-w-4xl">
        <header className="mb-12 max-w-3xl">
          <p className="eyebrow mb-4">Transparência</p>
          <h1 className="text-4xl text-foreground sm:text-5xl">
            Política de <span className="text-primary">Privacidade</span>
          </h1>
          <div className="rule-gold mt-6" />
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">
            Esta política informa como a Lodi Advocacia trata dados pessoais nos canais disponíveis neste site e
            como o visitante pode exercer seus direitos.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">Última atualização: 14 de dezembro de 2026.</p>
        </header>

        <div className="space-y-10 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="text-2xl text-foreground">1. Quem trata os dados</h2>
            <p className="mt-4">
              O responsável pelo atendimento é a {siteConfig.brand.name}, representada por {siteConfig.brand.lawyer},
              {" "}{siteConfig.brand.oab}, com sede em {siteConfig.brand.headquarters}. O canal de contato para
              assuntos de privacidade é o e-mail{" "}
              <a className="text-primary underline-offset-4 hover:underline" href={siteConfig.channels.email.url}>
                {siteConfig.channels.email.address}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-2xl text-foreground">2. Canais e finalidades</h2>
            <ul className="mt-4 space-y-3">
              <li className="flex gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">WhatsApp:</strong> ao escolher o contato humano, o visitante
                  é direcionado ao WhatsApp e decide quais informações compartilhar para receber atendimento.
                </span>
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">E-mail:</strong> as informações enviadas voluntariamente ao
                  endereço profissional são utilizadas para responder ao contato e tratar a solicitação apresentada.
                </span>
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">Formulário e atendimento automatizado:</strong> esses canais
                  estão temporariamente indisponíveis. O site não encaminha dados ao Formspree ou ao Chatvolt enquanto
                  permanecerem desativados.
                </span>
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">Conteúdo e administração:</strong> o site utiliza serviços do
                  Firebase para disponibilizar conteúdo e permitir o acesso administrativo autorizado.
                </span>
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">Vídeo institucional:</strong> o vídeo do YouTube somente é
                  carregado depois que o visitante seleciona “Autorizar e carregar vídeo”. Antes dessa ação, o site
                  exibe um marcador local e não solicita o vídeo ao YouTube.
                </span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl text-foreground">3. Compartilhamento</h2>
            <p className="mt-4">
              Os dados são compartilhados com o provedor do canal escolhido pelo visitante. Conversas iniciadas no
              WhatsApp seguem para a Meta, e o vídeo autorizado é carregado pelo YouTube/Google. O e-mail é tratado
              pelos serviços necessários à entrega da mensagem. Os canais Formspree e Chatvolt permanecem desativados
              e, por isso, não recebem dados por este site.
            </p>
          </section>

          <section>
            <h2 className="text-2xl text-foreground">4. Segurança e tecnologias de terceiros</h2>
            <p className="mt-4">
              O site não utiliza ferramentas próprias de publicidade, analytics ou rastreamento identificadas nesta
              política. Serviços externos podem aplicar suas próprias tecnologias quando o visitante escolhe acessá-los
              ou autoriza seu carregamento. O visitante deve consultar as políticas desses serviços para conhecer suas
              práticas específicas.
            </p>
          </section>

          <section>
            <h2 className="text-2xl text-foreground">5. Direitos dos titulares</h2>
            <p className="mt-4">
              O titular pode solicitar confirmação da existência de tratamento, acesso, correção, anonimização,
              bloqueio, eliminação, portabilidade, informação sobre compartilhamentos e demais direitos previstos na
              LGPD. O pedido pode ser encaminhado ao e-mail{" "}
              <a className="text-primary underline-offset-4 hover:underline" href={siteConfig.channels.email.url}>
                {siteConfig.channels.email.address}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-2xl text-foreground">6. Contato e atualizações</h2>
            <p className="mt-4">
              Para contato geral, utilize o e-mail profissional ou o WhatsApp humano identificado no site. Esta
              política poderá ser atualizada quando houver mudança nos canais, nos fluxos de atendimento ou na
              legislação aplicável.
            </p>
            <div className="mt-6 flex flex-col gap-3 rounded-lg border border-border bg-card p-5 sm:flex-row sm:items-start">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-foreground">Canais de contato</p>
                <p className="mt-1">
                  E-mail: {siteConfig.channels.email.address} · WhatsApp: {siteConfig.channels.whatsapp.display}
                </p>
              </div>
            </div>
          </section>

          <section className="border-t border-border pt-6 text-xs">
            <p>
              Referências institucionais: {" "}
              <a
                className="inline-flex items-center gap-1 text-primary hover:underline"
                href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm"
                target="_blank"
                rel="noreferrer"
              >
                LGPD <ExternalLink className="h-3 w-3" />
              </a>{" "}
              e{" "}
              <a
                className="inline-flex items-center gap-1 text-primary hover:underline"
                href="https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados-1/direito-dos-titulares"
                target="_blank"
                rel="noreferrer"
              >
                direitos dos titulares na ANPD <ExternalLink className="h-3 w-3" />
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Privacy;
