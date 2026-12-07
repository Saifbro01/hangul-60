import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAvatar } from '../hooks/useAvatar';
import { Avatar, AvatarPicker } from '../components/Avatar';
import { Card, useToast } from '../components/ui';

/**
 * Dedicated avatar page. The Profile page only links here so the gallery
 * does not crowd the profile layout.
 */
export default function AvatarPage() {
  const { user, fullName } = useAuth();
  const { show } = useToast();
  const displayName = fullName || user?.email?.split('@')[0] || 'Guest';
  const avatar = useAvatar(displayName);

  const choose = async (id: string | null) => {
    const error = await avatar.choose(id);
    if (error) show(error, 'error');
    else show(id ? 'Avatar updated.' : 'Switched back to your initials.', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={16} /> Profile
        </Link>
        <p className="eyebrow mt-3">Profile</p>
        <h1 className="mt-2 text-[2.2rem] font-semibold leading-tight text-ivory md:text-[2.4rem]">
          Change Avatar or Set Avatar
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Pick one of the pre-designed avatars. It appears on your profile and in the app sidebar.
        </p>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar preset={avatar.preset} initials={avatar.initials} hue={avatar.hue} size={72} />
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{displayName}</p>
            <p className="text-sm text-slate-400">
              {avatar.preset ? `Avatar: ${avatar.preset.label}` : 'Using your initials'}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {avatar.signedIn
                ? 'Changes save to your account automatically.'
                : 'Changes save on this device automatically.'}
            </p>
          </div>
        </div>
        <Link
          to="/profile"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Done <ArrowRight size={15} />
        </Link>
      </Card>

      <Card>
        <AvatarPicker selectedId={avatar.selectedId} signedIn={avatar.signedIn} onSelect={choose} />
      </Card>
    </div>
  );
}
