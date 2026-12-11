import { describe, expect, it } from 'vitest';
import { extractVin } from '@/lib/vin';

describe('extractVin', () => {
  it('uppercases, strips spaces and symbols', () => {
    expect(extractVin('vin: wba 3a5c5-1df58 6012')).toBe('WBA3A5C51DF586012');
  });
  it('replaces O/Q with 0 and I with 1', () => {
    expect(extractVin('XW8ZZZ6IZOG0Q1234')).toBe('XW8ZZZ61Z0G001234');
  });
  it('pulls the 17-char code out of surrounding text', () => {
    expect(extractVin('Model L9\nLGWEF6A55NH123456\n2024')).toBe('LGWEF6A55NH123456');
  });
  it('falls back to the longest token when no 17-char code', () => {
    expect(extractVin('AB 1234567890')).toBe('1234567890');
  });
});
