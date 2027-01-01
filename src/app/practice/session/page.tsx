import { loadStudyVocabForCollection } from '@/modules/content/server-catalog';
import { PracticeSessionClient } from '@/components/practice-session-client';

export default async function PracticeSessionPage() {
  const catalog = await loadStudyVocabForCollection(undefined, 12);
  return (
    <PracticeSessionClient
      vocabItems={catalog.items}
      sentenceItems={catalog.sentences}
    />
  );
}
