/**
 * Send one whiteboard composer/voice message through the same Session prompt
 * path as DSH's main composer. While a turn is running, mode `steer` lets the
 * student interject into the next step; `queue` is used when the teacher is idle.
 * Kept outside React so the admission/echo contract can be unit-tested.
 */
export function createSessionPromptSender(sessions, sessionId) {
  return async (text, mode = 'queue') => {
    const clean = String(text ?? '').trim();
    if (!clean) return { ok: false, error: '不能发送空白消息。' };
    const binding = sessions?.binding?.(sessionId);
    const session = binding?.session;
    if (!session) return { ok: false, error: '当前会话还在准备中，请稍等一秒再试。' };
    let handle;
    try {
      handle = session.beginSubmission({ mode, text: clean, attachments: [] });
      const result = await session.prompt([{ type: 'text', text: clean }], mode, undefined, handle.requestId);
      if (!result?.ok) {
        try { handle.abandon(); } catch { /* The echo may already be retired. */ }
        return { ok: false, error: result?.error?.message || '发送失败' };
      }
      return { ok: true, mode };
    } catch (error) {
      try { handle?.abandon(); } catch { /* The echo may already be retired. */ }
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  };
}
