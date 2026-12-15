(function createCadPhoneApp(global) {
  "use strict";
  // App "Vincular ao Celular" (Phone Link do Windows 11): mostra no PC os SMS e as notificações de e-mail que
  // chegam no celular do aluno. Os códigos de verificação e os links de confirmação da Trilha Final chegam aqui.
  const O = global.OSLab;
  const safe = (v) => O.ui.escapeHtml(String(v ?? ""));
  const records = new Set();
  let tab = "msgs", selected = null, lastCount = 0;
  const time = (at) => new Date(at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  function codeBlock(m) { return m.code ? `<div class="pl-code"><span>Código</span><strong>${safe(m.code.replace(/(\d{3,4})(?=\d{3,4}$)/, "$1 "))}</strong><button type="button" data-pl="copy" data-v="${safe(m.code)}">Copiar</button></div>` : ""; }
  function item(m) {
    const open = selected === m.id, sms = m.kind === "sms";
    const body = open ? `<div class="pl-body"><p>${safe(m.body)}</p>${m.link && sms ? `<button type="button" class="pl-sms-link" data-pl="link" data-v="${safe(m.id)}">${safe(m.linkLabel || m.link)}</button>` : ""}${codeBlock(m)}${m.link && !sms ? `<button type="button" class="pl-btn" data-pl="link" data-v="${safe(m.id)}">${safe(m.linkLabel)}</button>` : ""}${sms ? m.spam ? `<p class="pl-spam">🚫 Denunciado como spam e número bloqueado.</p>` : `<button type="button" class="pl-report" data-pl="spam" data-v="${safe(m.id)}">Denunciar spam e bloquear</button>` : ""}</div>` : "";
    return `<article class="pl-item ${open ? "is-open" : ""} ${m.read ? "" : "is-unread"} ${m.spam ? "is-spam" : ""}"><button type="button" class="pl-row" data-pl="open" data-v="${safe(m.id)}"><span class="pl-av ${sms ? "" : "is-mail"}">${sms ? safe((m.from || "?")[0].toUpperCase()) : "✉"}</span><span class="pl-txt"><strong>${safe(sms ? m.from : `${m.from} · ${m.subject}`)}</strong><small>${safe(m.body)}</small></span><time>${time(m.at)}</time></button>${body}</article>`;
  }
  function render(record) {
    records.add(record);
    const all = O.cadState.messages().reverse(), sms = all.filter((m) => m.kind === "sms"), mail = all.filter((m) => m.kind === "email");
    if (all.length > lastCount) { const newest = all[0]; if (newest) { selected = newest.id; tab = newest.kind === "sms" ? "msgs" : "notif"; } }
    lastCount = all.length;
    const list = tab === "msgs" ? sms : mail;
    if (selected && list.some((m) => m.id === selected)) { const m = list.find((x) => x.id === selected); if (!m.read) global.setTimeout(() => O.cadState.markRead(m.id), 0); }
    const unread = (arr) => arr.filter((m) => !m.read && !m.spam).length;
    record.content.innerHTML = `<section class="pl-app"><aside class="pl-side"><div class="pl-phone"><div class="pl-screen"><span>${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span><b>📶 🔋 82%</b></div><strong>Celular do Alex</strong><small>${safe(O.cadState.DEMO.CEL)}</small><em>● Conectado</em></div><nav><button type="button" class="${tab === "msgs" ? "is-on" : ""}" data-pl="tab" data-v="msgs">💬 Mensagens${unread(sms) ? `<i>${unread(sms)}</i>` : ""}</button><button type="button" class="${tab === "notif" ? "is-on" : ""}" data-pl="tab" data-v="notif">🔔 Notificações${unread(mail) ? `<i>${unread(mail)}</i>` : ""}</button></nav><p class="pl-tip">Os SMS e os e-mails do celular aparecem aqui no computador.</p></aside><main class="pl-main"><h1>${tab === "msgs" ? "Mensagens (SMS)" : "Notificações · Gmail"}</h1>${list.length ? list.map(item).join("") : `<div class="pl-empty"><b>${tab === "msgs" ? "💬" : "🔔"}</b><p>${tab === "msgs" ? "Nenhuma mensagem ainda. Os códigos por SMS chegam aqui." : "Nenhuma notificação. Os e-mails de confirmação chegam aqui."}</p></div>`}</main></section>`;
    record.address.textContent = "Vincular ao Celular";
    if (record.plWired) return;
    record.plWired = true;
    record.content.addEventListener("click", (event) => {
      const b = event.target.closest("[data-pl]"); if (!b) return;
      const act = b.dataset.pl, v = b.dataset.v;
      if (act === "tab") { tab = v; selected = null; render(record); }
      if (act === "open") { selected = selected === v ? null : v; render(record); }
      if (act === "copy") { try { global.navigator.clipboard?.writeText?.(v); } catch (_) { /* sem área de transferência */ } O.ui.notify("Código copiado", "Cole no site com Ctrl+V.", "info", 2500); }
      if (act === "spam") { O.cadState.report(v); render(record); }
      if (act === "link") openLink(O.cadState.messages().find((m) => m.id === v));
    });
  }
  /** o link do SMS ou do e-mail abre numa guia nova do Chrome */
  function openLink(m) {
    if (!m?.link) return;
    O.cadState.markRead(m.id);
    const existing = O.windowManager?.getWindows?.().find((r) => r.appId === "google");
    const rec = O.shell.openApp("google") || existing;
    global.setTimeout(() => {
      const r = O.windowManager?.getWindows?.().find((x) => x.appId === "google") || rec;
      if (!r) return;
      if (existing && O.browserApp.openTab) O.browserApp.openTab(r, m.link); else O.browserApp.navigate(r, m.link);
      O.events.emit("cad:link-opened", { id: m.id, platform: m.platform, url: m.link }, "cadPhone");
    }, existing ? 30 : 120);
  }
  O.cadState.subscribe(() => records.forEach((r) => (r.element?.isConnected ? render(r) : records.delete(r))));
  O.cadPhoneApp = { render, openLink };
})(window);
