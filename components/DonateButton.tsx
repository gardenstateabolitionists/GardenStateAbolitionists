'use client';

import { capture } from '@/lib/analytics';
import { fireAdsConversion } from '@/lib/google-ads';
import { withUtm } from '@/lib/utm';

interface DonateButtonProps {
  href: string;
  variant: 'primary' | 'secondary';
  label: string;
  source: 'main_button';
  children?: React.ReactNode;
  className?: string;
}

/**
 * Thin client wrapper around the PayPal donate link so we can fire a PostHog
 * event before the user navigates to the external donation platform. Everything
 * else on /donate stays server-rendered.
 */
export default function DonateButton({ href, label, source, className }: DonateButtonProps) {
  // No link configured yet: say so rather than render a link to nowhere.
  if (!href) {
    return (
      <span aria-disabled="true" className={`${className ?? ''} opacity-60 cursor-not-allowed`}>
        ONLINE GIVING COMING SOON
      </span>
    );
  }
  // UTM-tag the hand-off so PostHog (on the return trip, if the user comes
  // back) can attribute the donation to the exact button they clicked.
  const tagged = withUtm(href, {
    source: 'gsa_website',
    medium: 'cta',
    campaign: 'donate',
    content: source,
  });
  return (
    <a
      href={tagged}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        capture('donate_clicked', { source });
        fireAdsConversion('donate');
      }}
      className={className}
    >
      {label}
    </a>
  );
}
