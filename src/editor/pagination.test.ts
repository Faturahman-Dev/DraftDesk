import { describe, expect, it } from 'vitest';
import { estimateBlockLines, getLinesPerPage } from './pagination';
import { computeSmartTypeSuggestions } from './extensions/smartType';
import type { SmartTypeLists } from '../types/screenplay';

describe('Screenplay pagination & SmartType engine', () => {
  it('calculates industry-standard line heights for US Letter and A4', () => {
    expect(getLinesPerPage('letter')).toBe(54);
    expect(getLinesPerPage('a4')).toBe(58);
    expect(estimateBlockLines('sceneHeading', 'INT. COFFEE SHOP - DAY', true)).toBe(1);
    expect(estimateBlockLines('sceneHeading', 'EXT. STREET - NIGHT', false)).toBe(3);
    // 70-character dialogue line wraps at 35 chars per line -> 2 lines, 0 top margin
    expect(estimateBlockLines('dialogue', 'a'.repeat(70), false)).toBe(2);
  });

  it('computes SmartType completions for prefixes, locations, times, characters, and extensions', () => {
    const lists: SmartTypeLists = {
      characters: ['MAYA', 'RAMA', 'NADIA'],
      locations: ['STATION DISPATCH BOOTH', 'PLATFORM 4'],
      timesOfDay: ['DAY', 'NIGHT', 'PAGI', 'MALAM', 'CONTINUOUS'],
      extensions: ['(V.O.)', '(O.S.)', "(CONT'D)"],
    };

    const prefixMatches = computeSmartTypeSuggestions('sceneHeading', 'IN', lists);
    expect(prefixMatches.map((m) => m.replacement)).toContain('INT. ');

    const locMatches = computeSmartTypeSuggestions('sceneHeading', 'INT. STA', lists);
    expect(locMatches[0].replacement).toBe('INT. STATION DISPATCH BOOTH - ');

    const timeMatches = computeSmartTypeSuggestions(
      'sceneHeading',
      'INT. STATION DISPATCH BOOTH - NI',
      lists
    );
    expect(timeMatches[0].replacement).toBe('INT. STATION DISPATCH BOOTH - NIGHT');

    const charMatches = computeSmartTypeSuggestions('character', 'MA', lists);
    expect(charMatches[0].replacement).toBe('MAYA');

    const extMatches = computeSmartTypeSuggestions('character', 'MAYA (V', lists);
    expect(extMatches[0].replacement).toBe('MAYA (V.O.)');
  });
});
