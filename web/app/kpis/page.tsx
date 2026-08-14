import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Landmark,
  ReceiptText,
  TrendingDown,
  TrendingUp,
  Users,
  WalletCards,
  type LucideIcon,
} from 'lucide-react';
import { dashboard, kpis, type ProfitPeriod, type ProfitPoint } from '@/lib/reports';
import { usd } from '@/lib/format';

export const dynamic = 'force-dynamic';

const MEDIO: Record<string, string> = {
  cash: 'Efectivo',
  zelle: 'Zelle',
  usdt: 'USDT',
  bs: 'Bolívares',
  transitory: 'Transitoria',
  commission: 'Comisión',
  expense: 'Gasto',
  other: 'Otro',
};

const dateLabel = (date: string, unit: 'day' | 'week' | 'month') => {
  const value = new Date(`${date}T12:00:00`);
  if (unit === 'month') return value.toLocaleDateString('es-VE', { month: 'short' });
  if (unit === 'week') {
    const first = new Date(value.getFullYear(), 0, 1);
    return `Sem ${Math.ceil((((value.getTime() - first.getTime()) / 86400000) + first.getDay() + 1) / 7)}`;
  }
  return value.toLocaleDateString('es-VE', { day: '2-digit' });
};

const compactUsd = (value: number) => `$${new Intl.NumberFormat('es-VE', { notation: 'compact', maximumFractionDigits: 1 }).format(value)}`;

export default async function Page() {
  const [k, d] = await Promise.all([kpis(), dashboard()]);

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Reportes</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Dashboard financiero</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">Utilidad, exposición y liquidez calculadas a partir del libro sincronizado.</p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 sm:self-auto">
          <span className="size-2 rounded-full bg-emerald-500" />
          Datos del libro actual
        </div>
      </header>

      <section>
        <div className="mb-3">
          <h2 className="text-base font-semibold text-slate-950">Utilidad</h2>
          <p className="text-sm text-slate-500">Comparación con el período anterior.</p>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          <ProfitCard icon={BarChart3} period={d.daily} />
          <ProfitCard icon={TrendingUp} period={d.weekly} />
          <ProfitCard icon={WalletCards} period={d.monthly} />
        </div>
      </section>

      <section>
        <div className="mb-3">
          <h2 className="text-base font-semibold text-slate-950">Posición actual</h2>
          <p className="text-sm text-slate-500">Exposición acumulada en el libro.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={TrendingDown} label="Total deudores" value={usd(k.totalDeudores)} sub={`${k.clientesDeudores} clientes`} tone="rose" />
          <Metric icon={TrendingUp} label="Total acreedores" value={usd(k.totalAcreedores)} sub={`${k.clientesAcreedores} clientes`} tone="emerald" />
          <Metric icon={ReceiptText} label="Movimientos" value={k.movimientos.toLocaleString('es-VE')} sub="en el libro" tone="slate" />
          <Metric icon={BarChart3} label="Utilidad histórica" value={usd(k.utilidad)} sub="comisiones menos gastos" tone={k.utilidad >= 0 ? 'emerald' : 'rose'} />
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Trend title="Utilidad diaria" subtitle="Últimos 14 días" points={d.dailyTrend} unit="day" />
        <Trend title="Utilidad semanal" subtitle="Últimas 8 semanas" points={d.weeklyTrend} unit="week" />
        <Trend title="Utilidad mensual" subtitle="Últimos 6 meses" points={d.monthlyTrend} unit="month" />
        <Composition commissions={d.monthly.commissions} expenses={d.monthly.expenses} />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Exposure icon={Users} title="Mayores deudores" rows={d.topDebtors} negative />
        <Exposure icon={Landmark} title="Mayores acreedores" rows={d.topCreditors} />
      </section>

      <section>
        <div className="mb-3">
          <h2 className="text-base font-semibold text-slate-950">Saldo por medio</h2>
          <p className="text-sm text-slate-500">Posición de cada canal de fondos.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {k.porMedio.map((item) => (
            <Metric icon={WalletCards} key={item.medium} label={MEDIO[item.medium] ?? item.medium} value={usd(item.balance)} tone={item.balance < 0 ? 'rose' : 'slate'} />
          ))}
        </div>
      </section>
    </div>
  );
}

function ProfitCard({ icon: Icon, period }: { icon: LucideIcon; period: ProfitPeriod }) {
  const positive = period.profit >= 0;
  const direction = period.changePct == null
    ? 'Sin base comparable'
    : `${period.changePct >= 0 ? '+' : ''}${period.changePct.toLocaleString('es-VE')}% vs. período anterior`;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="grid size-9 place-items-center rounded-lg bg-slate-100 text-slate-700"><Icon className="size-4" /></div>
        <span className={`inline-flex items-center gap-1 text-xs font-medium ${positive ? 'text-emerald-700' : 'text-rose-700'}`}>
          {positive ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
          {direction}
        </span>
      </div>
      <p className="mt-5 text-sm font-medium text-slate-600">{period.label}</p>
      <p className={`mt-1 text-3xl font-semibold tracking-tight tabular-nums ${positive ? 'text-slate-950' : 'text-rose-700'}`}>{usd(period.profit)}</p>
      <div className="mt-5 grid grid-cols-2 border-t border-slate-100 pt-4 text-sm">
        <div><p className="text-xs text-slate-400">Comisiones</p><p className="mt-1 font-semibold tabular-nums text-slate-800">{usd(period.commissions)}</p></div>
        <div><p className="text-xs text-slate-400">Gastos</p><p className="mt-1 font-semibold tabular-nums text-slate-800">{usd(period.expenses)}</p></div>
      </div>
    </section>
  );
}

