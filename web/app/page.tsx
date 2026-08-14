import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  FilePenLine,
  RefreshCw,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { summary } from '@/lib/reconciliation';
import SyncButton from './SyncButton';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const s = await summary();
  const pct = s.ledgerTotal ? Math.round((s.ledgerMatched / s.ledgerTotal) * 100) : 0;
  const coverage = Math.min(28, Math.round((pct / 100) * 28));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Mesa de cambio</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Panel operativo</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Conciliación, control y reportes desde una vista única.
          </p>
        </div>
        <Link
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
          href="/kpis"
        >
          <BarChart3 className="size-4" />
          Ver dashboard
        </Link>
      </header>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <span className="grid size-8 place-items-center rounded-lg bg-sky-50 text-sky-700">
              <RefreshCw className="size-4" />
            </span>
            Sincronización del Sheet
          </div>
          <h2 className="mt-5 text-xl font-semibold tracking-tight text-slate-950">
            Mantén el libro y la mesa alineados.
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Importa cambios de DATA y MOVIMIENTOS de forma segura mediante <code>kw2_id</code>. La aplicación no modifica el Google Sheet.
          </p>
          <div className="mt-5"><SyncButton /></div>
        </div>

        <div className="rounded-lg border border-slate-900 bg-slate-950 p-6 text-white shadow-[0_10px_30px_rgba(15,23,42,0.13)]">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-300">Cobertura Binance CH</p>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-200">En vivo</span>
          </div>
          <div className="mt-6 flex items-end justify-between">
            <div>
              <p className="text-5xl font-semibold tracking-tight">{pct}%</p>
              <p className="mt-1 text-sm text-slate-400">del libro con sugerencia</p>
            </div>
            <FilePenLine className="size-9 text-sky-300" />
          </div>
          <div className="mt-7 grid grid-cols-7 gap-1.5">
            {Array.from({ length: 28 }, (_, index) => (
              <span className={`h-7 rounded-sm ${index < coverage ? 'bg-sky-400' : 'bg-white/10'}`} key={index} />
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {s.ledgerMatched.toLocaleString('es-VE')} de {s.ledgerTotal.toLocaleString('es-VE')} movimientos.
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Conciliación Binance CH</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">Estado de los movimientos</h2>
          </div>
          <Link
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700"
            href="/conciliacion/binance"
          >
            Abrir conciliación
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <StatusStat icon={CheckCircle2} label="Confirmadas" tone="emerald" value={s.confirmed} />
          <StatusStat icon={Clock3} label="Por revisar" tone="amber" value={s.suggested} />
          <StatusStat icon={XCircle} label="Rechazadas" tone="rose" value={s.rejected} />
        </div>
      </section>
    </div>
  );
}

function StatusStat({
  icon: Icon,
  label,
  tone,
  value,
}: {
  icon: LucideIcon;
  label: string;
  tone: 'emerald' | 'amber' | 'rose';
  value: number;
}) {
  const tones = {
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    rose: 'bg-rose-50 text-rose-700',
  };

  return (
    <div className="flex items-center gap-4 px-6 py-5">
      <span className={`grid size-9 place-items-center rounded-lg ${tones[tone]}`}>
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-950">{value.toLocaleString('es-VE')}</p>
      </div>
    </div>
  );
}
