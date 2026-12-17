import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Heart } from 'lucide-react';
import { Button, Card, useToast } from '../components/ui';
import { useSettings } from '../contexts/SettingsContext';
import { isValidClaim, saveDonationClaim, submitDonationClaimCloud } from '../lib/donation';
import { useAuth } from '../contexts/AuthContext';
import { BINANCE_QR_DATA_URI, DONATE_QR_DATA_URI } from '../lib/donateQr';

export default function DonatePage() {
  const { t } = useSettings();
  const { user } = useAuth();
  const { show } = useToast();
  const [tab, setTab] = useState<'bangla' | 'binance'>('bangla');
  const [paid, setPaid] = useState(false);
  const [txn, setTxn] = useState('');
  const [amount, setAmount] = useState('');

  const submit = async () => {
    if (!isValidClaim(txn)) { show(t('Please enter your transaction ID.'), 'error'); return; }
    if (!user?.email) { show(t('Please sign in first so we can verify your donation.'), 'error'); return; }
    const err = await submitDonationClaimCloud({ userId: user.id, email: user.email, amount: amount.trim() || undefined, method: tab === 'bangla' ? 'mfs' : 'crypto', transactionId: txn });
    if (err) { show(t('Could not save verification. Please try again.'), 'error'); return; }
    saveDonationClaim({ transactionId: txn, amount: amount.trim() || undefined });
    setPaid(true);
    show(t('Thank you so much for supporting Hangul 60! ❤️'), 'success');
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 pb-24">
      <Link to="/profile" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white">
        <ArrowLeft size={17} /> {t('Back')}
      </Link>
      <div className="text-center">
        <Heart className="mx-auto text-rose-400" size={42} />
        <h1 className="mt-3 text-3xl font-black">{t('Support Hangul 60')}</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-400">{t('Hangul 60 is free. If it helped you, you can donate any amount with Bangla QR — from any bank or mobile banking app.')}</p>
      </div>

      {paid ? (
        <Card className="space-y-4 p-8 text-center">
          <CheckCircle2 size={72} className="mx-auto text-emerald-400" />
          <h2 className="text-2xl font-black">{t('Thank you so much! ❤️')}</h2>
          <p className="text-sm leading-6 text-slate-300">{t('Your support keeps Hangul 60 free for every absolute beginner. Your transaction ID is saved and will be verified manually.')}</p>
          <Link to="/profile"><Button className="w-full justify-center">{t('Back')}</Button></Link>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3" role="tablist" aria-label={t('Donate')}>
            <button role="tab" aria-selected={tab === 'bangla'} onClick={() => setTab('bangla')} className={`min-h-14 rounded-2xl border px-3 py-3 font-bold ${tab === 'bangla' ? 'border-accent/70 bg-accent/15 text-accent' : 'border-white/10 hover:bg-white/5'}`}>{t('Pay With MFS')}</button>
            <button role="tab" aria-selected={tab === 'binance'} onClick={() => setTab('binance')} className={`min-h-14 rounded-2xl border px-3 py-3 font-bold ${tab === 'binance' ? 'border-accent/70 bg-accent/15 text-accent' : 'border-white/10 hover:bg-white/5'}`}>{t('Pay With Crypto')}</button>
          </div>

          <Card className="p-4 sm:p-6">
            <p className="text-center text-sm leading-6 text-slate-400">
              {tab === 'bangla'
                ? t('Scan with any Bangla QR supported bank or mobile banking app (bKash, Nagad, Rocket, bank app) and pay any amount.')
                : t('Scan with the Binance app to pay any amount.')}
            </p>
            <div className="mx-auto mt-5 w-full max-w-[540px] rounded-[2rem] bg-white p-3 shadow-2xl sm:p-5">
              <img
                src={tab === 'bangla' ? DONATE_QR_DATA_URI : BINANCE_QR_DATA_URI}
                alt={tab === 'bangla' ? 'Bangla QR — scan to pay' : 'Binance — scan with Binance App to pay'}
                className="block aspect-square h-auto w-full object-contain"
                width={600}
                height={600}
              />
            </div>
            <p className="mt-4 text-center text-xs text-slate-400">{tab === 'bangla' ? 'Bangla QR · bKash / Nagad / Rocket / bank app' : 'Binance'}</p>
            <p className="mt-2 text-center text-lg font-black">{t('Scan to pay · Any amount')}</p>
          </Card>

          <Card className="space-y-3 p-5">
            <h2 className="font-bold">{t('After payment, verify here')}</h2>
            <p className="text-sm leading-6 text-slate-400">{t('Enter the transaction ID from your payment app. We will check it manually — verification is not automatic. You can also keep a screenshot of the payment receipt.')}</p>
            <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="numeric" placeholder={t('Amount (BDT, optional)')} className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 outline-none focus:border-accent/60" />
            <input value={txn} onChange={(e) => setTxn(e.target.value)} placeholder={t('Transaction ID')} className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 outline-none focus:border-accent/60" />
            <Button onClick={() => void submit()} className="min-h-12 w-full justify-center">{t('I paid — verify')}</Button>
          </Card>
        </>
      )}
    </div>
  );
}
