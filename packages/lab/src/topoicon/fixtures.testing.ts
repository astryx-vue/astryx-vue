// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file fixtures.testing.ts
 * @input The test models in ./__fixtures__
 * @output Exports fixtureBytes, lucideModel and masterOf
 * @position Internal to Lab tests; shared by the topoicon tests
 */

import type { DecodedModel } from './format/decoder.js'
import type { Master, Variant } from './format/types.js'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { decodeModel, parse } from './format/decoder.js'

const FIXTURE_DIR = join(dirname(fileURLToPath(import.meta.url)), '__fixtures__')

/** The bytes of a file in the fixture folder. */
export function fixtureBytes(name: string): Uint8Array {
  return new Uint8Array(readFileSync(join(FIXTURE_DIR, name)))
}

let lucide: DecodedModel | undefined

/** The Lucide test model (outline, filled and duotone variants), decoded once. */
export function lucideModel(): DecodedModel {
  lucide ??= decodeModel(parse(fixtureBytes('lucide-tests.bin')))
  return lucide
}

function isMaster(v: Variant | undefined): v is Master {
  return !!v && Array.isArray((v as Partial<Master>).surfaces)
}

/** One master of a decoded icon. It throws when the variant is missing or is a coloring. */
export function masterOf(
  icon: { variants: Record<string, Variant> },
  variant = 'outline',
): Master {
  const v = icon.variants[variant]
  if (!isMaster(v))
    throw new Error(`no ${variant} master`)
  return v
}
