/**
 * Decide how to route a message typed below the whiteboard.
 * - send: put it in the DSH composer and submit through the normal Session path
 * - append: never overwrite an existing chat draft; append and let the user send it
 * - empty/busy: do nothing
 */
export function planBoardSend(draft, text, phase = 'plain') {
  const clean = String(text ?? '').trim();
  if (!clean) return { kind: 'empty' };
  if (phase && phase !== 'plain') return { kind: 'busy' };
  const current = String(draft ?? '');
  if (current.trim() !== '') {
    return { kind: 'append', draft: `${current.replace(/\s+$/, '')}\n${clean}` };
  }
  return { kind: 'send', draft: clean };
}
