import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const NotFound = () => {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center">
        <p className="eyebrow">Erro 404</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-foreground lg:text-5xl">
          Página não encontrada
        </h1>
        <div className="rule-gold mx-auto mt-6" />
        <p className="mx-auto mt-6 max-w-md text-sm text-muted-foreground">
          O endereço acessado não existe ou foi movido. Retorne à página inicial para continuar
          navegando.
        </p>
        <Button className="mt-8" onClick={() => (window.location.href = "/")}>
          <ArrowLeft className="h-4 w-4" />
          Voltar ao início
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
