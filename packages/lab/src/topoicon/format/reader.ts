// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file reader.ts
 * @input Binary model bytes (`Uint8Array` or `ArrayBuffer`)
 * @output Exports Reader, MAGIC, isV3Bytes, toUint8, readEnum and formatNumber
 * @position Internal to Lab; the byte-level reader that core.ts parses with
 */

/** The model magic, "TPO3". */
export const MAGIC = [0x54, 0x50, 0x4F, 0x33]
/** An enum byte that points at the string table instead of the enum table. */
const ESCAPE = 0xFF

/** A forward-only cursor over model bytes: varints, raw runs and UTF-8 strings. */
export class Reader {
  private readonly data: Uint8Array
  private pos = 0

  constructor(bytes: Uint8Array) {
    this.data = bytes
  }

  eof(): boolean {
    return this.pos >= this.data.length
  }

  remaining(): number {
    return this.data.length - this.pos
  }

  u8(): number {
    if (this.pos >= this.data.length) {
      throw new Error('unexpected end of v3 data')
    }
    return this.data[this.pos++]
  }

  raw(n: number): Uint8Array {
    if (this.pos + n > this.data.length) {
      throw new Error('unexpected end of v3 data')
    }
    const out = this.data.subarray(this.pos, this.pos + n)
    this.pos += n
    return out
  }

  uvarint(): number {
    // Multiply instead of shift: bit operators truncate to 32 bits.
    let result = 0
    let shift = 0
    for (;;) {
      const b = this.u8()
      result += (b & 0x7F) * 2 ** shift
      if (!(b & 0x80)) {
        return result
      }
      shift += 7
      if (shift > 53) {
        throw new Error('uvarint too long')
      }
    }
  }

  svarint(): number {
    const n = this.uvarint()
    return n % 2 === 0 ? n / 2 : -((n - 1) / 2 + 1)
  }

  string(): string {
    const bytes = this.raw(this.uvarint())
    // Manual UTF-8 decode, so the parser does not need TextDecoder.
    let out = ''
    let i = 0
    while (i < bytes.length) {
      const b0 = bytes[i++]
      if (b0 < 0x80) {
        out += String.fromCharCode(b0)
      }
      else if ((b0 & 0xE0) === 0xC0) {
        const b1 = bytes[i++]
        out += String.fromCharCode(((b0 & 0x1F) << 6) | (b1 & 0x3F))
      }
      else if ((b0 & 0xF0) === 0xE0) {
        const b1 = bytes[i++]
        const b2 = bytes[i++]
        out += String.fromCharCode(
          ((b0 & 0x0F) << 12) | ((b1 & 0x3F) << 6) | (b2 & 0x3F),
        )
      }
      else {
        const b1 = bytes[i++]
        const b2 = bytes[i++]
        const b3 = bytes[i++]
        let cp
          = ((b0 & 0x07) << 18)
            | ((b1 & 0x3F) << 12)
            | ((b2 & 0x3F) << 6)
            | (b3 & 0x3F)
        cp -= 0x10000
        out += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 0x3FF))
      }
    }
    return out
  }
}

/** Returns true when `input` holds bytes that start with the model magic. */
export function isV3Bytes(input: unknown): boolean {
  let bytes: Uint8Array | null = null
  if (input instanceof Uint8Array) {
    bytes = input
  }
  else if (
    typeof ArrayBuffer !== 'undefined'
    && input instanceof ArrayBuffer
  ) {
    bytes = new Uint8Array(input)
  }
  if (!bytes || bytes.length < 4) {
    return false
  }
  for (let i = 0; i < 4; i++) {
    if (bytes[i] !== MAGIC[i]) {
      return false
    }
  }
  return true
}

export function toUint8(input: unknown): Uint8Array {
  // A Node Buffer is a Uint8Array, so the first branch accepts it too.
  if (input instanceof Uint8Array) {
    return input
  }
  if (typeof ArrayBuffer !== 'undefined' && input instanceof ArrayBuffer) {
    return new Uint8Array(input)
  }
  throw new TypeError('expected a Uint8Array or ArrayBuffer')
}

export function readEnum(
  r: Reader,
  table: string[],
  strings: string[],
): string | null {
  const b = r.u8()
  if (b === ESCAPE) {
    const s = strings[r.uvarint()]
    return s === '' ? null : s
  }
  if (b >= table.length) {
    throw new Error(`enum byte ${b} out of range`)
  }
  return table[b]
}

/**
 * Writes an integer mantissa with `decimals` fixed decimal places, e.g.
 * `formatNumber(-5, 2)` is `"-0.05"`. Leading zeros of the whole part drop.
 */
export function formatNumber(mantissa: number, decimals: number): string {
  const neg = mantissa < 0
  let digits = String(Math.abs(mantissa))
  while (digits.length < decimals + 1) {
    digits = `0${digits}`
  }
  let text: string
  if (decimals) {
    const whole = digits.slice(0, digits.length - decimals).replace(/^0+/, '')
    text = `${whole || '0'}.${digits.slice(digits.length - decimals)}`
  }
  else {
    text = digits
  }
  return (neg ? '-' : '') + text
}
