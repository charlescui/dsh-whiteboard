import { useEffect, useRef, useState, createElement as h } from 'react';
import { Icon } from './icons.jsx';
import { planBoardSend } from './composer.js';

const MAX_INPUT = 12000;
const EMPTY_INPUT = Object.freeze({ draft: '', phase: 'plain', queue: [] });

/**
 * Text side of the whiteboard interaction dock. It sends through the same
 * Session prompt path as the main composer, choosing `steer` while a turn is
 * running so a student's interjection reaches the teacher at the next step.
 * Older embedders without a Session control keep the InputActions fallback.
 */
export function BoardComposer({ t, client, running = false, inputActions, useInput }) {
  const [value, setValue] = useState('');
  const [notice, setNotice] = useState('');
  const [submission, setSubmission] = useState(null);
  const textareaRef = useRef(null);
  const noticeTimerRef = useRef(null);
  const useInputState = typeof useInput === 'function' ? useInput : selector => selector(EMPTY_INPUT);
  const draft = useInputState(state => state.draft) ?? '';
  const phase = useInputState(state => state.phase) ?? 'plain';
  const queue = useInputState(state => state.queue) ?? [];
  const sending = phase !== 'plain';
  const busy = sending || Boolean(submission);
  const queued = Array.isArray(queue) ? queue.length : 0;

  useEffect(() => () => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
  }, []);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(132, Math.max(40, textarea.scrollHeight))}px`;
  }, [value]);

  const flash = message => {
    setNotice(message);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => {
      noticeTimerRef.current = null;
      setNotice('');
    }, 4200);
  };

  const submit = async () => {
    const text = value.trim();
    if (!text || busy || (!client && !inputActions)) return;
    if (typeof client?.sendMessage === 'function' && typeof client?.sendPrompt === 'function') {
      const mode = running ? 'steer' : 'queue';
      setNotice('');
      setSubmission(mode);
      try {
        const result = await client.sendMessage(text, mode);
        if (!result?.ok) throw new Error(result?.error || t('composer.error'));
        // Preserve a follow-up typed while the first submission was in flight.
        setValue(current => current === value ? '' : current);
        flash(mode === 'steer' ? t('composer.steered') : t('composer.sent'));
      } catch (error) {
        flash(t('composer.error').replace('{message}', error instanceof Error ? error.message : String(error)));
      } finally {
        setSubmission(null);
        requestAnimationFrame(() => textareaRef.current?.focus({ preventScroll: true }));
      }
      return;
    }
    if (!inputActions || sending) return;
    try {
      const plan = planBoardSend(draft, text, phase);
      if (plan.kind === 'busy' || plan.kind === 'empty') return;
      if (plan.kind === 'append') {
        // Never overwrite or silently submit an existing chat draft.
        inputActions.setDraft(plan.draft);
        setValue('');
        flash(t('composer.appended'));
      } else {
        inputActions.setDraft(plan.draft);
        inputActions.submit();
        setValue('');
        flash(t('composer.sent'));
      }
      requestAnimationFrame(() => textareaRef.current?.focus({ preventScroll: true }));
    } catch (error) {
      flash(t('composer.error').replace('{message}', error instanceof Error ? error.message : String(error)));
    }
  };

  const statusText = notice || (
    sending
      ? t('composer.sending')
      : submission
        ? (submission === 'steer' ? t('composer.sendingSteer') : t('composer.sending'))
        : running
          ? t('composer.interjectHint')
          : queued > 0
            ? t('composer.queued').replace('{count}', String(queued))
            : t('composer.hint')
  );

  return (
    <form
      className="dsh-wb-composer"
      onSubmit={event => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="dsh-wb-composer-field">
        <textarea
          ref={textareaRef}
          className="dsh-wb-composer-input"
          rows={1}
          value={value}
          maxLength={MAX_INPUT}
          placeholder={running ? t('composer.interjectPlaceholder') : t('composer.placeholder')}
          aria-label={t('composer.aria')}
          onChange={event => setValue(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent?.isComposing) {
              event.preventDefault();
              void submit();
            }
          }}
        />
        <div className={`dsh-wb-composer-status ${notice ? 'is-notice' : ''}`} aria-live="polite">
          <span>{statusText}</span>
          {value.length > 1000 && <span className="dsh-wb-composer-count">{value.length}/{MAX_INPUT}</span>}
        </div>
      </div>
      <button
        type="submit"
        className={`dsh-wb-composer-send ${running ? 'is-interject' : ''}`}
        disabled={!value.trim() || busy || (!client && !inputActions)}
        title={running ? t('composer.interject') : t('composer.send')}
        aria-label={running ? t('composer.interject') : t('composer.send')}
      >
        <Icon name="send" size={16} strokeWidth={1.9} />
        <span>{running ? t('composer.interject') : t('composer.send')}</span>
      </button>
    </form>
  );
}
