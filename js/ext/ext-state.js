(function createExtState(global) {
  "use strict";
  // Estado das extensões do Chrome do OSLab: instaladas, ativadas, fixadas, acesso ao site, modo do desenvolvedor,
  // dados de cada extensão (cofre do Bitwarden, níveis do uBOL...) e as denúncias feitas na loja.
  const O = global.OSLab = global.OSLab || {};
  const KEY = "oslab.ext.v1";
  const C = () => O.extCatalog;
  const listeners = new Set();
  const blank = () => ({ v: 1, installed: {}, order: [], devMode: false, data: {}, reported: {}, kept: {}, granted: {} });
  function load() { try { const v = JSON.parse(global.localStorage.getItem(KEY)); return v?.v === 1 && v.installed ? { ...blank(), ...v } : blank(); } catch (_) { return blank(); } }
  let state = load();
  function save() { try { global.localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* sem armazenamento */ } }
  function publish(type, detail = {}) {
    save();
    if (type) O.events?.emit?.(type, detail, "extState");
    listeners.forEach((fn) => { try { fn(type, detail); } catch (err) { console.error(err); } });
  }
  const hasHostPerm = (e) => e?.perms?.some((p) => /todos os sites|em todos|qualquer página/.test(p) && !/Bloquear/.test(p));
  function defaults(id) {
    return ({
      darkreader: { on: true, mode: "dark", brightness: 100, contrast: 100, sepia: 0, grayscale: 0, off: [] },
      ubol: { def: 2, levels: {} },
      translate: { pages: {} },
      readaloud: { rate: 1, voice: "Google português do Brasil" },
      languagetool: { fixed: {} },
      bitwarden: { account: null, locked: false, items: [] },
      colorzilla: { history: [], last: null },
    })[id] || {};
  }
  const isInstalled = (id) => Boolean(state.installed[id]);
  const entry = (id) => state.installed[id] || null;
  function install(id, opts = {}) {
    const e = C().byId(id);
    if (!e || isInstalled(id)) return entry(id);
    state.installed[id] = { enabled: true, pinned: Boolean(opts.pinned), access: hasHostPerm(e) ? "all" : "none", sites: [], incognito: false, at: Date.now(), source: opts.source || "store" };
    state.order = [...state.order.filter((x) => x !== id), id];
    state.data[id] = { ...defaults(id), ...(opts.keepData ? state.data[id] : {}) };
    if (!opts.silent) publish("ext:installed", { id, source: opts.source || "store", fake: e.fake });
    else save();
    return entry(id);
  }
  function remove(id, opts = {}) {
    if (!isInstalled(id)) return false;
    delete state.installed[id]; state.order = state.order.filter((x) => x !== id); delete state.granted[id];
    publish("ext:removed", { id, via: opts.via || "extensions", report: Boolean(opts.report) });
    return true;
  }
  function setEnabled(id, on) { const x = entry(id); if (!x || x.enabled === Boolean(on)) return; x.enabled = Boolean(on); publish("ext:enabled", { id, on: x.enabled }); }
  function setPinned(id, on) { const x = entry(id); if (!x || x.pinned === Boolean(on)) return; x.pinned = Boolean(on); publish("ext:pinned", { id, on: x.pinned }); }
  function setAccess(id, access, host) {
    const x = entry(id); if (!x || x.access === "none") return;
    x.access = access; if (access === "site" && host) x.sites = [host]; if (access !== "click") delete state.granted[id];
    publish("ext:access", { id, access, host: host || null });
  }
  function setIncognito(id, on) { const x = entry(id); if (!x) return; x.incognito = Boolean(on); publish("ext:incognito", { id, on: x.incognito }); }
  function setDevMode(on) { if (state.devMode === Boolean(on)) return; state.devMode = Boolean(on); publish("ext:devmode", { on: state.devMode }); }
  function grant(id, host) { const g = state.granted[id] = state.granted[id] || []; if (!g.includes(host)) g.push(host); save(); }
  /** a extensão pode agir nesta página? (ligada e com acesso ao site) */
  function canRun(id, host) {
    const x = entry(id); if (!x || !x.enabled) return false;
    if (/^chrome(-extension)?:$/.test(host) || host === "chromewebstore.google.com") return false;
    if (x.access === "none" || x.access === "all") return true;
    if (x.access === "site") return x.sites.includes(host);
    return Boolean(state.granted[id]?.includes(host));
  }
  const data = (id) => (state.data[id] = state.data[id] || defaults(id));
  function update(id, patch, type, detail = {}) { Object.assign(data(id), patch); publish(type || "ext:data", { id, ...detail }); }
  function report(id, reason) { state.reported[id] = { reason, at: Date.now() }; publish("ext:reported", { id, reason }); }
  function keep(id) { state.kept[id] = true; publish("ext:kept", { id }); }
  const flagged = () => state.order.filter((id) => C().byId(id)?.flag && !state.kept[id]);
  /** extensão ligada que trocou o mecanismo de pesquisa (ou a nova guia) */
  const hijacker = (what = "search") => { const on = state.order.filter((id) => state.installed[id].enabled); return on.find((id) => C().byId(id)?.hijack) || (what === "ntp" ? on.find((id) => C().byId(id)?.ntp) : null) || null; };
  function list() { return state.order.map((id) => ({ id, ...state.installed[id], ext: C().byId(id) })).filter((x) => x.ext); }
  function reset() { state = blank(); publish("ext:reset"); }
  function snapshot() { return JSON.parse(JSON.stringify(state)); }
  O.extState = { isInstalled, entry, install, remove, setEnabled, setPinned, setAccess, setIncognito, setDevMode, grant, canRun, data, update, report, keep, flagged, hijacker, list, reset, snapshot, hasHostPerm,
    get devMode() { return state.devMode; }, reported: (id) => state.reported[id] || null, kept: (id) => Boolean(state.kept[id]),
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); } };
})(window);
