/**
 * A command line as the text output prints it: the options that decide the
 * answer's language and size follow the run that printed it, so running the
 * line gives the same kind of answer. JSON keeps its commands bare.
 */
export function printedCommand(command: string, run: { locale: 'en' | 'zh', dense?: boolean }): string {
  return `${command}${run.locale === 'zh' ? ' --zh' : ''}${run.dense === true ? ' --dense' : ''}`
}
