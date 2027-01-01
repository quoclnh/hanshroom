import { describe, expect, it } from 'vitest';
import {
  convertToTraditionalTW,
  generateSentencePinyin,
  parseCsv,
  parseLevel,
} from '../../tools/content-pipeline/import-user-dataset';

describe('User dataset importer parser (vocabulary.csv & grammar.json)', () => {
  it('parses RFC 4180 CSV with quoted multiline fields', () => {
    const sample =
      '\uFEFFNo,Difficulty,Word,Pinyin,Part of speech,Sino-Vietnamese,Translation,Examples,English translations,Vietnamese translations,English translation\n' +
      '1,1,愛,ài,動,ÁI,"yêu, thích","從來就沒有徒勞的愛情。\n我愛你。","Never love in vain.\nI love you.","Tình yêu không bao giờ là vô ích.\nAnh yêu em.",love\n';
    const rows = parseCsv(sample);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.Word).toBe('愛');
    expect(rows[0]?.Translation).toBe('yêu, thích');
    expect(rows[0]?.['English translation']).toBe('love');
    expect(rows[0]?.Examples?.split('\n')).toHaveLength(2);
    expect(rows[0]?.['English translations']?.split('\n')).toHaveLength(2);
    expect(rows[0]?.['Vietnamese translations']?.split('\n')).toHaveLength(2);
  });

  it('normalizes Difficulty labels with secondary senses into L1–L4', () => {
    expect(parseLevel('1')).toBe('L1');
    expect(parseLevel('1（2）（4）')).toBe('L1');
    expect(parseLevel('2（7-9）')).toBe('L2');
    expect(parseLevel('3（5）')).toBe('L3');
    expect(parseLevel('4（7-9）')).toBe('L4');
  });

  it('converts Simplified grammar examples to Traditional Taiwan Chinese and generates Pinyin', () => {
    const trad = convertToTraditionalTW('他不但会说汉语，而且说得很流利。');
    expect(trad).toContain('會說漢語');
    expect(trad).toContain('流利');

    const py = generateSentencePinyin(trad);
    expect(py.toLowerCase()).toContain('hàn');
    expect(py.toLowerCase()).toContain('liú');
    expect(py).not.toMatch(/\s[，。]/);
  });
});
