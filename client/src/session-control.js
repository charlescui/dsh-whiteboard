/**
 * Send one whiteboard composer/voice message through the same Session prompt
 * path as DSH's main composer. While a turn is running, mode `steer` lets the
 * student interject into the next step; `queue` is used when the teacher is idle.
 * Kept outside React so the admission/echo contract can be unit-tested.
 */
export function createSessionPromptSender(sessions, sessionId) {
  return async (text, mode = 'queue', image = null, preempt = false) => {
    const clean = String(text ?? '').trim();
    if (!clean) return { ok: false, error: '不能发送空白消息。' };
    const binding = sessions?.binding?.(sessionId);
    const session = binding?.session;
    if (!session) return { ok: false, error: '当前会话还在准备中，请稍等一秒再试。' };
    let handle;
    try {
      const attachments = image ? [{ type: 'image', value: image }] : [];
      const content = [];
      if (image) content.push({
        type: 'image', mediaType: 'image/png', name: image.name,
        data: image.previewUrl.slice('data:image/png;base64,'.length),
      });
      content.push({ type: 'text', text: clean });
      // DSH's cancel preserves the inbox. Submitting *after* it wakes a new
      // turn, even while the old driver is unwinding. Never enqueue twice.
      if (preempt && mode === 'steer' && session.cancel) {
        try { await session.cancel(); } catch { /* fall back to ordinary steering */ }
      }
      handle = session.beginSubmission({ mode, text: clean, attachments });
      const result = await session.prompt(content, mode, undefined, handle.requestId);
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
