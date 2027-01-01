import { HomeClient } from '@/components/home-client';
import { loadLearnerDashboardSummary } from '@/modules/progress/server-summary';

export default async function HomePage() {
  const summary = await loadLearnerDashboardSummary();
  return <HomeClient summary={summary} />;
}
