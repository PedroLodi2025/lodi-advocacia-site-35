import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";

const Contact = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("https://formspree.io/f/xdkdkevp", {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error("Erro no envio");
      }

      setIsSubmitted(true);
      toast({
        title: "Mensagem enviada com sucesso!",
        description: "Entraremos em contato em breve.",
      });
      form.reset();
    } catch (error) {
      toast({
        title: "Erro ao enviar mensagem",
        description: "Tente novamente ou entre em contato pelo WhatsApp.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const channels = [
    {
      icon: Phone,
      label: "WhatsApp",
      value: "(19) 99939-1285",
      hint: "Atendimento rápido e direto",
    },
    {
      icon: Mail,
      label: "E-mail",
      value: "contato@lodiadvocacia.com.br",
      hint: "Resposta em até 24h",
    },
    {
      icon: MapPin,
      label: "Endereço",
      value: "Rua Gal. Luiz F. de Matos, 3338 — Jardim Roma, Pirassununga/SP",
      hint: "Atendimento presencial com agendamento",
    },
    {
      icon: Clock,
      label: "Horário de atendimento",
      value: "Segunda à Sexta: 8h às 18h · Sábado: 8h às 12h",
      hint: "Fuso horário de Brasília",
    },
  ];

  return (
    <section id="contact" className="section-y scroll-mt-24 border-t border-border bg-card/40">
      <div className="container">
        <header className="mx-auto mb-14 max-w-3xl text-center lg:mb-20">
          <p className="eyebrow mb-4">Fale conosco</p>
          <h2 className="text-3xl text-foreground sm:text-4xl lg:text-5xl">
            Entre em <span className="text-primary">contato</span>
          </h2>
          <div className="rule-gold mx-auto mt-6" />
          <p className="mt-6 text-base text-muted-foreground lg:text-lg">
            Pronto para resolver sua questão jurídica? Entre em contato conosco e receba orientação
            especializada.
          </p>
        </header>

        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Canais de atendimento */}
          <div className="space-y-5">
            <div className="rounded-lg border border-border bg-card p-6 shadow-md lg:p-8">
              <h3 className="font-display text-xl font-semibold text-card-foreground">
                Informações de contato
              </h3>

              <ul className="mt-6 space-y-6">
                {channels.map(({ icon: Icon, label, value, hint }) => (
                  <li key={label} className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-primary/10">
                      <Icon className="h-4 w-4 text-primary" />
                    </span>
                    <div>
                      <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        {label}
                      </p>
                      <p className="mt-1 text-sm text-card-foreground">{value}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                size="lg"
                className="w-full"
                onClick={() =>
                  window.open("https://chatvolt.ai/@assistentelodi", "_blank", "noopener,noreferrer")
                }
              >
                <MessageCircle className="h-4 w-4" />
                Atendimento online
              </Button>
              <Button
                size="lg"
                variant="success"
                className="w-full"
                onClick={() => window.open("https://wa.me/5519999391285", "_blank", "noopener,noreferrer")}
              >
                <Phone className="h-4 w-4" />
                WhatsApp
              </Button>
            </div>
          </div>

          {/* Formulário */}
          <div className="rounded-lg border border-border bg-card p-6 shadow-md lg:p-8">
            <h3 className="font-display text-xl font-semibold text-card-foreground">
              Envie sua mensagem
            </h3>

            {isSubmitted ? (
              <div className="space-y-5 py-14 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-sm border border-border-strong bg-success/10">
                  <CheckCircle className="h-6 w-6 text-success" />
                </span>
                <h4 className="font-display text-xl font-semibold text-card-foreground">
                  Mensagem enviada
                </h4>
                <p className="text-sm text-muted-foreground">
                  Recebemos sua mensagem e entraremos em contato em breve.
                </p>
                <Button variant="outline" onClick={() => setIsSubmitted(false)}>
                  Enviar nova mensagem
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate={false}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="name"
                      className="block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
                    >
                      Nome completo *
                    </label>
                    <Input id="name" name="name" type="text" placeholder="Seu nome completo" required />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="email"
                      className="block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
                    >
                      E-mail *
                    </label>
                    <Input id="email" name="email" type="email" placeholder="seu@email.com" required />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="whatsapp"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
                  >
                    WhatsApp
                  </label>
                  <Input id="whatsapp" name="whatsapp" type="tel" placeholder="(11) 99999-9999" />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="message"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
                  >
                    Mensagem *
                  </label>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder="Descreva sua situação jurídica com detalhes..."
                    required
                    className="min-h-[120px]"
                  />
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                  <Send className="h-4 w-4" />
                  {isSubmitting ? "Enviando..." : "Enviar mensagem"}
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  Ao enviar esta mensagem, você concorda com nossos termos de uso e política de
                  privacidade.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
