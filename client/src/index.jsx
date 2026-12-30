import { createElement as h } from 'react';
import { NS, zh, en } from './locales.js';
import { WhiteboardClient } from './runtime.js';
import { WhiteboardCard } from './WhiteboardCard.jsx';
import { createSessionPromptSender } from './session-control.js';

export const inject = ['slots', 'locale', 'connection', 'sessions'];

/**
 * Browser entry for the shared whiteboard. One client store per Session feeds
 * the chat-dock card and the full whiteboard overlay; all writes go through the
 * Host's authenticated `/whiteboard` RPC channel.
 */
export function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-whiteboard: locale dictionaries');
  const clients = new Map();
  const clientFor = sessionId => {
    let client = clients.get(sessionId);
    if (!client) {
      client = new WhiteboardClient({
        sessionId,
        fallbackError: zh['error.generic'],
        rpcCall: (endpoint, payload, signal) => ctx.connection.rpc.call('/whiteboard', endpoint, payload, signal),
        openVoiceSocket: () => ctx.connection.openWebSocket('/whiteboard/voice'),
        sendPrompt: createSessionPromptSender(ctx.sessions, sessionId),
      });
      clients.set(sessionId, client);
    }
    return client;
  };

  ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
    name: 'conversation.composer.dock',
    id: 'dsh-whiteboard-card',
    order: 20,
    locale: NS,
    inject: sessionId => ({ client: clientFor(sessionId), fileActions: ctx.get?.('fileActions') }),
  }, WhiteboardCard));

  ctx.effect(() => () => {
    for (const client of clients.values()) client.stopSync();
    clients.clear();
  }, 'dsh-whiteboard: stop session sync');
}
