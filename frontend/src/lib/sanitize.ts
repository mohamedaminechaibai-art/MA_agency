/** Remove characters that can turn typed text into HTML or a script link. */
export function cleanText(value: string): string {
  return value.replace(/[<>]/g, '').replace(/javascript\s*:/gi, '').replace(/data:text\/html/gi, '')
}
