import { useState } from 'react';
import { Plus, Trash2, Check, X } from 'lucide-react';
import { ACCOUNTS, ACCOUNT_LABELS, ACCOUNT_COLORS, COLORS } from '../../lib/constants';
import { inputStyle, primaryBtn, iconBtn } from '../../lib/ui.jsx';
import { toFaDigits } from '../../lib/format';
import SettingsSection from './SettingsSection';

export default function AccountsSection({ customAccounts, onAdd, onRemove, txCountByAcc }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [confirmName, setConfirmName] = useState(null);
  const customNames = new Set(customAccounts.map((a) => a.name));

  function submit(e) {
    e.preventDefault();
    const n = name.trim().replace(/\s+/g, ' ');
    if (!n) { setError('اسم حساب رو بنویسید.'); return; }
    if (ACCOUNTS.includes(n) || Object.values(ACCOUNT_LABELS).includes(n)) { setError('حسابی با این اسم از قبل هست.'); return; }
    onAdd(n);
    setName(''); setError('');
  }

  return (
    <SettingsSection title="حساب‌ها و بانک‌ها">
      <div style={{ fontSize: 11.5, color: COLORS.inkLight, marginBottom: 10, lineHeight: 2 }}>
        حساب جدید اضافه کنید تا تو فرم ثبت، کارت‌های موجودی و فرم موجودی ماه بیاد. مبلغش مثل بقیه به تومان حساب می‌شه.
      </div>
      <div style={{ border: `1px solid ${COLORS.line}`, borderRadius: 10, overflow: 'hidden', marginBottom: 10 }}>
        {ACCOUNTS.map((a, i) => {
          const custom = customNames.has(a);
          const used = txCountByAcc[a] || 0;
          return (
            <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderTop: i ? `1px solid ${COLORS.line}` : 'none' }}>
              <div style={{ width: 12, height: 12, borderRadius: 4, background: ACCOUNT_COLORS[a], flexShrink: 0 }} />
              <div style={{ flex: 1, fontSize: 13 }}>{ACCOUNT_LABELS[a]}</div>
              <div style={{ fontSize: 11, color: COLORS.inkLight }}>{custom ? `${toFaDigits(used)} تراکنش` : 'پیش‌فرض'}</div>
              {custom && (confirmName === a ? (
                <div style={{ display: 'flex', gap: 4 }}>
                  <button onClick={() => { onRemove(a); setConfirmName(null); }} style={iconBtn(COLORS.expense)}><Check size={13} /></button>
                  <button onClick={() => setConfirmName(null)} style={iconBtn(COLORS.inkLight)}><X size={13} /></button>
                </div>
              ) : (
                <button
                  onClick={() => (used > 0 ? setError(`«${a}» ${toFaDigits(used)} تراکنش داره؛ اول اون‌ها رو پاک یا به حساب دیگه منتقل کنید.`) : setConfirmName(a))}
                  style={iconBtn(COLORS.expense)}
                  aria-label={`حذف حساب ${a}`}
                >
                  <Trash2 size={13} />
                </button>
              ))}
            </div>
          );
        })}
      </div>
      <form onSubmit={submit} style={{ display: 'flex', gap: 8 }}>
        <input value={name} onChange={(e) => { setName(e.target.value); setError(''); }} placeholder="اسم حساب جدید، مثلاً بانک ملت" style={{ ...inputStyle, flex: 1, minWidth: 0 }} />
        <button type="submit" style={primaryBtn}><Plus size={15} /> افزودن</button>
      </form>
      {error && <div style={{ marginTop: 8, fontSize: 12, color: COLORS.expense }}>{error}</div>}
    </SettingsSection>
  );
}
