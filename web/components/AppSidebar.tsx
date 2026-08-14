'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  BarChart3,
  Bot,
  CheckSquare2,
  ClipboardCheck,
  FilePenLine,
  Home,
  Landmark,
  Menu,
  RefreshCw,
  ShieldCheck,
  WalletCards,
  X,
} from 'lucide-react';

type Item = {
  href: string;
  label: string;
  icon: typeof Home;
};

const groups: { label: string; items: Item[] }[] = [
  {
    label: 'Mesa',
    items: [
      { href: '/', label: 'Inicio', icon: Home },
      { href: '/agente', label: 'Agente', icon: Bot },
      { href: '/operaciones/recibidas', label: 'Operaciones recibidas', icon: ClipboardCheck },
    ],
  },
  {
    label: 'Conciliación',
    items: [
      { href: '/conciliacion/binance', label: 'Binance', icon: RefreshCw },
      { href: '/conciliacion/bs', label: 'Bolívares', icon: Landmark },
      { href: '/conciliacion/binance/manual', label: 'Manual', icon: CheckSquare2 },
      { href: '/conciliacion/binance/estado', label: 'Estado', icon: ShieldCheck },
      { href: '/correcciones', label: 'Cambios para la hoja', icon: FilePenLine },
    ],
  },
  {
    label: 'Reportes',
    items: [
      { href: '/saldos/clientes', label: 'Saldos de clientes', icon: WalletCards },
      { href: '/saldos/cuentas', label: 'Saldos por cuenta', icon: Landmark },
      { href: '/kpis', label: 'Dashboard', icon: BarChart3 },
    ],
  },
];

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="space-y-5 px-3 pb-5 pt-4">
      {groups.map((group) => (
        <section key={group.label}>
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            {group.label}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  className={[
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950',
                  ].join(' ')}
                  href={item.href}
                  key={item.href}
                  onClick={onNavigate}
                >
                  <Icon className="size-4 shrink-0" strokeWidth={active ? 2.25 : 1.8} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-5 py-5">
      <div className="grid size-9 place-items-center rounded-lg bg-slate-900 text-sm font-bold tracking-tight text-white">
        K2
      </div>
      <div>
        <p className="font-semibold tracking-tight text-slate-950">KW2 Mesa</p>
        <p className="text-xs text-slate-500">Operación interna</p>
      </div>
    </div>
  );
}

export default function AppSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:hidden">
        <Link className="flex items-center gap-2" href="/">
          <div className="grid size-8 place-items-center rounded-lg bg-slate-900 text-xs font-bold text-white">K2</div>
          <span className="font-semibold text-slate-950">KW2 Mesa</span>
        </Link>
        <button
          aria-label={open ? 'Cerrar navegación' : 'Abrir navegación'}
          className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-700"
          onClick={() => setOpen((value) => !value)}
          type="button"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </header>

      {open && (
        <button
          aria-label="Cerrar menú"
          className="fixed inset-0 z-30 bg-slate-950/25 md:hidden"
          onClick={() => setOpen(false)}
          type="button"
        />
      )}

      <aside
        className={[
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <Brand />
        <div className="min-h-0 flex-1 overflow-y-auto border-t border-slate-100">
          <Navigation onNavigate={() => setOpen(false)} />
        </div>
        <div className="border-t border-slate-100 px-5 py-4">
          <p className="text-xs font-medium text-slate-600">Mesa de cambio</p>
          <p className="mt-0.5 text-xs text-slate-400">Datos sincronizados desde el Sheet</p>
        </div>
      </aside>
    </>
  );
}
