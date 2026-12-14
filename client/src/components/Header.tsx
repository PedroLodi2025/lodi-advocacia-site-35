import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, LogOut, Menu, Settings, User, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";

const LOGO_SRC = "/lodi-logo-transparent.png";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, signOut } = useAuth();
  const [, setLocation] = useLocation();

  const services = [
    { name: "Direito Bancário", url: "https://bancos.lodiadvocacia.com.br" },
    { name: "Direito do Trabalho", url: "https://trabalhista.lodiadvocacia.com.br" },
    { name: "Direito de Família", url: "https://familia.lodiadvocacia.com.br" },
    { name: "Direito do Consumidor", url: "https://consumidor.lodiadvocacia.com.br" },
  ];

  const navItems = [
    { label: "Início", target: "hero" },
    { label: "Sobre", target: "about" },
    { label: "Artigos", target: "articles" },
    { label: "Contato", target: "contact" },
  ];

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setIsServicesOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setIsMenuOpen(false);
    setIsServicesOpen(false);
  };

  const handleLoginRedirect = () => {
    setIsMenuOpen(false);
    setLocation("/auth");
  };

  const handleAdminRedirect = () => {
    setIsMenuOpen(false);
    setLocation(user ? "/admin" : "/auth");
  };

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ease-institutional",
        isScrolled
          ? "border-border bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70"
          : "border-transparent bg-background/60 backdrop-blur-sm",
      ].join(" ")}
    >
      <div className="container">
        <div className="flex h-20 items-center justify-between gap-4">
          {/* Marca */}
          <button
            type="button"
            onClick={() => scrollToSection("hero")}
            className="group flex items-center gap-3 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label="Lodi Advocacia — início"
          >
            <img
              src={LOGO_SRC}
              alt="Lodi Advocacia"
              width={330}
              height={403}
              className="h-11 w-auto shrink-0 transition-transform duration-300 ease-institutional group-hover:scale-[1.03] lg:h-14"
            />
            <span className="hidden flex-col leading-tight sm:flex">
              <span className="font-display text-lg font-semibold tracking-tight text-foreground lg:text-xl">
                Dr. Pedro H.M. Lodi
              </span>
              <span className="text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                OAB/SP 210.428
              </span>
            </span>
          </button>

          {/* Navegação desktop */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
            {navItems.slice(0, 2).map((item) => (
              <NavButton key={item.target} onClick={() => scrollToSection(item.target)}>
                {item.label}
              </NavButton>
            ))}

            <div
              className="relative"
              onMouseEnter={() => setIsServicesOpen(true)}
              onMouseLeave={() => setIsServicesOpen(false)}
            >
              <button
                type="button"
                className="group flex items-center gap-1.5 rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 ease-institutional hover:text-foreground"
                aria-expanded={isServicesOpen}
                onClick={() => setIsServicesOpen((open) => !open)}
              >
                <span className="relative">
                  Serviços
                  <span
                    className={[
                      "absolute -bottom-1 left-0 h-px w-full origin-left bg-primary transition-transform duration-300 ease-institutional",
                      isServicesOpen ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                    ].join(" ")}
                  />
                </span>
                <ChevronDown
                  className={[
                    "h-3.5 w-3.5 transition-transform duration-200 ease-institutional",
                    isServicesOpen ? "rotate-180" : "",
                  ].join(" ")}
                />
              </button>

              <div
                className={[
                  "absolute left-0 top-full w-64 pt-3 transition-all duration-200 ease-institutional",
                  isServicesOpen
                    ? "visible translate-y-0 opacity-100"
                    : "invisible -translate-y-1 opacity-0",
                ].join(" ")}
              >
                <div className="overflow-hidden rounded-lg border border-border bg-popover p-1.5 shadow-lg">
                  {services.map((service) => (
                    <a
                      key={service.name}
                      href={service.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-sm px-3 py-2.5 text-sm text-muted-foreground transition-colors duration-200 ease-institutional hover:bg-primary/10 hover:text-primary"
                      onClick={(event) => {
                        event.preventDefault();
                        window.open(service.url, "_blank", "noopener,noreferrer");
                      }}
                    >
                      {service.name}
                      <ChevronDown className="h-3.5 w-3.5 -rotate-90 opacity-50" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {navItems.slice(2).map((item) => (
              <NavButton key={item.target} onClick={() => scrollToSection(item.target)}>
                {item.label}
              </NavButton>
            ))}
          </nav>

          {/* Acesso administrativo */}
          <div className="flex items-center gap-1.5">
            {user ? (
              <div className="hidden items-center gap-2 lg:flex">
                <span className="max-w-[11rem] truncate text-xs text-muted-foreground" title={user.email}>
                  {user.email}
                </span>
                <Button variant="outline" size="sm" onClick={handleAdminRedirect}>
                  Painel
                </Button>
                <Button variant="ghost" size="icon" onClick={signOut} aria-label="Sair">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : null}

            {/* Em telas com navegação completa o acesso administrativo fica aqui;
                em telas menores o acesso é oferecido uma única vez, no menu. */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleAdminRedirect}
              className="hidden text-muted-foreground hover:text-primary lg:inline-flex"
              title={user ? "Painel administrativo" : "Acesso administrativo"}
              aria-label={user ? "Painel administrativo" : "Acesso administrativo"}
            >
              <Settings className="h-4.5 w-4.5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsMenuOpen((open) => !open)}
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Menu mobile */}
      <div
        className={[
          "lg:hidden",
          isMenuOpen
            ? "visible border-t border-border bg-background"
            : "invisible h-0 overflow-hidden border-t border-transparent",
        ].join(" ")}
      >
        <nav className="container max-h-[calc(100dvh-5rem)] overflow-y-auto py-5" aria-label="Navegação móvel">
          <div className="mb-4 flex items-center gap-3 border-b border-border pb-4 text-left">
            <img src={LOGO_SRC} alt="" width={330} height={403} className="h-12 w-auto" />
            <span className="flex flex-col leading-tight">
              <span className="font-display text-base font-semibold text-foreground">
                Dr. Pedro H.M. Lodi
              </span>
              <span className="text-[0.625rem] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Lodi Advocacia · OAB/SP 210.428
              </span>
            </span>
          </div>

          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.target}>
                <button
                  type="button"
                  onClick={() => scrollToSection(item.target)}
                  className="w-full rounded-sm px-3 py-3.5 text-left text-[0.9375rem] font-medium text-foreground transition-colors duration-200 ease-institutional hover:bg-muted hover:text-primary"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-5 border-t border-border pt-5">
            <p className="px-3 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Áreas de atuação
            </p>
            <ul className="mt-2 space-y-0.5">
              {services.map((service) => (
                <li key={service.name}>
                  <a
                    href={service.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-sm px-3 py-3 text-sm text-muted-foreground transition-colors duration-200 ease-institutional hover:bg-primary/10 hover:text-primary"
                  >
                    {service.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 border-t border-border pt-5">
            {user ? (
              <div className="space-y-2">
                <span className="block truncate px-3 text-xs text-muted-foreground">{user.email}</span>
                <Button variant="secondary" size="default" className="w-full" onClick={handleAdminRedirect}>
                  Painel administrativo
                </Button>
                <Button variant="outline" size="default" className="w-full" onClick={signOut}>
                  Sair
                </Button>
              </div>
            ) : (
              <Button variant="outline" size="default" className="w-full" onClick={handleLoginRedirect}>
                <User className="h-4 w-4" />
                Acesso administrativo
              </Button>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

const NavButton = ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="group relative rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 ease-institutional hover:text-foreground"
  >
    {children}
    <span className="absolute -bottom-1 left-3 right-3 h-px origin-left scale-x-0 bg-primary transition-transform duration-300 ease-institutional group-hover:scale-x-100" />
  </button>
);

export default Header;
