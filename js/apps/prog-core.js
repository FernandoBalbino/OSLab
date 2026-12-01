(function createProgCore(global) {
  "use strict";
  // Base dos 15 programas da trilha "Programas do PC Novo": registro, dados salvos, menus, caixas de diálogo
  // e a janela Abrir/Salvar do Windows. Cada programa se registra em js/apps/prog-apps-*.js.
  const O = global.OSLab;
  const C = () => O.progsCatalog;
  const KEY = "oslab.progapps.v1";
  const safe = (v) => O.ui.escapeHtml(v);
  const defs = {};
  const ids = new Set();
  let store = {};
  try { const saved = JSON.parse(global.localStorage.getItem(KEY)); if (saved && typeof saved === "object") store = saved; } catch (_) { /* começa limpo */ }
  const save = () => { try { global.localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) { /* sem armazenamento */ } };
  const emit = (type, detail = {}) => O.events.emit(type, detail, "progApps");

  /** ícone de interface (Fluent UI, MIT) pintado na cor do texto */
  const ic = (name, cls = "") => `<i class="pg-ic ${cls}" style="-webkit-mask-image:url(assets/progs/ui/${name}.svg);mask-image:url(assets/progs/ui/${name}.svg)" aria-hidden="true"></i>`;
  const img = (src, cls = "", alt = "") => `<img class="${cls}" src="${src}" alt="${safe(alt)}" />`;

  function register(id, def) { defs[id] = def; ids.add(id); }
  function data(id) {
    if (!store[id] || typeof store[id] !== "object") { store[id] = defs[id]?.initial ? defs[id].initial() : {}; save(); }
    return store[id];
  }
  function reset(id) {
    store[id] = defs[id]?.initial ? defs[id].initial() : {};
    save();
    defs[id]?.onReset?.();
  }
  function render(record) {
    const def = defs[record.appId];
    if (!def) return;
    record.element.classList.add("prog-window");
    record.toolbar.classList.add("is-hidden");
    def.render(record, data(record.appId));
    if (!record.pgWired) {
      record.pgWired = true;
      record.content.addEventListener("click", (event) => {
        if (event.target.closest("[data-pg-menu]") || !event.target.closest(".pg-menubar")) closeMenus(record, event);
        // duplo clique confiável: a lista se redesenha no 1º clique, então o 2º clique no mesmo item vale como duplo clique
        if (def.dblclick && !event.target.closest(".pg-modal")) {
          const hit = event.target.closest(DBL), key = hit ? DBL_ATTRS.map((a) => hit.getAttribute(a)).join("|") : null, now = Date.now();
          if (key && record.pgLast?.key === key && now - record.pgLast.t < 480) { record.pgLast = null; record.pgSynth = now; def.dblclick(record, event, data(record.appId)); return; }
          record.pgLast = key ? { key, t: now } : null;
        }
        def.click?.(record, event, data(record.appId));
      });
      if (def.input) record.content.addEventListener("input", (event) => def.input(record, event, data(record.appId)));
      if (def.change) record.content.addEventListener("change", (event) => def.change(record, event, data(record.appId)));
      if (def.submit) record.content.addEventListener("submit", (event) => { event.preventDefault(); def.submit(record, event, data(record.appId)); });
      if (def.keydown) record.content.addEventListener("keydown", (event) => def.keydown(record, event, data(record.appId)));
      if (def.dblclick) record.content.addEventListener("dblclick", (event) => { if (Date.now() - (record.pgSynth || 0) > 700 && !event.target.closest(".pg-modal")) def.dblclick(record, event, data(record.appId)); });
    }
  }
  const DBL_ATTRS = ["data-wr-row", "data-wr-up", "data-rv-sel", "data-vlc-video"];
  const DBL = DBL_ATTRS.map((a) => `[${a}]`).join(",");
  const rerender = (record) => { if (record?.element?.isConnected) render(record); };
  const recordOf = (appId) => O.windowManager?.getWindows?.().find((r) => r.appId === appId) || null;

  // ---------------- barra de menus clássica (Arquivo, Editar, ...) ----------------
  /** menus: [{ id, label, items: [{ id, label, key, sep, disabled, check }] }] */
  function menubar(record, menus, cls = "") {
    const open = record.pgMenu;
    return `<nav class="pg-menubar ${cls}" role="menubar">${menus.map((m) => `<div class="pg-menu${open === m.id ? " is-open" : ""}"><button type="button" role="menuitem" data-pg-menu-open="${m.id}" ${m.attr || ""}>${m.label}</button>${open === m.id ? `<div class="pg-menu-pop" role="menu">${m.items.map((it) => it.sep ? "<hr />" : `<button type="button" role="menuitem" data-pg-menu="${it.id}" ${it.disabled ? "disabled" : ""}><span class="pg-check">${it.check ? "✓" : ""}</span><span>${it.label}</span><kbd>${it.key || ""}</kbd>${it.sub ? "<b>›</b>" : ""}</button>`).join("")}</div>` : ""}</div>`).join("")}</nav>`;
  }
  /** devolve o id do item de menu clicado (ou abre/fecha o menu) */
  function menuClick(record, event) {
    const opener = event.target.closest("[data-pg-menu-open]")?.dataset.pgMenuOpen;
    if (opener) { record.pgMenu = record.pgMenu === opener ? null : opener; rerender(record); return { handled: true }; }
    const item = event.target.closest("[data-pg-menu]")?.dataset.pgMenu;
    if (item) { record.pgMenu = null; record.content.querySelectorAll(".pg-menu.is-open").forEach((m) => { m.classList.remove("is-open"); m.querySelector(".pg-menu-pop")?.remove(); }); return { handled: false, item }; }
    return { handled: false };
  }
  function closeMenus(record, event) { if (record.pgMenu && !event.target.closest("[data-pg-menu-open]")) { record.pgMenu = null; if (!event.target.closest("[data-pg-menu]")) rerender(record); } }

  // ---------------- caixas de diálogo dentro da janela do programa ----------------
  function modal(record, html, cls = "") {
    closeModal(record);
    const layer = document.createElement("div");
    layer.className = `pg-modal ${cls}`;
    layer.innerHTML = html;
    record.content.appendChild(layer);
    return layer;
  }
  function closeModal(record) { record.content?.querySelectorAll(":scope > .pg-modal").forEach((m) => m.remove()); }

  // ---------------- janela "Abrir" / "Salvar como" do Windows 11 ----------------
  const FS = () => O.fileSystem;
  const places = () => [["Área de Trabalho", FS().roots.desktop, "desktop"], ["Downloads", FS().roots.downloads, "downloads"], ["Documentos", FS().roots.documents, "documents"], ["Imagens", FS().roots.pictures, "pictures"], ["Vídeos", FS().roots.videos, "videos"]];
  const winIc = (name) => `<img src="assets/icons/win11/${name}-16.png" alt="" width="16" height="16" />`;
  const extOf = (name) => (String(name).match(/\.([a-z0-9]+)$/i)?.[1] || "").toLowerCase();
  const fileIcon = (item) => {
    if (item.kind === "folder") return winIc("folder");
    const e = extOf(item.name);
    if (["rar", "zip", "7z"].includes(e)) return O.software?.isInstalled?.("winrar") ? `<img src="assets/progs/icons/winrar.png" alt="" width="16" height="16" />` : winIc("zip");
    if (e === "pdf") return O.software?.isInstalled?.("acrobat") ? `<img src="assets/progs/files/pdf.svg" alt="" width="16" height="16" />` : winIc("file");
    if (["mp4", "mkv", "avi"].includes(e)) return O.software?.isInstalled?.("vlc") ? `<img src="assets/progs/icons/vlc.png" alt="" width="16" height="16" />` : winIc("videos");
    if (["png", "jpg", "jpeg"].includes(e)) return winIc("image-file");
    if (["txt", "html", "css", "js"].includes(e)) return winIc("text");
    const prog = C().byFile(item.name);
    if (prog) return `<img src="${prog.icon}" alt="" width="16" height="16" />`;
    return winIc("file");
  };
  const sizeLabel = (bytes) => bytes >= 1073741824 ? `${(bytes / 1073741824).toFixed(2).replace(".", ",")} GB` : bytes >= 1048576 ? `${Math.round(bytes / 1048576).toLocaleString("pt-BR")} MB` : `${Math.max(1, Math.round(bytes / 1024)).toLocaleString("pt-BR")} KB`;
  /**
   * opts: { title, mode: "open"|"save", folder, accept: ["pdf"], name, types: [[label, ext]], okLabel, onPick(result) }
   * result (abrir) = item do Explorador · result (salvar) = { folderId, name }
   */
  function fileDialog(record, opts) {
    const st = record.pgFile = { folder: opts.folder || FS().roots.documents, selected: null, name: opts.name || "", type: 0, ...opts };
    const draw = () => {
      const items = FS().list(st.folder).filter((it) => it.kind === "folder" || !st.accept || st.accept.includes(extOf(it.name)) || st.accept.includes("*"));
      const crumb = places().find((p) => p[1] === st.folder)?.[0] || FS().get(st.folder)?.name || "Este Computador";
      layer.innerHTML = `<section class="pg-filedlg" role="dialog" aria-label="${safe(st.title)}"><header><span>${safe(st.title)}</span><button type="button" data-fd="cancel" aria-label="Fechar">✕</button></header>
        <div class="pg-fd-bar"><button type="button" data-fd="up" aria-label="Acima">↑</button><div class="pg-fd-path">${winIc("this-pc")}<span>Este Computador</span><b>›</b><span>${safe(crumb)}</span></div><label class="pg-fd-search"><input placeholder="Pesquisar em ${safe(crumb)}" aria-label="Pesquisar" /></label></div>
        <div class="pg-fd-body"><nav>${places().map(([label, id, icon]) => `<button type="button" data-fd-place="${id}" class="${st.folder === id ? "is-on" : ""}">${winIc(icon)}${label}</button>`).join("")}</nav>
        <div class="pg-fd-list"><div class="pg-fd-head"><span>Nome</span><span>Data de modificação</span><span>Tipo</span><span>Tamanho</span></div>${items.length ? items.map((it) => `<button type="button" class="pg-fd-row${st.selected === it.id ? " is-sel" : ""}" data-fd-item="${it.id}"><span>${fileIcon(it)}${safe(it.name)}</span><span>${new Date(it.createdAt || Date.now()).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span><span>${it.kind === "folder" ? "Pasta de arquivos" : `Arquivo ${extOf(it.name).toUpperCase()}`}</span><span>${it.kind === "folder" ? "" : sizeLabel(it.sizeBytes || 0)}</span></button>`).join("") : `<p class="pg-fd-empty">Esta pasta está vazia.</p>`}</div></div>
        <footer><label>Nome do arquivo:<input name="pg-fd-name" value="${safe(st.name)}" autocomplete="off" spellcheck="false" /></label><select aria-label="Tipo de arquivo">${(st.types || [["Todos os arquivos (*.*)", "*"]]).map(([label], i) => `<option ${i === st.type ? "selected" : ""}>${safe(label)}</option>`).join("")}</select><div><button type="button" class="is-primary" data-fd="ok">${safe(st.okLabel || (st.mode === "save" ? "Salvar" : "Abrir"))}</button><button type="button" data-fd="cancel">Cancelar</button></div></footer></section>`;
      if (st.mode === "save") layer.querySelector("[name=pg-fd-name]").focus();
    };
    const layer = modal(record, "", "pg-modal-file");
    const finish = (result) => { closeModal(record); record.pgFile = null; if (result) opts.onPick?.(result); };
    layer.addEventListener("click", (event) => {
      event.stopPropagation();
      const fd = event.target.closest("[data-fd]")?.dataset.fd;
      const place = event.target.closest("[data-fd-place]")?.dataset.fdPlace;
      const row = event.target.closest("[data-fd-item]")?.dataset.fdItem;
      if (place) { st.folder = place; st.selected = null; draw(); }
      if (row) {
        const it = FS().get(row), now = Date.now();
        if (st.selected === row && now - (st.lastClick || 0) < 480) { st.lastClick = 0; openRow(it); return; }
        st.selected = row; st.lastClick = now;
        if (it?.kind === "file") st.name = it.name;
        layer.querySelectorAll("[data-fd-item]").forEach((b) => b.classList.toggle("is-sel", b.dataset.fdItem === row));
        const input = layer.querySelector("[name=pg-fd-name]");
        if (input && it?.kind === "file") input.value = it.name;
      }
      if (fd === "up") { const cur = FS().get(st.folder); if (cur?.parentId) { st.folder = cur.parentId; draw(); } }
      if (fd === "cancel") finish(null);
      if (fd === "ok") pick();
    });
    function openRow(it) {
      if (it?.kind === "folder") { st.folder = it.id; st.selected = null; draw(); }
      else if (it) { st.selected = it.id; st.name = it.name; pick(); }
    }
    layer.addEventListener("dblclick", (event) => {
      const row = event.target.closest("[data-fd-item]")?.dataset.fdItem;
      if (row && layer.isConnected) openRow(FS().get(row));
    });
    layer.addEventListener("input", (event) => { if (event.target.name === "pg-fd-name") st.name = event.target.value; });
    layer.addEventListener("change", (event) => { if (event.target.matches("select")) st.type = event.target.selectedIndex; });
    layer.addEventListener("keydown", (event) => { if (event.key === "Enter" && event.target.name === "pg-fd-name") { event.preventDefault(); pick(); } if (event.key === "Escape") finish(null); });
    function pick() {
      if (st.mode === "save") {
        let name = String(st.name || "").trim();
        if (!name) return;
        const ext = (st.types?.[st.type] || [])[1];
        if (ext && ext !== "*" && !/\.[a-z0-9]+$/i.test(name)) name += `.${ext}`;
        finish({ folderId: st.folder, name });
        return;
      }
      const it = st.selected ? FS().get(st.selected) : FS().list(st.folder).find((x) => x.kind === "file" && x.name.toLowerCase() === String(st.name).trim().toLowerCase());
      if (it?.kind === "folder") { st.folder = it.id; st.selected = null; draw(); return; }
      if (it) finish(it);
    }
    draw();
  }

  // ---------------- arquivos da trilha ----------------
  function ensureFile(parentId, name, sizeBytes, mime = "application/octet-stream", content = "") {
    return FS().find(parentId, name, "file") || FS().create({ parentId, kind: "file", name, sizeBytes, mime, content });
  }
  function removeFile(parentId, name) {
    const it = FS().find(parentId, name);
    if (it) FS().permanentlyDelete(it.id);
    O.shell?.refreshDesktop?.();
  }
  function removeAnywhere(name) {
    places().forEach(([, id]) => { const it = FS().find(id, name); if (it) removeFile(id, name); });
  }

  /** abrir pelo Explorador (duplo clique): instaladores, arquivos .rar, .pdf, .mp4... */
  function openFile(item) {
    if (!item || item.kind !== "file") return false;
    const prog = C().byFile(item.name);
    if (prog) { O.progInstaller?.open(prog.id, { fromFile: true }); return true; }
    const e = extOf(item.name);
    for (const [id, def] of Object.entries(defs)) {
      if (def.opens?.includes(e) && O.software?.isInstalled?.(id)) {
        const record = O.shell.openApp(id);
        if (record) def.openFile?.(record, item, data(id));
        return true;
      }
    }
    if (/crack|keygen|ativador/i.test(item.name)) {
      if (O.software?.isInstalled?.("avast")) { O.ui.notify("Avast: ameaça bloqueada", `${item.name} foi bloqueado por ser perigoso.`, "warning", 6000); emit("progs:avast-blocked", { name: item.name }); }
      else O.ui.notify("Cuidado!", `${item.name} parece um programa pirata. Arquivos assim costumam trazer vírus. Não abra.`, "warning", 6500);
      return true;
    }
    const hint = { rar: ["O Windows não abre .rar", "Instale o WinRAR para abrir e extrair este arquivo."], pdf: ["Leitor de PDF", "Instale o Adobe Acrobat Reader para ler este PDF."], mp4: ["Vídeo", "Instale o VLC media player para assistir a este vídeo."], mkv: ["Vídeo", "Instale o VLC media player para assistir a este vídeo."], iso: ["Imagem de disco", "Para gravar este ISO num pendrive, use o Rufus."] }[e];
    if (hint) { O.ui.notify(hint[0], hint[1], "info", 5600); return true; }
    return false;
  }

  // download concluído no navegador = arquivo de verdade na pasta Downloads
  O.events.subscribe("install:download-completed", ({ detail = {} }) => {
    const inst = O.software?.installers?.[detail.installerId];
    if (!inst?.prog) return;
    ensureFile(FS().roots.downloads, inst.fileName, inst.totalMb * 1048576, "application/x-msdownload");
    O.shell?.refreshDesktop?.();
  });

  O.progApps = { ids, defs, register, render, rerender, data, reset, save, emit, ic, img, safe, menubar, menuClick, modal, closeModal, fileDialog, ensureFile, removeFile, removeAnywhere, openFile, extOf, sizeLabel, recordOf, fileIcon };
})(window);
