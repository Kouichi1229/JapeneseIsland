'use client';

import dynamic from 'next/dynamic';
import { getShirakawaCopy } from '../../data/shirakawa/ui';
import { useI18n } from '../../i18n/LocaleProvider';

const ShirakawaIslandPage = dynamic(
  () => import('../../components/islands/shirakawa/ShirakawaIslandPage'),
  { ssr: false, loading: () => <ShirakawaLoading /> },
);

function ShirakawaLoading() {
  const { locale } = useI18n();
  return <main className="shirakawa-page">
    <div className="shirakawa-loading">{getShirakawaCopy(locale).loading}</div>
  </main>;
}

export default function ShirakawaPage() {
  return <ShirakawaIslandPage />;
}
