import { describe, expect, it } from 'vitest'
import { runCli } from './cli.ts'
import { parseResponse } from './envelope.ts'

describe('argument refusals', () => {
  it('names the value a --limit refused', async () => {
    const result = await runCli(['search', 'button', '--limit', 'abc'])
    expect(result.exitCode).toBe(2)
    expect(result.stderr).toBe('--limit must be a positive integer, not "abc".\n')
    expect((await runCli(['search', 'button', '--limit', '0'])).stderr).toContain('not "0"')
  })

  it('says where the global options are when an option is unknown', async () => {
    const own = await runCli(['search', 'button', '--bogus'])
    expect(own.stderr).toBe('Unknown option --bogus. search takes --limit, --type; global options: astryx-vue --help\n')
    const none = await runCli(['build', '--bogus'])
    expect(none.stderr).toBe('Unknown option --bogus. build takes no options of its own; global options: astryx-vue --help\n')
    const first = await runCli(['--bogus', 'doctor'])
    expect(first.stderr).toBe('Unknown option --bogus; global options: astryx-vue --help\n')
    const json = await runCli(['doctor', '--bogus', '--json'])
    expect(parseResponse(json.stdout)).toMatchObject({ code: 'ERR_INVALID_OPTION', error: expect.stringContaining('global options: astryx-vue --help') })
  })

  it('refuses an extra word after the one theme name', async () => {
    const result = await runCli(['theme', 'butter', 'extra', '--json'])
    expect(result.exitCode).toBe(2)
    expect(parseResponse(result.stdout)).toMatchObject({ code: 'ERR_INVALID_ARGUMENT' })
  })
})

describe('search with no match', () => {
  it.each([
    ['component', 'component --list'],
    ['composable', 'composable --list'],
    ['doc', 'docs --list'],
    ['template', 'template --list'],
  ])('points a --type %s search at its listing', async (type, listing) => {
    const result = await runCli(['search', 'zzqqxxvv', '--type', type])
    expect(result.stdout).toContain(`No matches for "zzqqxxvv". Try a broader term, or browse: astryx-vue ${listing}`)
  })

  it('keeps the language in the listing it points at', async () => {
    const result = await runCli(['search', 'zzqqxxvv', '--type', 'doc', '--zh'])
    expect(result.stdout).toContain('astryx-vue docs --list --zh')
  })
})

describe('template --type that leaves a template out', () => {
  it('says the filter left it out, and which type it has', async () => {
    const result = await runCli(['template', 'login-card', '--type', 'block'])
    expect(result.exitCode).toBe(1)
    expect(result.stderr).toContain('--type block leaves out template "login-card", which is a page template.')
    const json = await runCli(['template', 'login-card', '--type', 'block', '--json'])
    expect(parseResponse(json.stdout)).toMatchObject({ code: 'ERR_UNKNOWN_TEMPLATE', suggestions: [{ name: 'login-card', reason: 'page template' }] })
  })

  it('still reports a name that matches nothing as unknown', async () => {
    const result = await runCli(['template', 'zzqqxxvv', '--type', 'block'])
    expect(result.stderr).toContain('No block template named "zzqqxxvv".')
  })

  it('refuses a --type outside page or block, with or without a name', async () => {
    expect((await runCli(['template', '--type', 'nope'])).exitCode).toBe(2)
    expect((await runCli(['template', 'login-card', '--type', 'nope'])).exitCode).toBe(2)
  })

  it('marks a template that is not ready in the bare list', async () => {
    const result = await runCli(['template'])
    expect(result.stdout).toContain('(not ready)')
  })
})

describe('printed commands keep the language and size of the run', () => {
  it('adds --zh to the commands a component read prints', async () => {
    const zh = await runCli(['component', 'Button', '--zh'])
    expect(zh.stdout).toContain('astryx-vue component Button --detail full --zh')
    const en = await runCli(['component', 'Button'])
    expect(en.stdout).toContain('astryx-vue component Button --detail full`')
    expect(en.stdout).not.toContain('--zh')
  })

  it('adds --zh to a composable hint, and keeps --zh --dense on search results', async () => {
    const hint = await runCli(['component', 'useClipboard', '--zh'])
    expect(hint.stdout).toContain('astryx-vue composable useClipboard --zh')
    const dense = await runCli(['search', 'button', '--zh', '--dense', '--type', 'component'])
    expect(dense.stdout).toMatch(/→ astryx-vue component Button --zh --dense/)
  })

  it('adds --zh to the components a template read tells to read, and keeps JSON bare', async () => {
    const text = await runCli(['template', 'login-card', '--zh'])
    expect(text.stdout).toMatch(/astryx-vue component [\w ]+ --zh\b/)
    const json = await runCli(['search', 'button', '--zh', '--type', 'component', '--json'])
    expect(json.stdout).not.toContain('--zh')
  })
})
