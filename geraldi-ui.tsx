import { Link, useRouterState, useNavigate, type LinkProps } from "@tanstack/react-router";
import { Users, Building2, Hammer, Pencil, RefreshCw, Cloud, CloudOff, LogIn, LogOut, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { BrandingModal } from "./BrandingModal";
import { syncNow } from "@/lib/sync";
import { supabase } from "@/integrations/supabase/client";

type NavItem = { to: LinkProps["to"]; label: string; subtitle: string; icon: LucideIcon };

const NAV: NavItem[] = [
  { to: "/", label: "CRM & Clientes", subtitle: "Carteira & vínculos", icon: Users },
  { to: "/dossies", label: "Dossiês de Campo", subtitle: "Análise de investimentos", icon: Building2 },
  { to: "/projetos", label: "Projetos", subtitle: "Rastreamento ativo", icon: Hammer },
];

const DEFAULT_AVATAR = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=160&h=160&fit=crop&crop=faces";

export function AppShell({ children, title, subtitle, actions }: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const branding = useStore((s) => s.branding);
  const [editing, setEditing] = useState(false);

  return (
    <div className="dark min-h-screen flex bg-background text-foreground">
      <aside className="w-[260px] shrink-0 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border">
        <div className="px-6 pt-7 pb-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3 group">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="h-10 w-10 rounded-lg bg-accent text-accent-foreground grid place-items-center font-bold text-lg overflow-hidden ring-offset-2 ring-offset-sidebar hover:ring-2 hover:ring-accent transition"
              title="Personalizar logo"
            >
              {branding.logoUrl
                ? <img src={branding.logoUrl} alt="Logo" className="h-full w-full object-cover" />
                : "G"}
            </button>
            <div className="min-w-0 flex-1">
              <div className="text-base font-semibold tracking-tight">Geraldiarq</div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-sidebar-foreground/60 truncate">
                Arquitetura · Investimentos
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map((item) => {
            const active = pathname === item.to || (item.to !== "/" && pathname.startsWith(item.to as string));
            const Icon = item.icon;
            return (
              <Link
                key={item.to as string}
                to={item.to}
                className={[
                  "group flex items-start gap-3 rounded-lg px-3 py-3 transition-colors",
                  active
                    ? "bg-sidebar-accent border-l-2 border-accent"
                    : "border-l-2 border-transparent hover:bg-sidebar-accent/60",
                ].join(" ")}
              >
                <Icon className={["h-5 w-5 mt-0.5", active ? "text-accent" : "text-sidebar-foreground/70"].join(" ")} />
                <div className="min-w-0">
                  <div className={["text-sm font-medium", active ? "text-sidebar-foreground" : "text-sidebar-foreground/90"].join(" ")}>
                    {item.label}
                  </div>
                  <div className="text-[11px] text-sidebar-foreground/55 leading-tight">{item.subtitle}</div>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="px-6 py-5 border-t border-sidebar-border">
          <div className="flex items-center gap-3">
            <img
              src={branding.geraldiAvatar || DEFAULT_AVATAR}
              alt={branding.geraldiName}
              className="h-9 w-9 rounded-full object-cover ring-2 ring-accent/40"
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{branding.geraldiName}</div>
              <div className="text-[11px] text-sidebar-foreground/60 truncate">{branding.geraldiRole}</div>
            </div>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="text-sidebar-foreground/60 hover:text-accent p-1 rounded-md"
              title="Editar identidade"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <SyncFooter />
      </aside>

      <main className="flex-1 min-w-0 flex flex-col">
        <header className="bg-primary border-b border-border px-8 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-primary-foreground">{title}</h1>
            {subtitle && <p className="text-sm text-primary-foreground/70 mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
        <div className="flex-1 overflow-auto p-6">{children}</div>
      </main>

      <BrandingModal open={editing} onClose={() => setEditing(false)} />
    </div>
  );
}

function SyncFooter() {
  const sync = useStore((s) => s.sync);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const online = typeof navigator !== "undefined" ? navigator.onLine : true;

  const signedIn = !!sync.userId;
  const statusLabel = !signedIn
    ? "Modo offline"
    : sync.status === "syncing"
      ? "Sincronizando…"
      : sync.status === "offline" || !online
        ? "Sem internet"
        : sync.status === "error"
          ? "Erro ao sincronizar"
          : sync.lastSyncedAt
            ? `Sincronizado ${formatRelative(sync.lastSyncedAt)}`
            : "Pronto para sincronizar";

  const Icon = !signedIn || sync.status === "offline" || !online ? CloudOff : Cloud;
  const iconClass =
    sync.status === "error"
      ? "text-destructive"
      : !signedIn || sync.status === "offline" || !online
        ? "text-sidebar-foreground/50"
        : "text-accent";

  async function handleSync() {
    setBusy(true);
    try {
      await syncNow();
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  return (
    <div className="px-4 py-3 border-t border-sidebar-border space-y-2">
      <div className="flex items-center gap-2 text-[11px] text-sidebar-foreground/70">
        <Icon className={["h-3.5 w-3.5", iconClass].join(" ")} />
        <span className="truncate flex-1" title={sync.lastError ?? statusLabel}>{statusLabel}</span>
      </div>
      {signedIn ? (
        <div className="flex items-center gap-2">
          <button
            onClick={handleSync}
            disabled={busy || sync.status === "syncing"}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-sidebar-accent hover:bg-sidebar-accent/80 px-2.5 py-1.5 text-xs font-medium text-sidebar-foreground disabled:opacity-50"
          >
            <RefreshCw className={["h-3 w-3", sync.status === "syncing" ? "animate-spin" : ""].join(" ")} />
            Sincronizar
          </button>
          <button
            onClick={handleSignOut}
            className="rounded-md p-1.5 text-sidebar-foreground/60 hover:text-destructive hover:bg-sidebar-accent/60"
            title={sync.userEmail ?? "Sair"}
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => navigate({ to: "/auth" })}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-accent text-accent-foreground px-2.5 py-1.5 text-xs font-medium hover:opacity-90"
        >
          <LogIn className="h-3 w-3" />
          Entrar para sincronizar
        </button>
      )}
    </div>
  );
}

function formatRelative(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60_000) return "agora";
  const m = Math.floor(diff / 60_000);
  if (m < 60) return `há ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `há ${h} h`;
  return new Date(ts).toLocaleDateString("pt-BR");
}
