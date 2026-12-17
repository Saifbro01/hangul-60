import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Button, Card } from './ui';
import { useSettings } from '../contexts/SettingsContext';
import { loadDonationClaims } from '../lib/donation';

export function DonateCard() {
  const { t } = useSettings();
  const [claims] = useState(() => loadDonationClaims());
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-bold"><Heart size={18} className="text-rose-400" /> {t('Support Hangul 60')}</h2>
          <p className="mt-1 text-sm text-slate-400">{t('Hangul 60 is free. If it helped you, you can donate any amount with Bangla QR — from any bank or mobile banking app.')}</p>
        </div>
        <Link to="/donate"><Button><Heart size={16} /> {t('Donate')}</Button></Link>
      </div>
      {claims.length > 0 && (
        <p className="text-xs text-slate-400">{t('Your last donation claim')}: {claims[0].transactionId} · {t('pending verification')}</p>
      )}
    </Card>
  );
}