function Trend({ title, subtitle, points, unit }: { title: string; subtitle: string; points: ProfitPoint[]; unit: 'day' | 'week' | 'month' }) {
  const max = Math.max(1, ...points.map((point) => Math.abs(point.profit)));

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div><h2 className="font-semibold text-slate-950">{title}</h2><p className="mt-1 text-sm text-slate-500">{subtitle}</p></div>
        <BarChart3 className="size-5 text-slate-400" />
      </div>
      <div className="mt-6 flex h-52 items-end gap-1.5 border-b border-slate-200">
        {points.map((point) => (
          <div key={point.label} className="flex h-full min-w-0 flex-1 flex-col justify-end">
            <span className="mb-1 truncate text-center text-[10px] font-medium text-slate-500">{Math.abs(point.profit) >= max * 0.2 ? compactUsd(point.profit) : ''}</span>
            <div title={`${dateLabel(point.label, unit)}: ${usd(point.profit)}`} className={`mx-auto w-full rounded-t-[4px] ${point.profit >= 0 ? 'bg-sky-500' : 'bg-rose-500'}`} style={{ height: `${Math.max(3, (Math.abs(point.profit) / max) * 150)}px` }} />
            <span className="mt-2 truncate text-center text-[10px] text-slate-400">{dateLabel(point.label, unit)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Composition({ commissions, expenses }: { commissions: number; expenses: number }) {
  const total = Math.max(1, commissions + expenses);
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div><h2 className="font-semibold text-slate-950">Comisiones y gastos</h2><p className="mt-1 text-sm text-slate-500">Composición del mes actual.</p></div>
        <ReceiptText className="size-5 text-slate-400" />
      </div>
      <div className="mt-8 space-y-6">
        <Bar label="Comisiones cobradas" value={commissions} width={(commissions / total) * 100} color="bg-emerald-500" />
        <Bar label="Gastos pagados" value={expenses} width={(expenses / total) * 100} color="bg-rose-500" />
      </div>
      <p className="mt-8 border-t border-slate-100 pt-4 text-sm text-slate-600">Por cada dólar cobrado en comisiones se gastan <strong className="font-semibold text-slate-900">{commissions ? (expenses / commissions).toLocaleString('es-VE', { style: 'percent', maximumFractionDigits: 1 }) : '—'}</strong>.</p>
    </section>
  );
}

function Bar({ label, value, width, color }: { label: string; value: number; width: number; color: string }) {
  return <div><div className="mb-2 flex justify-between gap-4 text-sm"><span className="text-slate-600">{label}</span><strong className="font-semibold tabular-nums text-slate-900">{usd(value)}</strong></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(0, Math.min(100, width))}%` }} /></div></div>;
}

function Exposure({ icon: Icon, title, rows, negative = false }: { icon: LucideIcon; title: string; rows: { legacyId: string; name: string; balance: number }[]; negative?: boolean }) {
  const max = Math.max(1, ...rows.map((row) => Math.abs(row.balance)));
  const barColor = negative ? 'bg-rose-500' : 'bg-emerald-500';
  const valueColor = negative ? 'text-rose-700' : 'text-emerald-700';

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div><h2 className="font-semibold text-slate-950">{title}</h2><p className="mt-1 text-sm text-slate-500">Clientes con mayor saldo acumulado.</p></div>
        <div className="grid size-9 place-items-center rounded-lg bg-slate-100 text-slate-700"><Icon className="size-4" /></div>
      </div>
      <div className="mt-5 space-y-4">
        {rows.length ? rows.map((row) => (
          <a className="group block" href={`/clientes/${encodeURIComponent(row.legacyId)}`} key={row.legacyId}>
            <div className="flex justify-between gap-4 text-sm"><span className="truncate font-medium text-slate-700 group-hover:text-slate-950">{row.name}</span><strong className={`shrink-0 font-semibold tabular-nums ${valueColor}`}>{usd(row.balance)}</strong></div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${barColor}`} style={{ width: `${(Math.abs(row.balance) / max) * 100}%` }} /></div>
          </a>
        )) : <p className="text-sm text-slate-500">No hay saldos para mostrar.</p>}
      </div>
    </section>
  );
}

function Metric({ icon: Icon, label, value, sub, tone }: { icon: LucideIcon; label: string; value: string; sub?: string; tone: 'rose' | 'emerald' | 'slate' }) {
  const styles = { rose: 'bg-rose-50 text-rose-700', emerald: 'bg-emerald-50 text-emerald-700', slate: 'bg-slate-100 text-slate-700' };
  return <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-start justify-between gap-3"><p className="text-sm font-medium text-slate-600">{label}</p><span className={`grid size-8 place-items-center rounded-lg ${styles[tone]}`}><Icon className="size-4" /></span></div><p className="mt-4 text-2xl font-semibold tracking-tight tabular-nums text-slate-950">{value}</p>{sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}</article>;
}
