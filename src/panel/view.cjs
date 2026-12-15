'use strict';
const { modelSupportsImages } = require('../model-capabilities.cjs');
const { monitorMarkup, monitorScript } = require('./monitor-view.cjs');

function escapeAttribute(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function renderPanel({ nonce, cspSource }) {
  const safeNonce = escapeAttribute(nonce);
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${safeNonce}'; script-src 'nonce-${safeNonce}'; img-src ${escapeAttribute(cspSource || "'none'")}; font-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none';">
  <title>Fusion 模型管理</title>
  <style nonce="${safeNonce}">
    :root { color-scheme: light dark; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 12px 4px 4px; display: flex; flex-direction: column; min-height: 100vh; color: var(--vscode-foreground, #ddd); background: var(--vscode-editor-background, #1e1e1e); font: 13px/1.5 var(--vscode-font-family, system-ui, sans-serif); }
    main { flex: 1; display: flex; flex-direction: column; }
    h1, h2, h3, p { margin: 0; }
    h1 { font-size: 22px; font-weight: 600; letter-spacing: -.4px; }
    h2 { font-size: 14px; font-weight: 600; }
    h3 { font-size: 13px; font-weight: 600; }
    button, input, select, textarea { font: inherit; }
    button, input, select, textarea { border: 1px solid var(--vscode-input-border, transparent); border-radius: 4px; }
    button { min-height: 27px; padding: 3px 10px; color: var(--vscode-button-foreground, #fff); background: var(--vscode-button-background, #0e639c); cursor: pointer; white-space: nowrap; }
    button:hover { background: var(--vscode-button-hoverBackground, #1177bb); }
    button.secondary { color: var(--vscode-button-secondaryForeground, #ddd); background: var(--vscode-button-secondaryBackground, #3a3d41); }
    button.secondary:hover { background: var(--vscode-button-secondaryHoverBackground, #45494e); }
    button.quiet { color: var(--vscode-textLink-foreground, #80bfff); background: transparent; border-color: transparent; padding: 2px 5px; min-height: 25px; }
    button.danger { color: var(--vscode-errorForeground, #f48771); background: transparent; border-color: var(--vscode-inputValidation-errorBorder, #be1100); }
    button:disabled, input:disabled, select:disabled { opacity: .5; cursor: default; }
    button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible { outline: 1px solid var(--vscode-focusBorder, #007fd4); outline-offset: 2px; }
    input:not([type="checkbox"]), select, textarea { min-height: 28px; padding: 4px 8px; color: var(--vscode-input-foreground, #ddd); background: var(--vscode-input-background, #3c3c3c); width: 100%; }
    input[type="checkbox"] { margin: 0; width: 14px; height: 14px; flex: 0 0 auto; accent-color: var(--vscode-checkbox-selectBackground, var(--vscode-button-background, #0e639c)); }
    input::placeholder, textarea::placeholder { color: var(--vscode-input-placeholderForeground, #999); }
    input[readonly] { opacity: .7; }
    .page-head { display: flex; gap: 12px; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .muted, .hint { color: var(--vscode-descriptionForeground, #999); }
    .hint { font-size: 12px; }
    .page-description { margin-top: 5px; }
    .toggle { display: inline-flex; align-items: center; gap: 7px; cursor: pointer; white-space: nowrap; }
    .status { margin: 0 0 10px; padding: 6px 8px; border: 1px solid var(--vscode-panel-border, #454545); border-radius: 4px; min-height: 32px; }
    .status[data-tone="error"] { color: var(--vscode-errorForeground, #f48771); border-color: var(--vscode-inputValidation-errorBorder, #be1100); }
    .status[data-tone="success"] { color: var(--vscode-testing-iconPassed, #73c991); }
    .status[hidden], [hidden] { display: none !important; }
    .workspace { display: grid; grid-template-columns: 230px minmax(0, 1fr); align-items: start; gap: 10px; }
    .card { border: 1px solid var(--vscode-panel-border, #454545); border-radius: 6px; overflow: hidden; }
    .card-head { padding: 8px 10px; display: flex; align-items: center; gap: 6px; justify-content: space-between; border-bottom: 1px solid var(--vscode-panel-border, #454545); min-height: 42px; }
    .card-content { padding: 10px; }
    .provider-list { display: grid; gap: 3px; padding: 5px; }
    button.provider-item { display: block; text-align: left; width: 100%; padding: 7px 8px; min-width: 0; white-space: normal; color: inherit; background: transparent; border-color: transparent; }
    button.provider-item.selected { background: var(--vscode-list-inactiveSelectionBackground, #37373d); border-color: var(--vscode-focusBorder, #007fd4); }
    .provider-name { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-weight: 500; }
    .provider-name > span:first-child { overflow-wrap: anywhere; }
    .provider-state { font-size: 11px; font-weight: 400; color: var(--vscode-descriptionForeground, #999); white-space: nowrap; }
    .provider-meta { margin-top: 3px; font-size: 11px; color: var(--vscode-descriptionForeground, #999); overflow-wrap: anywhere; }
    .empty { padding: 18px 10px; text-align: center; color: var(--vscode-descriptionForeground, #999); }
    .empty p + p, .empty button { margin-top: 8px; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .provider-summary { display: flex; gap: 10px; justify-content: space-between; align-items: flex-start; margin-bottom: 10px; }
    .provider-summary > div:first-child { min-width: 0; }
    .endpoint { margin: 2px 0 4px; overflow-wrap: anywhere; font-family: var(--vscode-editor-font-family, monospace); font-size: 12px; }
    .toolbar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; align-items: center; }
    .toolbar .search { flex: 1 1 180px; min-width: 110px; }
    .toolbar select { flex: 1 1 200px; width: auto; min-width: 0; }
    .mb { margin-bottom: 8px; }
    .model-sub { display: block; color: var(--vscode-descriptionForeground, #999); font-size: 12px; overflow-wrap: anywhere; }
    .model-list { border: 1px solid var(--vscode-panel-border, #454545); border-radius: 4px; max-height: 420px; overflow: auto; }
    .model-row { display: flex; align-items: center; gap: 8px; padding: 6px 8px; min-height: 44px; }
    .model-row + .model-row { border-top: 1px solid var(--vscode-panel-border, #454545); }
    .model-label { display: flex; gap: 10px; align-items: center; flex: 1; min-width: 0; cursor: pointer; }
    input.retry-count { width: 90px; flex: 0 0 auto; }
    .model-text { display: block; min-width: 0; flex: 1; }
    .model-title, .model-id { display: block; overflow-wrap: anywhere; }
    .model-id { color: var(--vscode-descriptionForeground, #999); font: 11px/1.5 var(--vscode-editor-font-family, monospace); }
    .selection-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; justify-content: space-between; margin-top: 8px; }
    .selection-actions { display: flex; gap: 6px; flex-wrap: wrap; }
    .subtle-warning { color: var(--vscode-editorWarning-foreground, #cca700); margin-bottom: 8px; font-size: 12px; }
    .fusion-card { margin-top: 12px; }
    .fusion-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; }
    .fusion-default-section { margin-bottom: 14px; }
    .section-hint { margin: 3px 0 8px; }
    .sidekick-list { margin-top: 6px; border: 1px solid var(--vscode-panel-border, #454545); border-radius: 4px; }
    .sidekick-list details { padding: 0; }
    .sidekick-list summary { padding: 5px 8px; cursor: pointer; color: var(--vscode-descriptionForeground, #999); }
    input.role-switch[type="checkbox"] { appearance: none; -webkit-appearance: none; width: 34px; height: 20px; border-radius: 10px; flex: none; margin: 0; position: relative; cursor: pointer; accent-color: auto; background: var(--vscode-input-background, #3c3c3c); border: 1px solid var(--vscode-panel-border, #454545); }
    input.role-switch[type="checkbox"]::after { content: ''; position: absolute; top: 1px; left: 1px; width: 16px; height: 16px; border-radius: 50%; background: var(--vscode-foreground, #ddd); transition: left 0.12s ease; }
    input.role-switch[type="checkbox"]:checked { background: var(--vscode-button-background, #0e639c); border-color: var(--vscode-button-background, #0e639c); }
    input.role-switch[type="checkbox"]:checked::after { left: 15px; background: var(--vscode-button-foreground, #fff); }
    input.role-switch[type="checkbox"]:disabled { opacity: 0.5; cursor: default; }
    .sidekick-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 5px 8px; }
    .sidekick-row span { min-width: 0; overflow-wrap: anywhere; }
    .sidekick-row + .sidekick-row { border-top: 1px solid var(--vscode-panel-border, #454545); }
    .space-top { margin-top: 8px; }
    .default-controls { display: flex; align-items: center; gap: 6px; }
    .default-controls select { min-width: 0; }
    .footnote { margin: 10px 0 0; }
    #usage-monitor[open] { flex: 1; display: flex; flex-direction: column; }
    #usage-monitor[open]::details-content { flex: 1; display: flex; flex-direction: column; }
    #usage-monitor[open] > .card-content { flex: 1; display: flex; flex-direction: column; }
    .monitor-table-wrap { overflow: auto; flex: 1 1 480px; min-height: 240px; }
    .monitor-table { border-collapse: collapse; white-space: nowrap; width: 100%; }
    .monitor-table td, .monitor-table th { padding: 6px 8px; border-bottom: 1px solid var(--vscode-panel-border, #444); text-align: left; }
    .monitor-metric { display: inline-block; margin: 6px 16px 6px 0; }
    details.card > summary.card-head { cursor: pointer; list-style: none; }
    details.card > summary.card-head::-webkit-details-marker { display: none; }
    details.card:not([open]) > summary.card-head { border-bottom-color: transparent; }
    .card-head .head-meta { display: inline-flex; align-items: center; gap: 6px; }
    .chevron { color: var(--vscode-descriptionForeground, #999); font-size: 12px; transition: transform .12s ease; }
    details[open] > summary .chevron { transform: rotate(90deg); }
    .monitor-fold > summary { cursor: pointer; padding: 3px 0; color: var(--vscode-descriptionForeground, #999); }
    dialog { width: min(540px, calc(100vw - 28px)); max-height: calc(100vh - 40px); overflow: auto; margin: auto; padding: 16px; border: 1px solid var(--vscode-panel-border, #454545); border-radius: 7px; color: var(--vscode-foreground, #ddd); background: var(--vscode-editor-background, #1e1e1e); box-shadow: 0 8px 28px var(--vscode-widget-shadow, #0006); }
    dialog::backdrop { background: #0007; }
    dialog h2 { font-size: 17px; margin-bottom: 12px; }
    .field { display: block; margin-bottom: 10px; }
    .field-title { display: block; margin-bottom: 4px; font-weight: 500; }
    .field .hint { display: block; margin-top: 3px; }
    .field-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .dialog-actions { display: flex; justify-content: flex-end; gap: 6px; margin-top: 12px; }
    .dialog-error { color: var(--vscode-errorForeground, #f48771); overflow-wrap: anywhere; }
    .confirm-text { white-space: pre-line; overflow-wrap: anywhere; }
    .dialog-options { display: flex; flex-wrap: wrap; gap: 12px; }
    .import-picker { display: grid; gap: 8px; }
    .import-picker .model-list { max-height: min(320px, 40vh); }
    .import-picker .dialog-actions { margin-top: 4px; }
    @media (max-width: 700px) {
      body { padding: 10px 4px 4px; }
      .workspace { grid-template-columns: 1fr; gap: 10px; }
      .provider-list { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
      .fusion-grid { grid-template-columns: 1fr; gap: 14px; }
      .page-head { align-items: flex-start; }
      h1 { font-size: 20px; }
      .provider-summary { flex-wrap: wrap; }
      .model-list { max-height: 360px; }
    }
    @media (max-width: 390px) {
      body { padding: 8px 4px 4px; }
      .page-head { flex-wrap: wrap; gap: 10px; }
      .field-grid { grid-template-columns: 1fr; gap: 0; }
      .default-controls { flex-wrap: wrap; }
    }
  </style>
</head>
<body>
  <main id="main" aria-busy="true">
    <header class="page-head">
      <div><h1>Fusion 模型管理</h1><p class="muted page-description">连接供应商、整理模型，并设置 Lead 与 Sidekick 的组合。</p></div>
      <div class="actions">
        <button id="export-config" class="secondary" type="button" disabled>导出配置</button>
        <button id="import-config" class="secondary" type="button" disabled>导入配置</button>
        <label class="toggle"><input id="plugin-enabled" type="checkbox" disabled><span>启用插件</span></label>
      </div>
    </header>
    <div id="status" class="status" role="status" aria-live="polite">正在读取配置…</div>
    <details id="setup-card" class="card fusion-card" open aria-labelledby="setup-heading">
      <summary class="card-head"><h2 id="setup-heading">供应商与模型设置</h2><span class="chevron" aria-hidden="true">▸</span></summary>
      <div class="card-content">
        <div class="workspace">
          <section class="card" aria-labelledby="provider-heading">
            <div class="card-head"><h2 id="provider-heading">供应商</h2><button id="add-provider" class="quiet" type="button" disabled>添加</button></div>
            <nav id="providers" class="provider-list" aria-label="供应商列表"></nav>
          </section>
          <details id="models-card" class="card" aria-labelledby="model-heading">
            <summary class="card-head"><h2 id="model-heading">导入的模型</h2><span class="head-meta"><span id="model-count" class="hint"></span><span class="chevron" aria-hidden="true">▸</span></span></summary>
            <div id="models" class="card-content"><div class="empty">读取后即可管理模型。</div></div>
          </details>
        </div>
        <details id="fusion-card" class="card fusion-card" aria-labelledby="fusion-heading">
          <summary class="card-head"><h2 id="fusion-heading">Fusion 组合</h2><span class="head-meta"><span id="fusion-count" class="hint"></span><span class="chevron" aria-hidden="true">▸</span></span></summary>
          <div id="fusion" class="card-content"></div>
        </details>
        <details id="native-card" class="card fusion-card" aria-labelledby="native-heading">
          <summary class="card-head"><h2 id="native-heading">官方模型</h2><span class="head-meta"><span id="native-count" class="hint"></span><span class="chevron" aria-hidden="true">▸</span></span></summary>
          <div id="native-models" class="card-content"></div>
        </details>
        <details id="home-card" class="card fusion-card" aria-labelledby="home-heading">
          <summary class="card-head"><h2 id="home-heading">选择器第一页</h2><span class="head-meta"><span id="home-count" class="hint"></span><span class="chevron" aria-hidden="true">▸</span></span></summary>
          <div id="home-models" class="card-content"></div>
        </details>
        <p class="hint footnote">保存后在新建会话中使用。现有会话继续沿用已选择的模型。</p>
      </div>
    </details>
    ${monitorMarkup()}
  </main>
  <dialog id="editor-dialog" aria-labelledby="dialog-title"></dialog>
  <script nonce="${safeNonce}">const vscode = acquireVsCodeApi(); (${panelClient.toString()})(${modelSupportsImages.toString()}, vscode); ${monitorScript()}</script>
</body>
</html>`;
}

function panelClient(modelSupportsImages, vscode) {
  'use strict';
  const byId = id => document.getElementById(id);
  const pending = new Map();
  let serial = 0;
  let state;
  let busy = false;
  let providerId = vscode.getState()?.providerId || '';
  let modelSearch = '';
  let leadSearch = '';
  let sidekickSearch = '';
  let nativeSearch = '';
  const roleDetailsOpen = { lead: false, sidekick: false };
  let modelDraft = new Map();
  let modelButtons = [];

  function element(tag, attributes, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attributes || {})) {
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = String(value ?? '');
      else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else if (key === 'checked' || key === 'disabled' || key === 'required' || key === 'readOnly' || key === 'hidden') node[key] = Boolean(value);
      else node.setAttribute(key, String(value));
    }
    for (const child of children.flat()) {
      if (child == null) continue;
      node.append(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return node;
  }

  function button(text, action, secondary = true) {
    return element('button', { type: 'button', text, class: secondary ? 'secondary' : '', onclick: action });
  }

  function notice(message, tone) {
    const node = byId('status');
    node.textContent = message;
    node.dataset.tone = tone || '';
    node.hidden = !message;
  }

  const persist = patch => { try { vscode.setState({ ...(vscode.getState() || {}), ...patch }); } catch { /* webview 状态不可用时忽略记忆。 */ } };

  function setBusy(value) {
    busy = value;
    byId('main').setAttribute('aria-busy', String(value));
    for (const node of document.querySelectorAll('main button, main input, main select')) {
      if (value) {
        node.dataset.wasDisabled = String(node.disabled);
        node.disabled = true;
      } else if (node.dataset.wasDisabled != null) {
        node.disabled = node.dataset.wasDisabled === 'true';
        delete node.dataset.wasDisabled;
      }
    }
  }

  function request(type, payload = {}) {
    const id = 'panel-' + Date.now() + '-' + (++serial);
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        pending.delete(id);
        reject(new Error('操作等待超时，请稍后重试。'));
      }, 90000);
      pending.set(id, { resolve, reject, timeout });
      vscode.postMessage({ id, type, payload });
    });
  }

  async function run(action, progress, success) {
    if (busy) return false;
    setBusy(true);
    notice(progress);
    try {
      const result = await action();
      notice(typeof result === 'string' && result ? result : success || '已保存。新建会话即可使用。', 'success');
      return true;
    } catch (error) {
      notice(error.message || '操作失败，请重试。', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  }

  const off = () => state?.enabled === false;

  function currentProvider() {
    return state?.providers?.find(provider => provider.id === providerId);
  }

  function resetModelDraft() {
    modelDraft = new Map((currentProvider()?.models || []).map(model => [model.id, model.enabled !== false]));
  }

  function render(previousState) {
    if (!state) return;
    const previousProvider = previousState?.providers?.find(provider => provider.id === providerId);
    const previousDraft = modelDraft;
    if (!state.providers.some(provider => provider.id === providerId)) providerId = state.providers[0]?.id || '';
    persist({ providerId });
    resetModelDraft();
    if (previousProvider?.id === providerId) {
      const previousModels = new Map(previousProvider.models.map(model => [model.id, model]));
      for (const model of currentProvider().models) {
        const old = previousModels.get(model.id);
        if (old && previousDraft.has(model.id) && previousDraft.get(model.id) !== (old.enabled !== false) && (model.enabled !== false) === (old.enabled !== false)) {
          modelDraft.set(model.id, previousDraft.get(model.id));
        }
      }
    }
    byId('plugin-enabled').checked = state.enabled !== false;
    byId('plugin-enabled').disabled = false;
    byId('add-provider').disabled = false;
    byId('export-config').disabled = false;
    byId('import-config').disabled = false;
    renderProviders();
    renderModels();
    renderFusion();
    renderNative();
    renderHome();
    if (busy) {
      for (const node of document.querySelectorAll('main button, main input, main select')) {
        node.dataset.wasDisabled = String(node.disabled);
        node.disabled = true;
      }
    }
  }

  function renderProviders() {
    const container = byId('providers');
    container.replaceChildren();
    if (!state.providers.length) {
      container.append(element('div', { class: 'empty', text: '添加一个供应商开始使用。' }));
      return;
    }
    for (const provider of state.providers) {
      let host = provider.baseUrl;
      try { host = new URL(provider.baseUrl).host; } catch { /* Display the saved value as text. */ }
      const enabledCount = provider.models.filter(model => model.enabled !== false).length;
      container.append(element('button', {
        type: 'button', class: 'provider-item' + (provider.id === providerId ? ' selected' : ''),
        'aria-current': provider.id === providerId ? 'true' : 'false',
        onclick: () => {
          if (busy || providerId === provider.id) return;
          const choose = () => {
            providerId = provider.id;
            modelSearch = '';
            persist({ providerId });
            resetModelDraft();
            renderProviders();
            renderModels();
          };
          if (hasModelChanges()) confirmDialog('放弃未保存的勾选？', '当前供应商的模型勾选尚未应用。', '放弃并切换', choose);
          else choose();
        }
      }, element('span', { class: 'provider-name' }, element('span', { text: provider.name }),
        element('span', { class: 'provider-state', text: provider.enabled === false ? '已停用' : enabledCount + ' 个启用' })),
      element('span', { class: 'provider-meta', text: host })));
    }
  }

  function hasModelChanges() {
    return (currentProvider()?.models || []).some(model => modelDraft.get(model.id) !== (model.enabled !== false));
  }

  function renderModels() {
    const container = byId('models');
    const provider = currentProvider();
    container.replaceChildren();
    byId('model-count').textContent = provider ? provider.models.length + ' 个模型' : '';
    if (!provider) {
      container.append(element('div', { class: 'empty' }, element('p', { text: '先连接供应商，再导入模型列表。' }),
        button('添加供应商', () => providerDialog(), false)));
      return;
    }
    const enabled = element('input', { type: 'checkbox', checked: provider.enabled !== false,
      onchange: event => {
        const value = event.target.checked;
        run(() => request('setProviderEnabled', { id: provider.id, enabled: value }), '正在更新供应商…').then(ok => { if (!ok) event.target.checked = !value; });
      }
    });
    container.append(element('div', { class: 'provider-summary' }, element('div', {},
      element('h3', { text: provider.name }), element('p', { class: 'endpoint', text: provider.baseUrl }),
      element('p', { class: 'hint', text: (provider.apiFormat === 'openai-responses' ? 'Responses API' : 'Chat Completions API') + (provider.codexUnlock ? ' · Codex 专线' : '') + ' · ' + (provider.keyConfigured ? '已配置密钥' : '未配置密钥') })),
      element('div', { class: 'actions' }, element('label', { class: 'toggle' }, enabled, '启用'),
        button('编辑', () => providerDialog(provider)), button('删除', () => deleteProvider(provider)))));
    if (provider.enabled === false) container.append(element('p', { class: 'subtle-warning', text: '此供应商已停用，其模型不会显示在新会话中。' }));
    const search = element('input', { type: 'search', class: 'search', placeholder: '搜索模型名称或 ID', 'aria-label': '搜索导入的模型',
      oninput: event => { modelSearch = event.target.value; renderModelRows(); }
    });
    search.value = modelSearch;
    container.append(element('div', { class: 'toolbar' }, search,
      button('选择模型导入', () => {
        run(async () => {
          await request('refreshModels', { providerId: provider.id });
          importDialog(provider.id);
        }, '正在获取可导入的模型…', '列表已加载，请勾选需要导入的模型。');
      }), button('手动添加', () => modelDialog(provider))));
    container.append(element('div', { id: 'model-list', class: 'model-list', 'aria-label': '模型启用列表' }));
    const apply = button('应用勾选', () => {
      const changes = provider.models.filter(model => modelDraft.get(model.id) !== (model.enabled !== false))
        .map(model => ({ id: model.id, enabled: modelDraft.get(model.id) }));
      if (changes.length) run(() => request('updateModels', { providerId: provider.id, changes }), '正在保存模型勾选…');
    }, false);
    modelButtons = [apply];
    const setVisible = value => {
      for (const model of visibleModels()) modelDraft.set(model.id, value);
      renderModelRows();
    };
    container.append(element('div', { class: 'selection-bar' }, element('div', { class: 'selection-actions' },
      button('启用当前结果', () => setVisible(true)), button('停用当前结果', () => setVisible(false))),
      element('div', { class: 'actions' }, element('span', { id: 'selection-count', class: 'hint' }), apply)));
    renderModelRows();
  }

  function visibleModels() {
    const query = modelSearch.trim().toLocaleLowerCase();
    return (currentProvider()?.models || []).filter(model => !query || (model.id + ' ' + (model.label || '')).toLocaleLowerCase().includes(query));
  }

  function renderModelRows() {
    const container = byId('model-list');
    if (!container) return;
    const provider = currentProvider();
    container.replaceChildren();
    const models = visibleModels();
    if (!models.length) container.append(element('div', { class: 'empty', text: provider.models.length ? '没有匹配的模型。' : '还没有模型。点击“选择模型导入”，或手动添加模型 ID。' }));
    for (const model of models) {
      const checkbox = element('input', { type: 'checkbox', checked: modelDraft.get(model.id),
        onchange: event => { modelDraft.set(model.id, event.target.checked); renderSelectionCount(); }
      });
      container.append(element('div', { class: 'model-row' }, element('label', { class: 'model-label' }, checkbox,
        element('span', { class: 'model-text' }, element('span', { class: 'model-title', text: model.label || model.id }),
          element('span', { class: 'model-id', text: model.id }))),
        element('button', { type: 'button', class: 'quiet', text: '编辑', 'aria-label': '编辑模型 ' + (model.label || model.id), onclick: () => modelDialog(provider, model) }),
        element('button', { type: 'button', class: 'quiet', text: '删除', 'aria-label': '删除模型 ' + (model.label || model.id), onclick: () => {
          confirmDialog('删除模型？', '将从“' + provider.name + '”移除“' + (model.label || model.id) + '”（' + model.id + '）。之后仍可重新导入。', '删除模型',
            () => request('updateModels', { providerId: provider.id, changes: [], removeIds: [model.id] }), true);
        } })));
    }
    renderSelectionCount();
  }

  function renderSelectionCount() {
    const count = [...modelDraft.values()].filter(Boolean).length;
    const dirty = hasModelChanges();
    byId('selection-count').textContent = count + ' 个启用' + (dirty ? ' · 尚未保存' : '');
    for (const button of modelButtons) button.disabled = !dirty;
  }

  function renderFusion() {
    const container = byId('fusion');
    container.replaceChildren();
    byId('fusion-count').textContent = (state.fusionCount || 0) + ' 个组合';

    const defaultSection = element('div', { class: 'fusion-default-section' }, element('h3', { text: '我的 Fusion 预设' }),
      element('p', { class: 'hint section-hint', text: '只生成你保存的组合。每个预设以独立名称显示在原生模型列表最前面的“我的 Fusion”分组。下方角色列表只管理候选范围，保存后才会生成对应组合。' }),
      button('新建预设', () => presetDialog(), false));
    if (state.migrationPending) defaultSection.append(element('p', { class: 'subtle-warning', text: '原默认组合暂时无法还原，请等待官方目录同步，或新建自己的预设。' }));
    const presets = state.fusionPresets || [];
    if (!presets.length) defaultSection.append(element('p', { class: 'hint space-top', text: '还没有保存预设。点击“新建预设”分别选择两个模型并命名。' }));
    for (const preset of presets) {
      const selectButton = button(preset.uid === state.selectedFusionUid ? '已选择' : '选择', () =>
        run(() => request('selectFusion', { uid: preset.uid }), '正在选择预设…', '已记住该预设。也可以在原生模型列表直接切换。'), false);
      selectButton.disabled = !preset.available || state.enabled === false || preset.uid === state.selectedFusionUid;
      const describe = (role, label) => label || (preset[role]?.nativeUid ? '官方 · ' + preset[role].nativeUid : [preset[role]?.providerId, preset[role]?.model, preset[role]?.effort].filter(Boolean).join(' · '));
      defaultSection.append(element('div', { class: 'model-row' },
        element('div', { class: 'model-text' }, element('strong', { text: preset.name }),
          element('div', { class: 'hint', text: 'Lead: ' + describe('lead', preset.leadLabel) + ' / Sidekick: ' + describe('sidekick', preset.sidekickLabel) }),
          !preset.available ? element('div', { class: 'subtle-warning', text: preset.reason }) : null),
        element('div', { class: 'actions' }, selectButton, button('编辑', () => presetDialog(preset)),
          button('删除', () => confirmDialog('删除预设？', '仅删除“' + preset.name + '”预设，不删除基础模型。', '删除', () => request('deleteFusionPreset', { id: preset.id }), true)))));
    }
    const autoContinueSection = element('div', { class: 'space-top' },
      element('label', { class: 'model-label' },
        element('input', {
          type: 'checkbox',
          checked: state.autoContinueOnProviderError === true,
          disabled: state.enabled === false,
          onchange: event => {
            const checked = event.target.checked;
            run(() => request('setAutoContinue', { enabled: checked }), checked ? '正在开启自动继续…' : '正在关闭自动继续…')
              .then(ok => { if (!ok) event.target.checked = !checked; });
          }
        }),
        element('div', { class: 'model-text' },
          element('span', { class: 'model-title', text: '遇到服务商错误时自动继续回复' }),
          element('span', { class: 'hint', text: '当模型回复以“Provider response could not be completed”结尾或返回临时网络错误时自动发送 continue；间隔按 1,2,4,8,16,32 秒递增、封顶 60 秒，达到下方最大次数后停止。' }),
          element('span', { class: 'subtle-warning', text: '注意：若服务商按 Token 计费，频繁重试可能产生额外费用。' }))),
      element('label', { class: 'model-label space-top' },
        element('input', {
          type: 'number',
          class: 'retry-count',
          min: '0',
          max: '100',
          step: '1',
          value: String(state.autoContinueMaxAttempts ?? 30),
          disabled: state.enabled === false,
          'aria-label': '自动继续最大次数',
          onchange: event => {
            const raw = String(event.target.value).trim();
            const count = /^-?\d+$/.test(raw) ? Number.parseInt(raw, 10) : NaN;
            run(() => request('setAutoContinueMaxAttempts', { count }), '正在保存续接次数…')
              .then(ok => { if (!ok) event.target.value = String(state.autoContinueMaxAttempts ?? 30); });
          }
        }),
        element('div', { class: 'model-text' },
          element('span', { class: 'model-title', text: '自动继续最大次数' }),
          element('span', { class: 'hint', text: '服务商错误续接与下方待办续接共用的 continue 上限，防止无限循环；默认 30 次，填 0 表示不自动续接，上限 100。' }))),
      element('label', { class: 'model-label space-top' },
        element('input', {
          type: 'number',
          class: 'retry-count',
          min: '0',
          max: '100',
          step: '1',
          value: String(state.upstreamRetries ?? 20),
          disabled: state.enabled === false,
          'aria-label': '上游错误自动重试次数',
          onchange: event => {
            const raw = String(event.target.value).trim();
            const count = /^-?\d+$/.test(raw) ? Number.parseInt(raw, 10) : NaN;
            run(() => request('setUpstreamRetries', { count }), '正在保存重试次数…')
              .then(ok => { if (!ok) event.target.value = String(state.upstreamRetries ?? 20); });
          }
        }),
        element('div', { class: 'model-text' },
          element('span', { class: 'model-title', text: '上游错误自动重试' }),
          element('span', { class: 'hint', text: '上游返回临时错误（408/429/5xx、超时或断流）时由本地服务直接重发请求，不向会话发送 continue 文本；间隔按 1,1,2,2,3,3,5,5,8,8,13,13,21,21 秒递增，之后固定 30 秒。仅在尚未输出正文或工具调用时生效（仅推理输出不阻止重试），默认 20 次，填 0 关闭。重试耗尽后仍可按上方开关发送 continue 兜底。' }))),
      element('label', { class: 'model-label space-top' },
        element('input', {
          type: 'number',
          class: 'retry-count',
          min: '0',
          max: '2147483647',
          step: '1',
          value: String(state.gptContextWindowCap ?? 0),
          disabled: state.enabled === false,
          'aria-label': 'GPT 模型上下文窗口上限',
          onchange: event => {
            const raw = String(event.target.value).trim();
            const gpt = /^-?\d+$/.test(raw) ? Number.parseInt(raw, 10) : NaN;
            run(() => request('setContextWindowCaps', { gpt, other: state.contextWindowCap ?? 0 }), '正在保存上下文窗口上限…')
              .then(ok => { if (!ok) event.target.value = String(state.gptContextWindowCap ?? 0); });
          }
        }),
        element('div', { class: 'model-text' },
          element('span', { class: 'model-title', text: 'GPT 模型上下文窗口上限' }),
          element('span', { class: 'hint', text: '上报给 Devin 的上下文窗口封顶值（tokens），适用于 id/uid 含 gpt 的模型；官方 fusion 组合按 Lead 段判定。填 0 表示沿用模型原配置、不封顶，常用值 272000。' }))),
      element('label', { class: 'model-label space-top' },
        element('input', {
          type: 'number',
          class: 'retry-count',
          min: '0',
          max: '2147483647',
          step: '1',
          value: String(state.contextWindowCap ?? 0),
          disabled: state.enabled === false,
          'aria-label': '其他模型上下文窗口上限',
          onchange: event => {
            const raw = String(event.target.value).trim();
            const other = /^-?\d+$/.test(raw) ? Number.parseInt(raw, 10) : NaN;
            run(() => request('setContextWindowCaps', { gpt: state.gptContextWindowCap ?? 0, other }), '正在保存上下文窗口上限…')
              .then(ok => { if (!ok) event.target.value = String(state.contextWindowCap ?? 0); });
          }
        }),
        element('div', { class: 'model-text' },
          element('span', { class: 'model-title', text: '其他模型上下文窗口上限' }),
          element('span', { class: 'hint', text: '上报给 Devin 的上下文窗口封顶值（tokens），适用于 GPT 以外的所有模型（含官方内置模型与 fusion Lead）。填 0 表示沿用模型原配置、不封顶，超过 500000 的窗口可填 500000 压缩上报。' }))),
      element('label', { class: 'model-label space-top' },
        element('input', {
          type: 'number',
          class: 'retry-count',
          min: '1',
          max: '100',
          step: '1',
          value: String(state.goalDefaultMaxRuns ?? 10),
          disabled: state.enabled === false,
          'aria-label': '目标默认运行上限',
          onchange: event => {
            const raw = String(event.target.value).trim();
            const count = /^-?\d+$/.test(raw) ? Number.parseInt(raw, 10) : NaN;
            run(() => request('setGoalDefaultMaxRuns', { count }), '正在保存目标默认上限…')
              .then(ok => { if (!ok) event.target.value = String(state.goalDefaultMaxRuns ?? 10); });
          }
        }),
        element('div', { class: 'model-text' },
          element('span', { class: 'model-title', text: '目标默认运行上限' }),
          element('span', { class: 'hint', text: '通过 /fusion-goal 启动目标时使用的默认运行轮数，范围 1-100，默认 10。只影响之后启动的目标；已在运行的目标可在 Goal 面板中单独调整上限。' }))),
      element('label', { class: 'model-label space-top' },
        element('input', {
          type: 'number',
          class: 'retry-count',
          min: '1',
          max: '365',
          step: '1',
          value: String(state.monitorRetentionDays ?? 7),
          disabled: state.enabled === false,
          'aria-label': '监控数据保留天数',
          onchange: event => {
            const raw = String(event.target.value).trim();
            const days = /^-?\d+$/.test(raw) ? Number.parseInt(raw, 10) : NaN;
            run(() => request('setMonitorRetentionDays', { days }), '正在保存监控保留天数…')
              .then(ok => { if (!ok) event.target.value = String(state.monitorRetentionDays ?? 7); });
          }
        }),
        element('div', { class: 'model-text' },
          element('span', { class: 'model-title', text: '监控数据保留天数' }),
          element('span', { class: 'hint', text: '「用量与性能」面板的请求记录保留天数，范围 1-365，默认 7。后端启动时及保存配置后自动清理超过该天数的历史数据。' }))),
      element('label', { class: 'model-label space-top' },
        element('input', {
          type: 'checkbox',
          checked: state.autoContinueUntilPlanComplete === true,
          disabled: state.enabled === false,
          onchange: event => {
            const checked = event.target.checked;
            run(() => request('setAutoContinueUntilPlanComplete', { enabled: checked }), checked ? '正在开启待办自动继续…' : '正在关闭待办自动继续…')
              .then(ok => { if (!ok) event.target.checked = !checked; });
          }
        }),
        element('div', { class: 'model-text' },
          element('span', { class: 'model-title', text: '有未完成待办时自动继续' }),
          element('span', { class: 'hint', text: '当检测到会话中有未完成的结构化待办列表（Plan）时自动发送 continue 推动执行，直到全部待办完成或达到上方最大次数。无待办或非结构化计划时不会自动循环，随时可通过停止或权限拦截打断。' }))),
      element('label', { class: 'model-label space-top' },
        element('input', {
          type: 'checkbox',
          checked: state.autoByok === true,
          disabled: state.enabled === false,
          onchange: event => {
            const checked = event.target.checked;
            run(() => request('setAutoByok', { enabled: checked }), checked ? '正在开启 Auto-BYOK…' : '正在关闭 Auto-BYOK…')
              .then(ok => { if (!ok) event.target.checked = !checked; });
          }
        }),
        element('div', { class: 'model-text' },
          element('span', { class: 'model-title', text: '同名模型自动走我的供应商（Auto-BYOK）' }),
          element('span', { class: 'hint', text: '开启后，所选官方/内置模型会按 uid 匹配任一已启用供应商中的模型 ID：先精确匹配（如 glm-5-2），再剥离档位后缀匹配基础模型并透传该档位（如 gpt-5-6-sol-high → gpt-5-6-sol + high，-priority/-fast 变体同样可命中）。匹配时把 . 视作 -（供应商写 gpt-5.6-sol 也能命中），但代号段（sol/luna 等）必须一致。对内置 Fusion 解析出的 Lead/Sidekick 调用同样生效。仅匹配已启用模型；不匹配时仍走官方。' }))));
    autoContinueSection.append(element('p', { class: 'hint', text: state.autoContinueStatus === 'attached'
      ? '自动继续已接入本地会话连接；开关只影响之后发生的失败与待办。'
      : state.autoContinueStatus === 'waiting' ? '等待本地会话连接；请重新加载窗口并新建会话。'
      : '自动继续接口当前不可用，请查看插件输出日志。' }));
    defaultSection.append(autoContinueSection);
    if (state.enabled === false) defaultSection.append(element('p', { class: 'subtle-warning space-top', text: '插件当前已停用。启用后，导入的模型和 Fusion 组合才会出现在新会话中。' }));

    const leadSection = element('div', {}, element('h3', { text: 'Lead 模型' }),
      element('p', { class: 'hint section-hint', text: '默认开启已导入模型和官方支持此角色的模型；其他官方模型可按需开启。预设只使用已开启项。' }));
    const leadInput = element('input', { type: 'search', placeholder: '搜索 Lead 模型', 'aria-label': '搜索 Lead 模型',
      oninput: event => { leadSearch = event.target.value; renderRoleRows('lead'); }
    });
    leadInput.value = leadSearch;
    leadSection.append(leadInput, element('div', { id: 'lead-role-list', class: 'sidekick-list', 'aria-label': 'Lead 模型列表' }));

    const sidekickSection = element('div', {}, element('h3', { text: 'Sidekick 模型' }),
      element('p', { class: 'hint section-hint', text: '默认开启已导入模型和官方支持此角色的模型；其他官方模型可按需开启。预设只使用已开启项。' }));
    const sidekickInput = element('input', { type: 'search', placeholder: '搜索 Sidekick 模型', 'aria-label': '搜索 Sidekick 模型',
      oninput: event => { sidekickSearch = event.target.value; renderRoleRows('sidekick'); }
    });
    sidekickInput.value = sidekickSearch;
    sidekickSection.append(sidekickInput, element('div', { id: 'sidekick-role-list', class: 'sidekick-list', 'aria-label': 'Sidekick 模型列表' }));

    container.append(defaultSection, element('div', { class: 'fusion-grid' }, leadSection, sidekickSection));
    renderRoleRows('lead');
    renderRoleRows('sidekick');
  }

  function renderRoleRows(role) {
    const containerId = role === 'lead' ? 'lead-role-list' : 'sidekick-role-list';
    const container = byId(containerId);
    if (!container) return;
    const query = (role === 'lead' ? leadSearch : sidekickSearch).trim().toLocaleLowerCase();
    const list = state.roleLists?.[role] || [];
    const rows = list.filter(item => !query || item.label.toLocaleLowerCase().includes(query));
    container.replaceChildren();
    const roleName = role === 'lead' ? 'Lead' : 'Sidekick';
    const row = item => {
      const toggle = element('input', {
        type: 'checkbox', role: 'switch', class: 'role-switch', checked: item.selected === true,
        disabled: item.available !== true || state.enabled === false,
        'aria-label': `在 ${roleName} 中启用 ` + item.label,
        onchange: event => {
          const checked = event.target.checked;
          run(() => request('setRoleModel', { role, model: item.ref, enabled: checked }), '正在更新角色模型…')
            .then(ok => { if (!ok) event.target.checked = !checked; });
        }
      });
      return element('label', { class: 'sidekick-row' },
        element('span', { text: (item.native ? '官方 · ' : '') + item.label }),
        element('div', { class: 'actions' }, item.available ? toggle : element('span', { class: 'hint', text: item.reason || '不可用' }),
          item.stale === true ? element('button', { type: 'button', class: 'quiet', text: '删除',
            'aria-label': '删除 ' + item.label + ' 的开关记录',
            onclick: () => run(() => request('removeRoleRef', { role, model: item.ref }), '正在删除开关记录…') }) : null));
    };
    const mainRows = query ? rows : rows.filter(item => !item.native || item.defaultSelected || item.selected || item.explicitIncluded);
    const extraRows = query ? [] : rows.filter(item => item.native && !item.defaultSelected && !item.selected && !item.explicitIncluded);
    for (const item of mainRows) container.append(row(item));
    if (extraRows.length) {
      const details = element('details', {}, element('summary', { text: `更多官方模型（${extraRows.length}）` }));
      details.open = roleDetailsOpen[role];
      details.addEventListener('toggle', () => { roleDetailsOpen[role] = details.open; });
      for (const item of extraRows) details.append(row(item));
      container.append(details);
    }
    if (!rows.length) {
      container.append(element('div', { class: 'empty', text: list.length ? '没有匹配的模型。' : '等待 Devin 上报官方模型，或先导入第三方模型。' }));
    }
  }

  function renderNative() {
    const container = byId('native-models');
    container.replaceChildren();
    const all = state.nativeModels || [];
    byId('native-count').textContent = all.length ? all.length + ' 个官方模型' : '';
    const search = element('input', { type: 'search', class: 'search', placeholder: '搜索官方模型名称或 UID', 'aria-label': '搜索官方模型',
      oninput: event => { nativeSearch = event.target.value; renderNativeRows(); }
    });
    search.value = nativeSearch;
    container.append(element('div', { class: 'toolbar' }, search, element('button', { type: 'button', text: '刷新官方模型',
      onclick: () => run(() => request('refreshNativeModels'), '正在同步官方模型…') })));
    const filterInput = element('input', { type: 'text', class: 'search', placeholder: '过滤条件，用 ; 分隔',
      'aria-label': '官方模型过滤条件', value: state.nativeModelFilter ?? '',
      disabled: state.enabled === false,
      onchange: event => {
        const value = event.target.value;
        run(() => request('setNativeModelFilter', { value }), '正在保存过滤条件…')
          .then(ok => { if (!ok) event.target.value = state.nativeModelFilter ?? ''; });
      }
    });
    container.append(element('div', { class: 'toolbar' }, filterInput));
    container.append(element('p', { class: 'hint section-hint', text: '过滤：分号分隔的子串条件，命中的官方模型（含 Fast/Fusion 变体）从 Devin 模型选择器中移除，. 与空格视作 -，如 opus-4-6;gemini-3-5;glm。清空表示不过滤；保存后等 Devin 刷新列表生效，不影响请求路由。' }));
    container.append(element('p', { class: 'hint section-hint', text: '移除只在本机模型列表中隐藏，不影响官方账号和权限；加回后等 Devin 刷新列表即可恢复。符合条件的官方模型会显示为预设候选；保存预设后才会生成组合，实际可用性取决于账号返回的模型目录。' }));
    container.append(element('div', { id: 'native-list', class: 'model-list', 'aria-label': '官方模型列表' }));
    renderNativeRows();
  }

  function renderNativeRows() {
    const container = byId('native-list');
    if (!container) return;
    container.replaceChildren();
    const all = state.nativeModels || [];
    const query = nativeSearch.trim().toLocaleLowerCase();
    const models = all.filter(model => !query || (model.uid + ' ' + (model.label || '')).toLocaleLowerCase().includes(query));
    if (!models.length) {
      container.append(element('div', { class: 'empty', text: all.length ? '没有匹配的模型。' : ({ loading: '正在同步后台官方模型列表…', unsupported: '当前后台版本暂不支持目录同步，等待后台更新后重试。', unavailable: '无法连接已验证的本地后台，请点击刷新重试。', empty: '后台尚未收到官方目录，请打开 Devin 模型选择器后刷新。' }[state.nativeCatalogStatus] || '尚未收到官方模型列表，请点击刷新重试。') }));
      return;
    }
    for (const model of models) {
      const action = element('input', {
        type: 'checkbox', role: 'switch', class: 'role-switch', checked: model.hidden !== true,
        disabled: state.enabled === false,
        'aria-label': '在列表中显示官方模型 ' + model.uid,
        onchange: event => {
          const show = event.target.checked;
          run(() => request('setNativeModelHidden', { uid: model.uid, hidden: !show }), show ? '正在恢复官方模型…' : '正在移除官方模型…')
            .then(ok => { if (!ok) event.target.checked = !show; });
        }
      });
      const status = model.hidden ? '已移除'
        : model.filtered ? '已过滤'
        : model.disabled ? '显示中 · 官方不可用'
        : model.eligible === true ? '显示中 · 可作 Lead / Sidekick'
        : '显示中 · 缺少支持的执行通道';
      container.append(element('div', { class: 'model-row' },
        element('span', { class: 'model-text' }, element('span', { class: 'model-title', text: model.label || model.uid }),
          element('span', { class: 'model-id', text: model.uid })),
        element('span', { class: 'hint', text: status }), action));
    }
  }

  const HOME_KINDS = { fusion: '我的 Fusion', model: 'BYOK 模型', 'official-fusion': '官方 Fusion', official: '官方模型', unknown: '暂不可用' };
  function renderHome() {
    const container = byId('home-models');
    container.replaceChildren();
    const customized = state.homeCustomized === true;
    const chosen = customized ? state.homeModels : state.homeDefaults || [], candidates = state.homeCandidates || [];
    const picker = state.nativePicker || {}, connected = picker.status === 'ready';
    byId('home-count').textContent = '自选 ' + chosen.length + ' · 置顶 ' + (picker.pinned || []).length + ' · 最近 ' + (picker.recent || []).length;
    const save = uids => run(() => request('setHomeModels', { uids }), '正在保存首页…', '已保存，应用到聊天菜单后生效。');
    const uids = chosen.map(item => item.uid);
    const move = (index, delta) => { const next = [...uids]; const [item] = next.splice(index, 1); next.splice(index + delta, 0, item); return save(next); };
    container.append(element('p', { class: 'hint mb', text: '第一页由首页 Fusion、Pinned（置顶）、Recently Used（最近使用）和首页其他模型组成。每个模型只列一次，思考档位在原生模型菜单内切换。灰色项也能移除、排序；账号权限保持原样。' }),
      element('div', { class: 'toolbar' }, button('同步当前第一页', () => run(() => request('refreshPicker'), '正在读取 Devin 当前列表…', '已同步当前列表。')),
        element('span', { class: 'hint', text: connected ? '已连接原生列表 · 自动同步' : picker.status === 'unsupported' ? '当前 Devin Desktop 已移除原生列表接口；Fusion BYOK 模型与首页自选仍可用' : picker.status === 'unavailable' ? '原生列表暂不可用，请同步重试' : '正在连接原生列表；首次升级请重新加载一次窗口' })),
      element('h3', { text: customized ? '首页自选模型' : '首页自选模型（默认）' }));
    if (chosen.length) {
      const list = element('div', { class: 'model-list mb', 'aria-label': '首页模型' });
      chosen.forEach((item, index) => list.append(element('div', { class: 'model-row' },
        element('div', { class: 'model-text' }, element('span', { class: 'model-title', text: item.label }),
          element('span', { class: 'model-sub', text: HOME_KINDS[item.kind] + (item.disabled ? ' · 账号不可用（灰色项）' : item.available ? '' : ' · 当前目录中不存在') })),
        element('div', { class: 'actions' },
          element('button', { type: 'button', class: 'quiet', text: '上移', disabled: index === 0 || off(), 'aria-label': '上移 ' + item.label, onclick: () => move(index, -1) }),
          element('button', { type: 'button', class: 'quiet', text: '下移', disabled: index === chosen.length - 1 || off(), 'aria-label': '下移 ' + item.label, onclick: () => move(index, 1) }),
          element('button', { type: 'button', class: 'quiet', text: '移除', disabled: off(), 'aria-label': '移除 ' + item.label, onclick: () => save(uids.filter(uid => uid !== item.uid)) })))));
      container.append(list);
    }
    if (customized && !chosen.length) container.append(element('p', { class: 'hint', text: '首页自选当前为空。置顶和最近使用独立保留；其他模型仍可搜索。' }));
    const select = element('select', { 'aria-label': '选择要加到首页的模型', disabled: off() });
    const remaining = candidates.filter(item => !uids.includes(item.uid));
    for (const kind of ['fusion', 'official-fusion', 'model', 'official']) {
      const items = remaining.filter(item => item.kind === kind);
      if (!items.length) continue;
      const group = element('optgroup', { label: HOME_KINDS[kind] });
      for (const item of items) { const option = element('option', { text: item.label + (item.disabled ? '（账号不可用）' : '') }); option.value = item.uid; group.append(option); }
      select.append(group);
    }
    const add = button('添加到首页', () => select.value && save([...uids, select.value]), '');
    add.disabled = !remaining.length || uids.length >= 50 || off();
    const reset = button('恢复默认', () => run(() => request('resetHomeModels'), '正在恢复默认首页…', '已恢复默认，应用到聊天菜单后生效。'));
    reset.disabled = !customized || off();
    container.append(element('div', { class: 'toolbar' }, select, add, reset));
    for (const [kind, title] of [['pinned', 'Pinned（置顶，含灰色项）'], ['recent', 'Recently Used（最近使用）']]) {
      const rows = picker[kind] || [], ids = rows.flatMap(item => item.uids || [item.uid]);
      const saveNative = next => run(() => request('setPickerList', { kind, uids: next, revision: picker.revision }),
        '正在保存 Devin 原生列表…', '已保存，点击应用到聊天菜单后生效。');
      container.append(element('h3', { text: title }));
      const list = element('div', { class: 'model-list mb', 'aria-label': title });
      if (!rows.length) list.append(element('div', { class: 'empty', text: connected ? '当前为空。' : '等待同步原生列表。' }));
      rows.forEach((item, index) => {
        const moveNative = delta => { const next = [...rows]; const [row] = next.splice(index, 1); next.splice(index + delta, 0, row); return saveNative(next.flatMap(item => item.uids || [item.uid])); };
        const status = item.hidden ? '已在官方列表中隐藏' : item.kind === 'unknown' ? '已失效的保存记录，原生菜单不显示' : item.disabled ? '账号不可用（灰色项，可编辑显示）' : HOME_KINDS[item.kind];
        list.append(element('div', { class: 'model-row' },
          element('div', { class: 'model-text' }, element('span', { class: 'model-title', text: item.kind === 'unknown' ? '已失效模型' : item.label }),
            element('span', { class: 'model-sub', text: status })),
          element('div', { class: 'actions' },
            element('button', { type: 'button', class: 'quiet', text: '上移', disabled: !connected || index === 0 || off(), 'aria-label': '上移' + kind + ' ' + item.label, onclick: () => moveNative(-1) }),
            element('button', { type: 'button', class: 'quiet', text: '下移', disabled: !connected || index === rows.length - 1 || off(), 'aria-label': '下移' + kind + ' ' + item.label, onclick: () => moveNative(1) }),
            element('button', { type: 'button', class: 'quiet', text: '移除', disabled: !connected || off(), 'aria-label': '移除' + kind + ' ' + item.label, onclick: () => saveNative(ids.filter(uid => !(item.uids || [item.uid]).includes(uid))) }))));
      });
      container.append(list);
      if (kind === 'pinned') {
        const pinSelect = element('select', { 'aria-label': '选择要置顶的模型', disabled: !connected || off() });
        const remainingPins = candidates.filter(item => !rows.some(row => row.uid === item.uid));
        for (const item of remainingPins) { const option = element('option', { text: item.label + (item.disabled ? '（账号不可用）' : '') }); option.value = item.uid; pinSelect.append(option); }
        const pinAdd = button('添加到置顶', () => pinSelect.value && saveNative([...ids, pinSelect.value]));
        pinAdd.disabled = !connected || !remainingPins.length || off();
        container.append(element('div', { class: 'toolbar' }, pinSelect, pinAdd));
      }
      const clear = button('清空' + (kind === 'pinned' ? '置顶' : '最近使用'), () => saveNative([]));
      clear.disabled = !connected || !rows.length || off(); container.append(clear);
    }
    const apply = button('应用到聊天菜单（刷新当前窗口）', () => run(() => request('picker.reload'), '正在刷新当前窗口…', '正在重新加载当前窗口。'));
    apply.disabled = off();
    container.append(element('div', { class: 'toolbar' }, apply),
      element('p', { class: 'hint', text: (picker.needsReload ? '列表已保存。' : '') + '应用时会合并同一 BYOK 模型的重复档位置顶，保留最前面的档位。原生菜单需要重新加载当前窗口才会重读数据；刷新可能中断本窗口正在进行的对话。最近使用还会随着后续选模型自动变化。' }));
    if (!candidates.some(item => item.kind.startsWith('official'))) container.append(element('p', { class: 'hint', text: '还没收到官方模型列表，打开一次 Devin 的模型选择器后，官方模型就会出现在这里。' }));
  }

  function openDialog(title) {
    const dialog = byId('editor-dialog');
    if (dialog.open) dialog.close();
    dialog.replaceChildren(element('h2', { id: 'dialog-title', text: title }));
    const form = element('form', { autocomplete: 'off' });
    dialog.append(form);
    return { dialog, form };
  }

  function field(label, control, hint) {
    return element('label', { class: 'field' }, element('span', { class: 'field-title', text: label }), control,
      hint ? element('span', { class: 'hint', text: hint }) : null);
  }

  function input(value, attributes = {}) {
    const node = element('input', { type: 'text', ...attributes });
    node.value = value == null ? '' : String(value);
    return node;
  }

  function finishDialog(dialog, form, submitText, onSubmit, extraButton) {
    const error = element('p', { class: 'dialog-error', role: 'alert' });
    const cancel = button('取消', () => dialog.close());
    const submit = element('button', { type: 'submit', text: submitText });
    form.append(error, element('div', { class: 'dialog-actions' }, extraButton || null, cancel, submit));
    let saving = false;
    const preventCancelWhileSaving = event => { if (saving) event.preventDefault(); };
    dialog.addEventListener('cancel', preventCancelWhileSaving);
    dialog.addEventListener('close', () => {
      dialog.removeEventListener('cancel', preventCancelWhileSaving);
      for (const node of form.querySelectorAll('input[type="password"]')) node.value = '';
    }, { once: true });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (saving || busy || !form.reportValidity()) return;
      saving = true;
      error.textContent = '';
      const controls = [...form.querySelectorAll('input, select, button')].map(node => [node, node.disabled]);
      for (const [node] of controls) node.disabled = true;
      setBusy(true);
      try {
        await onSubmit();
        dialog.close();
        notice('已保存。新建会话即可使用。', 'success');
      } catch (failure) {
        error.textContent = failure.message || '保存失败，请重试。';
      } finally {
        saving = false;
        for (const [node, disabled] of controls) node.disabled = disabled;
        setBusy(false);
      }
    });
    dialog.showModal();
  }

  function importDialog(providerId) {
    const candidates = state.importCandidates;
    if (!candidates || candidates.providerId !== providerId) throw new Error('模型列表已失效，请重新获取。');
    const { dialog, form } = openDialog('选择要导入的模型');
    form.classList.add('import-picker');
    const selected = new Set();
    const search = input('', { type: 'search', placeholder: '搜索模型名称或 ID', 'aria-label': '搜索可导入的模型' });
    const list = element('div', { class: 'model-list', 'aria-label': '可导入的模型列表' });
    const count = element('p', { class: 'hint', role: 'status' });
    let submit;
    const visible = () => {
      const query = search.value.trim().toLocaleLowerCase();
      return candidates.models.filter(model => (model.id + ' ' + model.label).toLocaleLowerCase().includes(query));
    };
    const updateCount = () => {
      count.textContent = '已选择 ' + selected.size + ' 个新模型 · 共 ' + candidates.models.length + ' 个可用模型';
      if (submit) submit.disabled = selected.size === 0;
    };
    const renderRows = () => {
      list.replaceChildren();
      for (const model of visible()) {
        const checkbox = element('input', { type: 'checkbox', checked: model.imported || selected.has(model.id), disabled: model.imported,
          onchange: event => { if (event.target.checked) selected.add(model.id); else selected.delete(model.id); updateCount(); } });
        list.append(element('label', { class: 'model-row model-label' }, checkbox,
          element('span', { class: 'model-text' }, element('span', { class: 'model-title', text: model.label }),
            element('span', { class: 'model-id', text: model.id })),
          model.imported ? element('span', { class: 'hint', text: '已导入' }) : null));
      }
      if (!list.childElementCount) list.append(element('p', { class: 'empty', text: candidates.models.length ? '没有匹配的模型。' : '供应商没有返回可用模型。' }));
      updateCount();
    };
    search.addEventListener('input', renderRows);
    form.append(element('p', { class: 'hint', text: '新模型默认不勾选；确认后仅导入所选模型。已有模型保持不变。' }), search,
      element('div', { class: 'selection-actions' }, button('全选当前结果', () => {
        for (const model of visible()) if (!model.imported) selected.add(model.id);
        renderRows();
      }), button('清空选择', () => { selected.clear(); renderRows(); })), list, count);
    finishDialog(dialog, form, '导入所选模型', () => request('importModels', { providerId, token: candidates.token, ids: [...selected] }));
    submit = form.querySelector('button[type="submit"]');
    renderRows();
  }

  function presetDialog(preset) {
    const { dialog, form } = openDialog(preset ? '编辑 Fusion 预设' : '新建 Fusion 预设');
    const name = input(preset?.name || '', { required: true, maxlength: 80, placeholder: '例如：日常开发、深入排查' });
    form.append(element('label', { class: 'field' }, element('span', { class: 'field-title', text: '预设名称' }), name));
    const selections = {};
    const key = ref => JSON.stringify([ref?.nativeUid || '', ref?.providerId || '', ref?.model || '', ref?.effort ?? null]);
    let missing = false;
    for (const role of ['lead', 'sidekick']) {
      const candidates = (state.presetCandidates?.[role] || []).map(item => ({ ...item, variants: [...(item.variants || [{ ref: item.ref, label: '默认' }])] }));
      if (!candidates.length) missing = true;
      if (preset?.[role] && !candidates.some(item => item.variants.some(variant => key(variant.ref) === key(preset[role])))) {
        const ref = preset[role];
        const family = candidates.find(item => ref.nativeUid ? item.ref.nativeUid === ref.nativeUid : !item.ref.nativeUid && item.ref.providerId === ref.providerId && item.ref.model === ref.model);
        const variant = { ref, label: '当前不可用：' + (ref.effort || '默认'), unavailable: true };
        if (family) family.variants.push(variant);
        else candidates.push({ ref, label: '当前不可用：' + (ref.nativeUid || ref.model), unavailable: true, variants: [variant] });
      }
      const title = role === 'lead' ? 'Lead 模型' : 'Sidekick 模型';
      const select = element('select', { required: true, 'aria-label': title });
      const effort = element('select', { 'aria-label': role === 'lead' ? 'Lead 思考档位' : 'Sidekick 思考档位' });
      const effortField = field('思考档位', effort);
      const savedEfforts = new Map();
      const refreshEffort = () => {
        const candidate = select.value === '' ? null : candidates[Number(select.value)];
        effort.replaceChildren();
        (candidate?.variants || []).forEach((variant, index) => effort.append(element('option', { value: String(index), text: variant.label, disabled: variant.unavailable === true })));
        const saved = savedEfforts.get(select.value);
        if (saved !== undefined) effort.value = saved;
        else if (preset?.[role]) {
          const index = (candidate?.variants || []).findIndex(variant => key(variant.ref) === key(preset[role]));
          if (index >= 0) effort.value = String(index);
        }
        effortField.hidden = !candidate || !!candidate.ref.nativeUid || candidate.variants.length === 1 && candidate.variants[0].ref.effort == null;
        effort.disabled = candidate?.unavailable === true || candidate?.variants.length === 1;
      };
      select.addEventListener('change', refreshEffort);
      effort.addEventListener('change', () => savedEfforts.set(select.value, effort.value));
      select.append(element('option', { value: '', text: '请选择' }));
      candidates.forEach((item, index) => select.append(element('option', { value: String(index), text: (item.ref.nativeUid ? '官方 · ' : '') + item.label, disabled: item.unavailable === true })));
      if (preset?.[role]) select.value = String(candidates.findIndex(item => item.variants.some(variant => key(variant.ref) === key(preset[role]))));
      refreshEffort();
      form.append(field(title, select), effortField);
      selections[role] = () => select.value === '' ? null : candidates[Number(select.value)]?.variants[Number(effort.value)]?.ref;
    }
    if (missing) form.append(element('p', { class: 'hint', text: '下拉框是空的？先在「导入的模型」里导入并启用模型。' }));
    finishDialog(dialog, form, '保存预设', () => request('saveFusionPreset', {
      ...(preset ? { id: preset.id } : {}), name: name.value, lead: selections.lead(), sidekick: selections.sidekick(),
    }));
  }

  function providerDialog(provider) {
    const { dialog, form } = openDialog(provider ? '编辑供应商' : '添加供应商');
    const name = input(provider?.name, { required: true, maxlength: 80, placeholder: '例如：CPA、OpenRouter' });
    const baseUrl = input(provider?.baseUrl, { type: 'url', required: true, placeholder: 'https://example.com/v1', spellcheck: 'false' });
    const apiFormat = element('select', { 'aria-label': 'API 类型' },
      element('option', { value: 'openai-responses', text: 'OpenAI Responses' }),
      element('option', { value: 'openai', text: 'OpenAI Chat Completions' }));
    apiFormat.value = provider?.apiFormat || 'openai-responses';
    const codexUnlock = element('input', { type: 'checkbox', checked: provider?.codexUnlock === true });
    const apiKey = input('', { type: 'password', autocomplete: 'new-password', placeholder: provider?.keyConfigured ? '留空保留现有密钥' : '输入 API Key', spellcheck: 'false' });
    form.append(field('名称', name), field('API 地址', baseUrl, '填写供应商的 API 基础地址，通常以 /v1 结尾。'),
      field('API 类型', apiFormat),
      element('div', { class: 'dialog-options field' }, element('label', { class: 'toggle' }, codexUnlock, 'Codex 专线')),
      element('p', { class: 'hint', text: '仅 cliproxyapi 等 Codex 网关渠道需要：始终走 Responses 契约并注入 Lite 身份头与必需字段，普通渠道请勿开启。' }),
      field('API Key', apiKey, provider?.keyConfigured ? '现有密钥不会在面板中显示。仅在需要替换时填写。' : '密钥保存在此电脑的插件配置中，不会显示在模型列表里。'));
    finishDialog(dialog, form, '保存供应商', () => {
      const payload = { name: name.value.trim(), baseUrl: baseUrl.value.trim(), apiFormat: apiFormat.value, codexUnlock: codexUnlock.checked };
      if (provider) payload.id = provider.id;
      if (apiKey.value.trim()) payload.apiKey = apiKey.value.trim();
      return request('saveProvider', payload);
    });
  }

  function confirmDialog(title, message, actionText, onConfirm, destructive = false) {
    const { dialog, form } = openDialog(title);
    form.append(element('p', { class: 'confirm-text', text: message }));
    finishDialog(dialog, form, actionText, async () => {
      // The dialog owns the operation state; callers should return the host request.
      const result = onConfirm();
      if (result && typeof result.then === 'function') await result;
    });
    if (destructive) form.querySelector('button[type="submit"]').classList.add('danger');
  }

  function deleteProvider(provider) {
    confirmDialog('删除供应商？', '将移除“' + provider.name + '”的配置、导入模型及相关 Fusion 组合。', '删除供应商',
      () => request('deleteProvider', { id: provider.id }), true);
  }

  function modelDialog(provider, model) {
    const { dialog, form } = openDialog(model ? '编辑模型' : '手动添加模型');
    const id = input(model?.id, { required: true, readOnly: Boolean(model), maxlength: 256, placeholder: '供应商返回的模型 ID', spellcheck: 'false' });
    const label = input(model?.label || '', { maxlength: 160, placeholder: '留空使用模型 ID' });
    const contextWindow = input(model?.contextWindow || 272000, { type: 'number', min: 1, step: 1, required: true });
    const maxOutputTokens = input(model?.maxOutputTokens || 32768, { type: 'number', min: 1, step: 1, required: true });
    form.append(field('模型 ID', id), field('显示名称', label), element('div', { class: 'field-grid' },
      field('上下文容量（tokens）', contextWindow), field('最大输出（tokens）', maxOutputTokens)));
    const enabled = element('input', { type: 'checkbox', checked: model ? modelDraft.get(model.id) : true });
    const supportsImages = element('input', { type: 'checkbox', checked: true, disabled: true });
    const efforts = input((model?.efforts || []).join(', '), { placeholder: '例如：low, medium, high', spellcheck: 'false' });
    const effortMode = element('select', { 'aria-label': '思考程度设置' },
      element('option', { value: 'auto', text: '自动预设（GPT/o 系列）' }),
      element('option', { value: 'manual', text: '手动设置档位' }),
      element('option', { value: 'none', text: '使用供应商默认（不指定程度）' }));
    effortMode.value = model?.effortMode || (model?.efforts?.length ? 'manual' : 'auto');
    efforts.disabled = effortMode.value !== 'manual';
    effortMode.addEventListener('change', () => { efforts.disabled = effortMode.value !== 'manual'; });
    form.append(element('div', { class: 'dialog-options field' }, element('label', { class: 'toggle' }, enabled, '启用此模型')));
    form.append(element('div', { class: 'dialog-options field' }, element('label', { class: 'toggle' }, supportsImages, '图片输入已启用')),
      field('思考程度设置', effortMode, 'GPT/o 系列预设 Low、Medium、High、XHigh。其他模型保持默认，也可手动调整。'),
      field('手动思考档位', efforts, '填写供应商支持的档位，以逗号分隔，例如 low, medium, high。'));
    const remove = model ? element('button', { type: 'button', class: 'danger', text: '删除模型', onclick: () => {
      dialog.close();
      confirmDialog('删除模型？', '将从“' + provider.name + '”移除“' + model.id + '”。之后仍可重新导入。', '删除模型',
        () => request('updateModels', { providerId: provider.id, changes: [], removeIds: [model.id] }), true);
    } }) : null;
    finishDialog(dialog, form, model ? '保存模型' : '添加模型', () => {
      const saved = { id: id.value.trim(), label: label.value.trim() || id.value.trim(), enabled: enabled.checked,
        contextWindow: Number(contextWindow.value), maxOutputTokens: Number(maxOutputTokens.value),
        supportsImages: supportsImages.checked, effortMode: effortMode.value,
        efforts: effortMode.value === 'auto' ? [] : [...new Set(efforts.value.split(/[,，\s]+/).map(value => value.trim()).filter(Boolean))] };
      if (!model) delete saved.supportsImages;
      if (model) {
        const previousEnabled = modelDraft.get(saved.id);
        modelDraft.set(saved.id, saved.enabled);
        return request('updateModels', { providerId: provider.id, changes: [saved] }).catch(error => {
          modelDraft.set(saved.id, previousEnabled);
          throw error;
        });
      }
      return request('addModel', { providerId: provider.id, model: saved });
    }, remove);
  }

  byId('add-provider').addEventListener('click', () => providerDialog());
  byId('export-config').addEventListener('click', () => run(() => request('exportConfig'), '正在导出配置…'));
  byId('import-config').addEventListener('click', () => run(() => request('importConfig'), '正在导入配置…'));
  byId('plugin-enabled').addEventListener('change', event => {
    const value = event.target.checked;
    run(() => request('setEnabled', { enabled: value }), value ? '正在启用插件…' : '正在停用插件…').then(ok => { if (!ok) event.target.checked = !value; });
  });
  window.addEventListener('message', event => {
    const message = event.data;
    if (!message || typeof message !== 'object') return;
    if (message.type === 'state' && message.state && Array.isArray(message.state.providers)) {
      const initial = !state;
      const previousState = state;
      state = message.state;
      render(previousState);
      if (initial) { byId('main').setAttribute('aria-busy', 'false'); notice(''); }
    } else if (message.type === 'picker-state' && state && message.state) {
      Object.assign(state, message.state);
      if (!busy) renderHome();
    } else if (message.type === 'result') {
      const operation = pending.get(message.id);
      if (!operation) return;
      pending.delete(message.id);
      clearTimeout(operation.timeout);
      if (message.ok) operation.resolve(message.note);
      else operation.reject(new Error(typeof message.error === 'string' ? message.error : '操作失败，请重试。'));
    }
  });
  request('ready').catch(error => notice(error.message, 'error'));
}

module.exports = { renderPanel };
