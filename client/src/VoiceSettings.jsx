import { Fragment, useEffect, useRef, useState, createElement as h } from 'react';
import { Icon } from './icons.jsx';

function keyStatusKey(config) {
  if (config?.apiKeySource === 'stored') return 'voice.keySource.stored';
  if (config?.apiKeySource === 'env') return 'voice.keySource.env';
  return 'voice.keySource.none';
}

export function VoiceSettings({ t, client, config, onConfig, onClose }) {
  const panelRef = useRef(null);
  const [transcription, setTranscription] = useState('deepseek');
  const [model, setModel] = useState('qwen3.8-omni-flash-realtime');
  const [region, setRegion] = useState('cn-beijing');
  const [workspaceId, setWorkspaceId] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [advancedOpen, setAdvancedOpen] = useState(Boolean(config?.endpoint));

  useEffect(() => {
    if (!config) return;
    setTranscription(config.transcription === 'bailian' ? 'bailian' : 'deepseek');
    setModel(config.model || 'qwen3.8-omni-flash-realtime');
    setRegion(config.region || 'cn-beijing');
    setWorkspaceId(config.workspaceId || '');
    setEndpoint(config.endpoint || '');
    setAdvancedOpen(Boolean(config.endpoint));
  }, [config?.model, config?.region, config?.workspaceId, config?.endpoint, config?.apiKeySource, config?.transcription]);

  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);

  const save = async event => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setNotice(null);
    try {
      const trimmedKey = apiKey.trim();
      const isDeepSeek = transcription !== 'bailian';
      if (trimmedKey && !isDeepSeek) await client.call('voice.key.set', { apiKey: trimmedKey });
      const next = await client.call('voice.config.set', {
        patch: {
          transcription,
          model: model.trim(),
          region,
          workspaceId: workspaceId.trim(),
          endpoint: endpoint.trim(),
          autoSpeak: config?.autoSpeak ?? true,
        },
      });
      setApiKey('');
      onConfig(next);
      const incomplete = !isDeepSeek && !endpoint.trim() && !workspaceId.trim();
      setNotice({
        level: incomplete ? 'warn' : 'ok',
        key: incomplete ? 'voice.config.savedIncomplete' : trimmedKey ? 'voice.key.saved' : 'voice.config.saved',
      });
    } catch (error) {
      setNotice({ level: 'error', text: t('voice.config.error').replace('{message}', error instanceof Error ? error.message : String(error)) });
    } finally {
      setSaving(false);
    }
  };

  const clearKey = async () => {
    if (saving) return;
    setSaving(true);
    setNotice(null);
    try {
      const next = await client.call('voice.key.clear', {});
      setApiKey('');
      onConfig(next);
      setNotice({ level: 'ok', key: 'voice.key.removed' });
    } catch (error) {
      setNotice({ level: 'error', text: t('voice.config.error').replace('{message}', error instanceof Error ? error.message : String(error)) });
    } finally {
      setSaving(false);
    }
  };

  const placeholder = config?.apiKeySource === 'stored'
    ? t('voice.apiKey.placeholderStored')
    : config?.apiKeySource === 'env' ? t('voice.apiKey.placeholderEnv') : t('voice.apiKey.placeholderEmpty');

  return (
    <aside ref={panelRef} className="dsh-wb-settings" aria-label={t('voice.settings')} tabIndex={-1}>
      <div className="dsh-wb-settings-head">
        <div>
          <div className="dsh-wb-settings-kicker">{t('voice.title')}</div>
          <h2>{t('voice.settings')}</h2>
        </div>
        <button type="button" className="dsh-wb-icon-btn" onClick={onClose} aria-label={t('voice.closeSettings')} title={t('voice.closeSettings')}>
          <Icon name="close" size={17} />
        </button>
      </div>
      <form className="dsh-wb-form" onSubmit={save}>
        <label className="dsh-wb-field">
          <span>{t('voice.provider')}</span>
          <select value={transcription} onChange={event => setTranscription(event.target.value)}>
            <option value="deepseek">{t('voice.provider.deepseek')}</option>
            <option value="bailian">{t('voice.provider.bailian')}</option>
          </select>
          <small>{t('voice.provider.help')}</small>
        </label>

        {transcription !== 'bailian' ? (
          <>
            <div className={`dsh-wb-audio-status ${config?.deepseekSttReady ? '' : 'is-warn'}`}>
              <Icon name="wave" size={15} />
              <span>{config?.deepseekSttReady ? t('voice.deepseek.ready') : (config?.deepseekSttMessage || t('voice.deepseek.unavailable'))}</span>
            </div>
            <p className="dsh-wb-fineprint">{t('voice.deepseek.help')}</p>
          </>
        ) : (
          <Fragment>
        <label className="dsh-wb-field">
          <span>{t('voice.model')}</span>
          <input
            type="text"
            value={model}
            onChange={event => setModel(event.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
          />
          <small>{t('voice.model.help')}</small>
        </label>

        <div className="dsh-wb-field-row">
          <label className="dsh-wb-field">
            <span>{t('voice.region')}</span>
            <select value={region} onChange={event => setRegion(event.target.value)}>
              <option value="cn-beijing">{t('voice.region.cn')}</option>
              <option value="ap-southeast-1">{t('voice.region.sg')}</option>
            </select>
          </label>
          <label className="dsh-wb-field">
            <span>{t('voice.workspace')}</span>
            <input
              type="text"
              value={workspaceId}
              onChange={event => setWorkspaceId(event.target.value)}
              placeholder={t('voice.workspace.placeholder')}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
            />
          </label>
        </div>
        <small className="dsh-wb-field-help">{t('voice.workspace.help')}</small>

        <label className="dsh-wb-field">
          <span>{t('voice.apiKey')}</span>
          <div className="dsh-wb-secret">
            <Icon name="lock" size={15} />
            <input
              type="password"
              value={apiKey}
              onChange={event => setApiKey(event.target.value)}
              placeholder={placeholder}
              autoComplete="new-password"
              spellCheck={false}
            />
          </div>
          <small>{t('voice.apiKey.help')}</small>
        </label>

        <div className="dsh-wb-key-row">
          <span className={`dsh-wb-key-status ${config?.apiKeySource === 'none' ? 'is-missing' : 'is-ready'}`}>
            <span className="dsh-wb-dot" />
            {t(keyStatusKey(config))}
          </span>
          {config?.hasStoredKey && (
            <button type="button" className="dsh-wb-link-btn" onClick={clearKey} disabled={saving}>
              {t('voice.clearKey')}
            </button>
          )}
        </div>

        <button
          type="button"
          className="dsh-wb-disclosure"
          aria-expanded={advancedOpen}
          onClick={() => setAdvancedOpen(open => !open)}
        >
          <Icon name="chevron" size={14} />
          <span>{t('voice.advanced')}</span>
        </button>
        {advancedOpen && (
          <label className="dsh-wb-field">
            <span>{t('voice.endpoint')}</span>
            <input
              type="text"
              value={endpoint}
              onChange={event => setEndpoint(event.target.value)}
              placeholder={t('voice.endpoint.placeholder')}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
            />
            <small>{t('voice.endpoint.help')}</small>
          </label>
        )}

        {config?.endpointPreview && (
          <div className="dsh-wb-endpoint">
            <span>{t('voice.endpoint')}</span>
            <code>{config.endpointPreview}</code>
          </div>
        )}
          </Fragment>
        )}

        <div className="dsh-wb-audio-status">
          <Icon name="volume" size={15} />
          <span>{config?.ttsReady ? t('voice.tts.ready') : t('voice.tts.fallback')}</span>
        </div>

        {notice && (
          <div className={`dsh-wb-notice ${notice.level === 'error' ? 'is-error' : 'is-ok'}`} role="status" aria-live="polite">
            {notice.key ? t(notice.key) : notice.text}
          </div>
        )}

        <button type="submit" className="dsh-wb-primary-btn" disabled={saving}>
          {saving ? t('voice.saving') : t('voice.save')}
        </button>
        <p className="dsh-wb-fineprint">{t('voice.modelNote')}</p>
        <p className="dsh-wb-fineprint">{t('voice.privacy')}</p>
      </form>
    </aside>
  );
}
