import { describe, expect, it } from 'vitest';
import { classifySms } from './segmentation.js';

/**
 * FR-SMS-02: deterministic GSM-7/UCS-2 detection and segmentation.
 * Golden table covering English, Hausa, emoji and mixed content.
 */
describe('FR-SMS-02 SMS segmentation', () => {
  describe('encoding detection', () => {
    it('uses GSM-7 for plain ASCII English', () => {
      expect(classifySms('Hello, come to the clinic at 10am.').encoding).toBe('GSM-7');
    });

    it('uses GSM-7 for Hausa text written with Latin characters', () => {
      expect(classifySms('Sannu, ka zo asibiti da misalin karfe goma.').encoding).toBe('GSM-7');
    });

    it('uses GSM-7 for GSM-specific accented characters', () => {
      expect(classifySms('Barka da yamma - èéùìòÇ ØøÅå').encoding).toBe('GSM-7');
    });

    it('uses UCS-2 when a character is outside the GSM-7 alphabet', () => {
      expect(classifySms('Take your medicine 😀').encoding).toBe('UCS-2');
    });

    it('counts extended GSM-7 characters as two septets', () => {
      // "€" is a GSM-7 extension character (escape + code).
      const result = classifySms('€');
      expect(result.encoding).toBe('GSM-7');
      expect(result.units).toBe(2);
    });
  });

  describe('segment counting', () => {
    it('returns 0 for an empty message', () => {
      expect(classifySms('').segments).toBe(0);
    });

    it('fits exactly 160 GSM-7 septets in one segment', () => {
      expect(classifySms('a'.repeat(160)).segments).toBe(1);
    });

    it('splits at 153 septets when concatenated (UDH overhead)', () => {
      expect(classifySms('a'.repeat(161)).segments).toBe(2);
      expect(classifySms('a'.repeat(306)).segments).toBe(2);
      expect(classifySms('a'.repeat(307)).segments).toBe(3);
    });

    it('counts 160 septets of extended characters as one segment', () => {
      // 80 × "€" = 160 septets.
      expect(classifySms('€'.repeat(80)).segments).toBe(1);
      expect(classifySms('€'.repeat(81)).segments).toBe(2);
    });

    it('fits exactly 70 UCS-2 code units in one segment', () => {
      expect(classifySms('😀'.repeat(35)).segments).toBe(1); // 70 UTF-16 units
    });

    it('splits UCS-2 at 67 code units when concatenated', () => {
      expect(classifySms('😀'.repeat(36)).segments).toBe(2); // 72 units
      expect(classifySms('😀'.repeat(68)).segments).toBe(3); // 136 units -> ceil(136/67)
    });

    it('treats an emoji as two UCS-2 units', () => {
      const result = classifySms('😀');
      expect(result.encoding).toBe('UCS-2');
      expect(result.units).toBe(2);
    });
  });
});
