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
            Esta página descreve os tratamentos de dados pessoais identificados no site da Lodi Advocacia,
            incluindo os serviços de terceiros atualmente conectados ao frontend.
          </p>
        </header>

        <div className="mb-10 rounded-lg border border-border-strong bg-primary/10 p-5 text-sm leading-relaxed text-foreground">
          <p className="font-semibold">Versão para validação do responsável</p>
          <p className="mt-2 text-muted-foreground">
            Os prazos de retenção, a base legal específica de cada operação e a eventual designação formal de
            encarregado não estão definidos no código do site. Esses pontos devem ser confirmados antes da
            publicação definitiva desta política.
          </p>
        </div>

        <div className="space-y-10 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="text-2xl text-foreground">1. Quem trata os dados</h2>
            <p className="mt-4">
              O site identifica como responsável pelo atendimento a {siteConfig.brand.name}, representada por{" "}
              {siteConfig.brand.lawyer}, {siteConfig.brand.oab}, com sede em {siteConfig.brand.headquarters}.
              Para assuntos de privacidade, o canal atualmente indicado é o e-mail{" "}
              <a className="text-primary underline-offset-4 hover:underline" href={siteConfig.channels.email.url}>
                {siteConfig.channels.email.address}
              </a>
              . A confirmação do responsável formal por solicitações de titulares permanece pendente.
            </p>
          </section>

          <section>
            <h2 className="text-2xl text-foreground">2. Dados e finalidades identificados</h2>
            <ul className="mt-4 space-y-3">
              <li className="flex gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">Formulário de contato:</strong> nome, e-mail, WhatsApp
                  opcional e mensagem são enviados ao Formspree para receber e responder ao contato iniciado
                  pelo visitante.
                </span>
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">WhatsApp:</strong> ao escolher esse canal, o visitante é
                  direcionado ao serviço da Meta e decide quais dados compartilhar na conversa.
                </span>
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">Atendimento automatizado:</strong> o Chatvolt é um canal
                  automatizado separado do contato humano. As informações digitadas nele podem ser tratadas pelo
                  provedor para viabilizar a conversa; seus prazos e condições devem ser conferidos pelo
                  responsável antes da publicação final.
                </span>
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">Firebase:</strong> o código utiliza Firebase Authentication
                  para o acesso administrativo e Firestore para a leitura e administração de artigos. O formulário
                  público não envia seus dados ao Firebase no fluxo identificado.
                </span>
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">YouTube:</strong> o vídeo institucional é incorporado por
                  iframe. O carregamento pode envolver requisições e tecnologias do Google/YouTube, conforme as
                  configurações do navegador e do serviço.
                </span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl text-foreground">3. Compartilhamento com terceiros</h2>
            <p className="mt-4">
              O compartilhamento decorre da escolha do canal ou do carregamento do recurso correspondente: os dados
              do formulário são encaminhados ao Formspree; as conversas iniciadas no WhatsApp seguem para a Meta;
              as mensagens no Chatvolt seguem para o provedor do atendimento automatizado; e o vídeo é carregado a
              partir do YouTube. O Firebase opera os recursos administrativos descritos acima. As políticas e os
              locais de tratamento desses fornecedores devem ser confirmados pelo responsável.
            </p>
          </section>

          <section>
            <h2 className="text-2xl text-foreground">4. Bases legais, retenção e segurança</h2>
            <p className="mt-4">
              O site não afirma nesta versão uma base legal ou prazo de retenção específico que não tenha sido
              confirmado pelo responsável. A definição deverá considerar a finalidade de cada fluxo, os pedidos do
              titular, obrigações legais e o uso efetivo dos serviços contratados.
            </p>
            <p className="mt-4">
              Não foram identificados no repositório scripts próprios de publicidade, analytics ou rastreamento. O
              iframe do YouTube e os serviços externos podem utilizar tecnologias próprias, e o site atualmente não
              implementa um banner de consentimento para esses recursos. A necessidade e o desenho de um mecanismo de
              consentimento devem ser avaliados antes da publicação definitiva.
            </p>
          </section>

          <section>
            <h2 className="text-2xl text-foreground">5. Direitos dos titulares</h2>
            <p className="mt-4">
              O titular pode solicitar confirmação da existência de tratamento, acesso, correção, anonimização,
              bloqueio, eliminação, portabilidade, informação sobre compartilhamentos e demais direitos aplicáveis
              pela LGPD. O pedido pode ser encaminhado ao e-mail{" "}
              <a className="text-primary underline-offset-4 hover:underline" href={siteConfig.channels.email.url}>
                {siteConfig.channels.email.address}
              </a>
              . A resposta observará a legislação e os procedimentos que forem confirmados pelo responsável.
            </p>
          </section>

          <section>
            <h2 className="text-2xl text-foreground">6. Atualizações e contato</h2>
            <p className="mt-4">
              Esta política poderá ser atualizada quando os serviços, os fluxos do site ou as orientações aplicáveis
              mudarem. Para contato geral, utilize o e-mail profissional ou o WhatsApp humano identificado no site.
            </p>
            <div className="mt-6 flex flex-col gap-3 rounded-lg border border-border bg-card p-5 sm:flex-row sm:items-start">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-foreground">Canais atualmente configurados</p>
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
