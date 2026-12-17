import { useState } from 'react';
import { Heart, X, CheckCircle2 } from 'lucide-react';
import { Card, Button, useToast } from './ui';
import { useSettings } from '../contexts/SettingsContext';
import { isValidClaim, loadDonationClaims, saveDonationClaim } from '../lib/donation';
import { DONATE_QR_DATA_URI, BINANCE_QR_DATA_URI } from '../lib/donateQr';

export function DonateCard() {
  const { t } = useSettings();
  const { show } = useToast();
  const [open, setOpen] = useState(false);
  const [paid, setPaid] = useState(false);
  const [txn, setTxn] = useState('');
  const [amount, setAmount] = useState('');
  const [tab, setTab] = useState<'bangla'|'binance'>('bangla');
  const [claims, setClaims] = useState(() => loadDonationClaims());

  const submit = () => {
    if (!isValidClaim(txn)) {
      show(t('Please enter your transaction ID.'), 'error');
      return;
    }
    setClaims(saveDonationClaim({ transactionId: txn, amount: amount.trim() || undefined }));
    setPaid(true);
    show(t('Thank you so much for supporting Hangul 60! ❤️'), 'success');
  };

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-bold"><Heart size={18} className="text-rose-400" /> {t('Support Hangul 60')}</h2>
          <p className="mt-1 text-sm text-slate-400">{t('Hangul 60 is free. If it helped you, you can donate any amount with Bangla QR — from any bank or mobile banking app.')}</p>
        </div>
        <Button onClick={() => { setOpen(true); setPaid(false); }}>
          <Heart size={16} /> {t('Donate')}
        </Button>
      </div>
      {claims.length > 0 && (
        <p className="text-xs text-slate-400">{t('Your last donation claim')}: {claims[0].transactionId} · {t('pending verification')}</p>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label={t('Donate')}>
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-white/10 bg-[#121826] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">{t('Support Hangul 60')}</h3>
                <p className="mt-1 text-sm text-slate-400">{t('Scan with any Bangla QR supported bank or mobile banking app (bKash, Nagad, Rocket, bank app) and pay any amount.')}</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label={t('Close')} className="rounded-full border border-white/10 p-2 hover:bg-white/5"><X size={16} /></button>
            </div>

            {!paid ? (
              <>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button onClick={() => setTab('bangla')} className={`rounded-xl border px-3 py-2 text-sm font-semibold ${tab==='bangla' ? 'border-accent/60 bg-accent/15 text-accent' : 'border-white/10 hover:bg-white/5'}`}>{t('Pay With MFS')}</button>
                  <button onClick={() => setTab('binance')} className={`rounded-xl border px-3 py-2 text-sm font-semibold ${tab==='binance' ? 'border-accent/60 bg-accent/15 text-accent' : 'border-white/10 hover:bg-white/5'}`}>{t('Pay With Crypto')}</button>
                </div>
                <img src={tab==='bangla' ? DONATE_QR_DATA_URI : BINANCE_QR_DATA_URI} alt={tab==='bangla' ? 'Bangla QR — scan to pay' : 'Binance — scan with Binance App to pay'} className="mx-auto mt-4 w-full max-w-[320px] rounded-2xl bg-white p-2" />
                {tab==='binance' ? <p className="mt-2 text-center text-xs text-slate-400">Binance · {t('Scan with the Binance app to pay any amount.')}</p> : <p className="mt-2 text-center text-xs text-slate-400">Bangla QR · bKash / Nagad / Rocket / bank app</p>}
                <p className="mt-3 text-center text-sm font-semibold">{t('Scan to pay · Any amount')}</p>
                <div className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-white/[.04] p-3">
                  <p className="text-sm font-semibold">{t('After payment, verify here')}</p>
                  <p className="text-xs text-slate-400">{t('Enter the transaction ID from your payment app. We will check it manually — verification is not automatic. You can also keep a screenshot of the payment receipt.')}</p>
                  <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="numeric" placeholder={t('Amount (BDT, optional)')} className="w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-sm outline-none focus:border-accent/60" />
                  <input value={txn} onChange={(e) => setTxn(e.target.value)} placeholder={t('Transaction ID')} className="w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-sm outline-none focus:border-accent/60" />
                  <Button onClick={submit} className="w-full justify-center">{t('I paid — verify')}</Button>
                </div>
              </>
            ) : (
              <div className="mt-6 space-y-3 text-center">
                <CheckCircle2 size={56} className="mx-auto text-emerald-400" />
                <h4 className="text-xl font-bold">{t('Thank you so much! ❤️')}</h4>
                <p className="text-sm text-slate-300">{t('Your support keeps Hangul 60 free for every absolute beginner. Your transaction ID is saved and will be verified manually.')}</p>
                <Button onClick={() => setOpen(false)} className="w-full justify-center">{t('Close')}</Button>
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
