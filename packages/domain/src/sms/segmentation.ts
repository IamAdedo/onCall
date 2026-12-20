/**
 * SMS encoding classification and segment counting (FR-SMS-02).
 *
 * GSM 03.38 alphabet:
 * - Basic characters cost 1 septet.
 * - Extension characters (escape table) cost 2 septets.
 * - Anything outside the alphabet forces UCS-2 (UTF-16 code units).
 *
 * Segment budgets:
 * - GSM-7: 160 septets single, 153 per part when concatenated (UDH overhead).
 * - UCS-2: 70 units single, 67 per part when concatenated.
 */

export type SmsEncoding = 'GSM-7' | 'UCS-2';

export interface SmsClassification {
  readonly encoding: SmsEncoding;
  /** GSM-7 septets or UCS-2 UTF-16 code units. */
  readonly units: number;
  readonly segments: number;
}

const GSM7_BASIC =
  '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?' +
  '¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';

const GSM7_EXTENDED = '\f^{}\\[~]|€';

const GSM7_BASIC_SET = new Set(GSM7_BASIC);
const GSM7_EXTENDED_SET = new Set(GSM7_EXTENDED);

const GSM7_SINGLE = 160;
const GSM7_MULTI = 153;
const UCS2_SINGLE = 70;
const UCS2_MULTI = 67;

export function classifySms(text: string): SmsClassification {
  let gsm7Units = 0;
  let isGsm7 = true;

  for (const char of text) {
    if (GSM7_BASIC_SET.has(char)) {
      gsm7Units += 1;
    } else if (GSM7_EXTENDED_SET.has(char)) {
      gsm7Units += 2;
    } else {
      isGsm7 = false;
      break;
    }
  }

  if (isGsm7) {
    return {
      encoding: 'GSM-7',
      units: gsm7Units,
      segments: countSegments(gsm7Units, GSM7_SINGLE, GSM7_MULTI),
    };
  }

  // UCS-2: JS string length is the number of UTF-16 code units.
  const ucs2Units = text.length;
  return {
    encoding: 'UCS-2',
    units: ucs2Units,
    segments: countSegments(ucs2Units, UCS2_SINGLE, UCS2_MULTI),
  };
}

function countSegments(units: number, single: number, multi: number): number {
  if (units === 0) return 0;
  if (units <= single) return 1;
  return Math.ceil(units / multi);
}
