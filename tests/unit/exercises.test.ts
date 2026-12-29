import { describe, expect, it } from 'vitest';
import {
  buildContextExercise,
  buildControlledClozeExercise,
  buildControlledReorderExercise,
  buildRecallExercise,
  buildRecognitionExercise,
  gradeExerciseResponse,
} from '@/modules/practice/exercises';

const vocab = [
  { id: '1', traditional: '你好', pinyin: 'nǐ hǎo', meaningEn: 'hello', meaningVi: 'xin chào' },
  { id: '2', traditional: '謝謝', pinyin: 'xièxie', meaningEn: 'thank you', meaningVi: 'cảm ơn' },
  { id: '3', traditional: '咖啡', pinyin: 'kāfēi', meaningEn: 'coffee', meaningVi: 'cà phê' },
  { id: '4', traditional: '請', pinyin: 'qǐng', meaningEn: 'please', meaningVi: 'xin mời' },
];

const sentence = {
  id: 's1',
  traditional: '你好，請問你要喝咖啡嗎？',
  pinyin: 'Nǐ hǎo, qǐngwèn nǐ yào hē kāfēi ma?',
  translationEn: 'Hello, would you like to drink coffee?',
  translationVi: 'Xin chào, bạn muốn uống cà phê không?',
  targetWord: '咖啡',
  tokens: ['你好', '請問', '你要', '喝', '咖啡', '嗎'],
};

describe('Deterministic practice exercises & graders (E04, INV-7)', () => {
  it('builds and grades recognition, recall, and context exercises', () => {
    const rec = buildRecognitionExercise(vocab[0]!, vocab, 'en', 1);
    expect(gradeExerciseResponse(rec, 'hello').isCorrect).toBe(true);
    expect(gradeExerciseResponse(rec, 'coffee').isCorrect).toBe(false);

    const rcl = buildRecallExercise(vocab[2]!, vocab, 'vi', 2);
    expect(gradeExerciseResponse(rcl, '咖啡').isCorrect).toBe(true);

    const ctx = buildContextExercise(sentence, ['Good night.'], 'en', 3);
    expect(gradeExerciseResponse(ctx, sentence.translationEn).isCorrect).toBe(true);
  });

  it('marks cloze and reorder explicitly as controlled production', () => {
    const cloze = buildControlledClozeExercise(sentence, ['你好', '謝謝'], 'en', 4);
    expect(cloze.isControlledProduction).toBe(true);
    expect(gradeExerciseResponse(cloze, '咖啡').productionScope).toBe('controlled_only');

    const reorder = buildControlledReorderExercise(sentence, 'vi', 5);
    expect(reorder.isControlledProduction).toBe(true);
    expect(reorder.scrambledTokens?.join('')).not.toBe(sentence.tokens.join(''));
    expect(gradeExerciseResponse(reorder, sentence.tokens).isCorrect).toBe(true);
  });
});
