import { loadStudyVocabForCollection } from '@/modules/content/server-catalog';
import { StudyClient } from '@/components/study-client';

export default async function StudyModePage({
  params,
}: {
  params: Promise<{ collectionId: string }>;
}) {
  const { collectionId } = await params;
  const deck = await loadStudyVocabForCollection(collectionId, 30);

  return <StudyClient items={deck.items} sentences={deck.sentences} />;
}
