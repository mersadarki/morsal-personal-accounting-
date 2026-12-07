import { useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { COLORS } from '../../lib/constants';
import { monthInfo, toFaDigits } from '../../lib/format';
import { searchTx } from '../../lib/search';
import { inputStyle, iconBtn, Amount } from '../../lib/ui.jsx';
import TransactionList from '../home/TransactionList';

// Shown above results so a long list doesn't make the page crawl.
const MAX_RESULTS = 300;

export function StatsSearchBox({ query, setQuery }) {
  return (
    <div style={{ position: 'relative', marginBottom: 14 }}>
      <Search size={16} color={COLORS.inkLight} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="جستجو: عنوان، مبلغ یا تاریخ (مثلاً ۱۵ مهر)"
        style={{ ...inputStyle, width: '100%', paddingRight: 34, paddingLeft: 36 }}
      />
      {query && (
        <button onClick={() => setQuery('')} style={{ ...iconBtn(COLORS.inkLight), position: 'absolute', left: 5, top: '50%', transform: 'translateY(-50%)' }}>
          <X size={15} />
        </button>
      )}
    </div>
  );
}

// Every matching transaction across all months, newest first, split by
// month (and inside a month into هزینه / درآمد) with edit/delete as usual.
export function StatsSearchResults({ tx, query, saving, confirmDeleteId, setConfirmDeleteId, onEdit, onDelete }) {
  const { months, count, expenseTotal, incomeTotal } = useMemo(() => {
    const found = searchTx(tx, query)
      .map((r) => ({ r, key: monthInfo(r.m).sortKey }))
      .sort((a, b) => (a.key !== b.key ? (a.key < b.key ? 1 : -1) : ((b.r.dt || 0) - (a.r.dt || 0)) || (b.r.id - a.r.id)))
      .map((x) => x.r);
    // دلار rows are a different currency, so they stay out of the toman sums.
    const toman = found.filter((r) => r.acc !== 'دلار');
    const byMonth = new Map();
    found.slice(0, MAX_RESULTS).forEach((r) => {
      if (!byMonth.has(r.m)) byMonth.set(r.m, { month: r.m, e: [], i: [] });
      byMonth.get(r.m)[r.t === 'e' ? 'e' : 'i'].push(r);
    });
    return {
      months: Array.from(byMonth.values()),
      count: found.length,
      expenseTotal: toman.filter((r) => r.t === 'e').reduce((s, r) => s + (r.a || 0), 0),
      incomeTotal: toman.filter((r) => r.t === 'i').reduce((s, r) => s + (r.a || 0), 0),
    };
  }, [tx, query]);

  const listProps = { visibleCount: Infinity, onShowMore: () => {}, saving, confirmDeleteId, setConfirmDeleteId, onEdit, onDelete };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 8 }}>
        <div style={{ background: '#fff', border: `1px solid ${COLORS.line}`, borderRadius: 12, padding: 12, textAlign: 'center' }}>
          <div style={{ fontSize: 11.5, color: COLORS.inkLight, marginBottom: 4 }}>جمع هزینه‌های پیدا شده</div>
          <div className="tabular" style={{ fontSize: 15, fontWeight: 800, color: COLORS.expense }}><Amount value={expenseTotal} /></div>
        </div>
        <div style={{ background: '#fff', border: `1px solid ${COLORS.line}`, borderRadius: 12, padding: 12, textAlign: 'center' }}>
          <div style={{ fontSize: 11.5, color: COLORS.inkLight, marginBottom: 4 }}>جمع درآمدهای پیدا شده</div>
          <div className="tabular" style={{ fontSize: 15, fontWeight: 800, color: COLORS.income }}><Amount value={incomeTotal} /></div>
        </div>
      </div>
      <div style={{ fontSize: 12, color: COLORS.inkLight, marginBottom: 12 }}>
        {count === 0
          ? 'موردی پیدا نشد.'
          : `${toFaDigits(count)} مورد پیدا شد${count > MAX_RESULTS ? ` — ${toFaDigits(MAX_RESULTS)} مورد جدیدتر نشون داده می‌شه` : ''}`}
      </div>
      {months.map((g) => (
        <div key={g.month} style={{ marginBottom: 16 }}>
          {g.e.length > 0 && <TransactionList type="e" monthLabel={g.month} rows={g.e} {...listProps} />}
          {g.i.length > 0 && (
            <div style={{ marginTop: g.e.length > 0 ? 10 : 0 }}>
              <TransactionList type="i" monthLabel={g.month} rows={g.i} {...listProps} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
