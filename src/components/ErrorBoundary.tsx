import { Component, type ReactNode } from 'react';
import { Button, Card } from './ui';
import { useSettings } from '../contexts/SettingsContext';

interface BoundaryProps {
  children: ReactNode;
  t: (key: string) => string;
}

interface State {
  failed: boolean;
}

/**
 * Last line of defence: a render error anywhere in the app previously left a
 * blank screen. Now the student gets a recovery panel instead. Saved progress
 * lives outside the failing component, so it is not affected.
 */
class Boundary extends Component<BoundaryProps, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown): void {
    console.error('HANGUL 60 render error:', error);
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    const { t } = this.props;
    return (
      <main className="mx-auto max-w-xl px-4 py-16">
        <Card className="space-y-4 text-center">
          <p className="eyebrow">HANGUL 60</p>
          <h1 className="text-2xl font-semibold text-ivory">{t('Something went wrong')}</h1>
          <p className="text-sm text-[#a9a295]">
            {t('This page hit an unexpected error. Your saved progress is safe — try again, or reload the app.')}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button type="button" onClick={() => this.setState({ failed: false })}>
              {t('Try again')}
            </Button>
            <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
              {t('Reload the app')}
            </Button>
          </div>
        </Card>
      </main>
    );
  }
}

export function ErrorBoundary({ children }: { children: ReactNode }) {
  const { t } = useSettings();
  return <Boundary t={t}>{children}</Boundary>;
}
