import { useEffect, useState } from 'react';
import { Gift, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { api } from '../../services/api';

const Toggle = ({ on, onChange }) => (
  <button type="button" onClick={() => onChange(!on)} className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-green-500' : 'bg-slate-300'}`}>
    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
  </button>
);

export default function Settings() {
  const [s, setS] = useState({ name: 'GTS', email: 'support@gts.com', phone: '+91 98765 43210', currency: 'QAR', commission: 23, payout: 'Weekly', emailN: true, smsN: false, newBooking: true });
  const [saved, setSaved] = useState(false);
  const set = (p) => { setS({ ...s, ...p }); setSaved(false); };
  const In = ({ k, label, type = 'text' }) => <label className="block text-sm font-semibold">{label}<input type={type} className="field mt-1.5 font-normal" value={s[k]} onChange={(e) => set({ [k]: e.target.value })} /></label>;

  // Live Referral Reward Config state
  const [refConfig, setRefConfig] = useState({
    referrerRewardAmount: 50,
    referredRewardAmount: 50,
    isActive: true,
  });
  const [refLoading, setRefLoading] = useState(true);
  const [refBusy, setRefBusy] = useState(false);
  const [refMsg, setRefMsg] = useState('');
  const [refError, setRefError] = useState('');

  useEffect(() => {
    let active = true;
    setRefLoading(true);
    api.getWalletConfig()
      .then((cfg) => {
        if (active) setRefConfig(cfg);
      })
      .catch((err) => {
        if (active) setRefError(err.message || 'Failed to load referral reward settings');
      })
      .finally(() => {
        if (active) setRefLoading(false);
      });
    return () => { active = false; };
  }, []);

  const handleSaveReferral = async (e) => {
    e.preventDefault();
    setRefBusy(true);
    setRefMsg('');
    setRefError('');
    try {
      const updated = await api.updateWalletConfig({
        referrerRewardAmount: Number(refConfig.referrerRewardAmount),
        referredRewardAmount: Number(refConfig.referredRewardAmount),
        isActive: refConfig.isActive,
      });
      setRefConfig(updated);
      setRefMsg('Referral reward settings updated!');
      setTimeout(() => setRefMsg(''), 3000);
    } catch (err) {
      setRefError(err.message || 'Failed to update referral reward settings');
    } finally {
      setRefBusy(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader title="Settings" sub="Configure platform details, referral rewards, payments and notifications." />

      {/* Live Referral Reward Settings */}
      <form className="max-w-5xl" onSubmit={handleSaveReferral}>
        <Card className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand">
                <Gift size={18} />
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Referral Reward Settings</h2>
                <p className="text-xs text-slate-500">Configure wallet reward amounts (QAR) for referrer (sender) and referred (receiver)</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-700">
              <span>{refConfig.isActive ? 'Active' : 'Inactive'}</span>
              <Toggle
                on={refConfig.isActive}
                onChange={(v) => setRefConfig((prev) => ({ ...prev, isActive: v }))}
              />
            </div>
          </div>

          {refLoading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-slate-500">
              <Loader2 size={16} className="animate-spin text-brand" /> Loading referral configuration...
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Referrer (Sender) Reward (QAR)
                <input
                  type="number"
                  min={0}
                  step="1"
                  required
                  className="field mt-1.5 font-normal"
                  value={refConfig.referrerRewardAmount}
                  onChange={(e) =>
                    setRefConfig((prev) => ({ ...prev, referrerRewardAmount: e.target.value }))
                  }
                />
              </label>

              <label className="block text-sm font-semibold">
                Referred (Receiver) Reward (QAR)
                <input
                  type="number"
                  min={0}
                  step="1"
                  required
                  className="field mt-1.5 font-normal"
                  value={refConfig.referredRewardAmount}
                  onChange={(e) =>
                    setRefConfig((prev) => ({ ...prev, referredRewardAmount: e.target.value }))
                  }
                />
              </label>
            </div>
          )}

          {refError && (
            <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              <AlertCircle size={15} /> {refError}
            </p>
          )}

          <div className="flex items-center gap-4">
            <button type="submit" className="btn-primary" disabled={refBusy || refLoading}>
              {refBusy ? 'Saving...' : 'Save Referral Settings'}
            </button>
            {refMsg && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600">
                <CheckCircle2 size={16} /> {refMsg}
              </span>
            )}
          </div>
        </Card>
      </form>

      <form className="grid max-w-5xl gap-6 lg:grid-cols-2" onSubmit={(e) => { e.preventDefault(); setSaved(true); }}>
        <Card className="space-y-4 p-6"><h2 className="text-lg font-extrabold">General</h2>
          <In k="name" label="Platform name" /><In k="email" label="Support email" type="email" /><In k="phone" label="Support phone" /></Card>
        <Card className="space-y-4 p-6"><h2 className="text-lg font-extrabold">Payments</h2>
          <label className="block text-sm font-semibold">Currency
            <select className="field mt-1.5 font-normal" value={s.currency} onChange={(e) => set({ currency: e.target.value })}><option>QAR</option><option>USD</option></select></label>
          <In k="commission" label="Platform commission (%)" type="number" />
          <label className="block text-sm font-semibold">Provider payout cycle
            <select className="field mt-1.5 font-normal" value={s.payout} onChange={(e) => set({ payout: e.target.value })}><option>Daily</option><option>Weekly</option><option>Monthly</option></select></label></Card>
        <Card className="space-y-4 p-6 lg:col-span-2"><h2 className="text-lg font-extrabold">Notifications</h2>
          {[['emailN', 'Email notifications'], ['smsN', 'SMS notifications'], ['newBooking', 'Alert on new booking']].map(([k, l]) => (
            <div key={k} className="flex items-center justify-between text-sm font-medium">{l}<Toggle on={s[k]} onChange={(v) => set({ [k]: v })} /></div>))}</Card>
        <div className="flex items-center gap-4"><button className="btn-primary">Save Changes</button>{saved && <span className="text-sm font-medium text-green-600">Saved (in memory only).</span>}</div>
      </form>
    </div>
  );
}
