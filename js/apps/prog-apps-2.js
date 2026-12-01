(function createProgApps2(global) {
  "use strict";
  // Notepad++ 8.9.8.1, CPU-Z 3.01, CrystalDiskInfo 9.9.2, CCleaner 7 e AnyDesk 9.8.
  const O = global.OSLab;
  const P = O.progApps;
  const { ic, safe, emit } = P;
  const FS = () => O.fileSystem;
  const later = (fn, ms) => global.setTimeout(fn, ms);
  const user = () => O.users?.getCurrent?.()?.username || "Aluno";
  const ROOTDIR = () => { const R = FS().roots; return { [R.desktop]: "Desktop", [R.documents]: "Documents", [R.downloads]: "Downloads", [R.pictures]: "Pictures", [R.videos]: "Videos" }; };

  // =====================================================================================
  // Notepad++
  // =====================================================================================
  const NPP_ICONS = ["new", "open", "save", "saveall", "close", "closeall", "print", "|", "cut", "copy", "paste", "|", "undo", "redo", "|", "find", "findrep", "|", "zoomIn", "zoomOut", "|", "syncV", "syncH", "|", "wrap", "allChars", "indentGuide", "|", "udl", "docMap", "docList", "funcList", "fileBrowser", "|", "monitoring", "|", "startrecord", "stoprecord", "playrecord", "playrecord_m", "saverecord"];
  const NPP_LANG = { normal: "Arquivo de texto normal", html: "Hyper Text Markup Language file", css: "Cascading Style Sheets File", javascript: "JavaScript file", python: "Python file", php: "PHP Hypertext Preprocessor file" };
  const langFromName = (name) => ({ html: "html", htm: "html", css: "css", js: "javascript", py: "python", php: "php" }[P.extOf(name)] || "normal");
  function highlight(code, lang) {
    const esc = safe(code);
    if (lang === "html") return esc
      .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<i class="np-com">$1</i>')
      .replace(/(&lt;\/?)([a-zA-Z0-9!]+)((?:\s+[^&]*?)?)(\/?&gt;)/g, (m, open, tag, attrs, close) => `<i class="np-tag">${open}${tag}</i>${attrs.replace(/([a-zA-Z-]+)(=)(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;)/g, '<i class="np-attr">$1</i>$2<i class="np-val">$3</i>')}<i class="np-tag">${close}</i>`);
    if (lang === "css") return esc.replace(/([a-z-]+)(\s*:)/g, '<i class="np-attr">$1</i>$2').replace(/([{}])/g, '<i class="np-tag">$1</i>');
    if (lang === "javascript" || lang === "python" || lang === "php") return esc.replace(/\b(function|const|let|var|return|if|else|for|while|def|import|print|class|echo)\b/g, '<i class="np-tag">$1</i>').replace(/(&quot;.*?&quot;|&#39;.*?&#39;)/g, '<i class="np-val">$1</i>');
    return esc;
  }
  P.register("notepadpp", {
    initial: () => ({ zoom: 0 }),
    opens: ["txt", "html", "htm", "css", "js"],
    openFile(record, item) { openTab(record, item); },
    render(record, d) {
      const v = record.np || (record.np = { tabs: [{ name: "novo 1", text: "", lang: "normal", fileId: null, saved: true }], active: 0, ln: 1, col: 1 });
      const tab = v.tabs[v.active];
      const path = tab.fileId ? `C:\\Users\\${user()}\\${ROOTDIR()[FS().get(tab.fileId)?.parentId] || "Documents"}\\${tab.name}` : tab.name;
      record.title.textContent = `${tab.saved ? "" : "*"}${path} - Notepad++`;
      const menus = [
        { id: "file", label: "Arquivo", items: [{ id: "new", label: "Novo", key: "Ctrl+N" }, { id: "open", label: "Abrir...", key: "Ctrl+O" }, { sep: true }, { id: "save", label: "Salvar", key: "Ctrl+S" }, { id: "saveas", label: "Salvar como...", key: "Ctrl+Alt+S" }, { id: "saveall", label: "Salvar todos", key: "Ctrl+Shift+S" }, { sep: true }, { id: "close", label: "Fechar", key: "Ctrl+W" }, { sep: true }, { id: "print", label: "Imprimir...", key: "Ctrl+P" }, { sep: true }, { id: "exit", label: "Sair", key: "Alt+F4" }] },
        { id: "edit", label: "Editar", items: [{ id: "undo", label: "Desfazer", key: "Ctrl+Z" }, { id: "redo", label: "Refazer", key: "Ctrl+Y" }, { sep: true }, { id: "cut", label: "Recortar", key: "Ctrl+X" }, { id: "copy", label: "Copiar", key: "Ctrl+C" }, { id: "paste", label: "Colar", key: "Ctrl+V" }, { sep: true }, { id: "selall", label: "Selecionar tudo", key: "Ctrl+A" }] },
        { id: "search", label: "Localizar", items: [{ id: "find", label: "Localizar...", key: "Ctrl+F" }, { id: "replace", label: "Substituir...", key: "Ctrl+H" }, { id: "goto", label: "Ir para...", key: "Ctrl+G" }] },
        { id: "view", label: "Visualizar", items: [{ id: "wrap", label: "Quebra de linha automática" }, { id: "zoomin", label: "Ampliar (Ctrl+Roda do mouse para cima)", key: "Ctrl+Num +" }, { id: "zoomout", label: "Reduzir", key: "Ctrl+Num -" }] },
        { id: "format", label: "Formatar", items: [{ id: "x", label: "Windows (CR LF)", check: true }, { id: "x", label: "Unix (LF)" }, { sep: true }, { id: "x", label: "Codificar em UTF-8", check: true }] },
        { id: "lang", label: "Linguagem", items: [{ id: "lang-normal", label: "Nenhuma (Texto normal)", check: tab.lang === "normal" }, { sep: true }, { id: "lang-css", label: "CSS", check: tab.lang === "css" }, { id: "lang-html", label: "HTML", check: tab.lang === "html" }, { id: "lang-javascript", label: "JavaScript", check: tab.lang === "javascript" }, { id: "lang-php", label: "PHP", check: tab.lang === "php" }, { id: "lang-python", label: "Python", check: tab.lang === "python" }] },
        { id: "settings", label: "Configurações", items: [{ id: "x", label: "Preferências..." }, { id: "x", label: "Configurador de estilos..." }, { id: "x", label: "Mapeador de atalhos..." }] },
        { id: "tools", label: "Ferramentas", items: [{ id: "x", label: "MD5" }, { id: "x", label: "SHA-256" }] },
        { id: "macro", label: "Macro", items: [{ id: "x", label: "Iniciar gravação" }, { id: "x", label: "Parar gravação" }] },
        { id: "run", label: "Executar", items: [{ id: "x", label: "Executar...", key: "F5" }, { sep: true }, { id: "run-chrome", label: "Executar no Chrome", key: "Ctrl+Alt+Shift+R" }, { id: "run-edge", label: "Executar no Edge" }, { id: "run-firefox", label: "Executar no Firefox", key: "Ctrl+Alt+Shift+X" }] },
        { id: "plugins", label: "Plugins", items: [{ id: "x", label: "Administrador de Plugins..." }, { id: "x", label: "Abrir pasta de plugins..." }] },
        { id: "window", label: "Janela", items: v.tabs.map((t, i) => ({ id: `tab-${i}`, label: `${i + 1}: ${t.name}`, check: i === v.active })) },
        { id: "help", label: "?", items: [{ id: "x", label: "Página do Notepad++" }, { id: "about", label: "Sobre o Notepad++", key: "F1" }] },
      ];
      const lines = Math.max(1, tab.text.split("\n").length);
      record.content.innerHTML = `<section class="np-app">${P.menubar(record, menus, "is-classic is-npp")}<div class="np-toolbar">${NPP_ICONS.map((n) => n === "|" ? "<i></i>" : `<button type="button" data-np="${n}" title="${n}"><img src="assets/progs/npp/${n}.png" alt="" /></button>`).join("")}</div><div class="np-tabs">${v.tabs.map((t, i) => `<button type="button" class="np-tab${i === v.active ? " is-on" : ""}" data-np-tab="${i}"><span class="np-disk ${t.saved ? "" : "is-dirty"}"></span>${safe(t.name)}<b data-np-close="${i}" aria-label="Fechar">✕</b></button>`).join("")}</div><div class="np-editor" style="--npz:${13 + d.zoom}px"><div class="np-gutter" aria-hidden="true">${Array.from({ length: lines }, (_, i) => `<span class="${i + 1 === v.ln ? "is-cur" : ""}">${i + 1}</span>`).join("")}</div><div class="np-code"><pre class="np-hl" aria-hidden="true">${highlight(tab.text, tab.lang)}\n</pre><textarea class="np-text" data-np-text spellcheck="false" autocomplete="off" wrap="off" aria-label="Texto do arquivo">${safe(tab.text)}</textarea></div></div><footer class="np-status"><span>${NPP_LANG[tab.lang]}</span><span>comprimento : ${tab.text.length.toLocaleString("pt-BR")}&nbsp;&nbsp;&nbsp; linhas : ${lines}</span><span>Lin : ${v.ln}&nbsp;&nbsp;&nbsp; Col : ${v.col}&nbsp;&nbsp;&nbsp; Pos : ${tab.text.length + 1}</span><span>Windows (CR LF)</span><span>UTF-8</span><span>INS</span></footer></section>`;
      const ta = record.content.querySelector("[data-np-text]");
      if (v.caret != null) { ta.focus(); ta.setSelectionRange(v.caret, v.caret); ta.scrollTop = v.scrollTop || 0; ta.scrollLeft = v.scrollLeft || 0; }
      const sync = () => { const hl = record.content.querySelector(".np-hl"), g = record.content.querySelector(".np-gutter"); hl.style.transform = `translate(${-ta.scrollLeft}px, ${-ta.scrollTop}px)`; g.style.transform = `translateY(${-ta.scrollTop}px)`; v.scrollTop = ta.scrollTop; v.scrollLeft = ta.scrollLeft; };
      ta.addEventListener("scroll", sync, { passive: true }); sync();
      const caret = () => { const before = ta.value.slice(0, ta.selectionStart).split("\n"); v.ln = before.length; v.col = before[before.length - 1].length + 1; v.caret = ta.selectionStart; const st = record.content.querySelector(".np-status span:nth-child(3)"); if (st) st.innerHTML = `Lin : ${v.ln}&nbsp;&nbsp;&nbsp; Col : ${v.col}&nbsp;&nbsp;&nbsp; Pos : ${ta.selectionStart + 1}`; record.content.querySelectorAll(".np-gutter span").forEach((s, i) => s.classList.toggle("is-cur", i + 1 === v.ln)); };
      ta.addEventListener("keyup", caret); ta.addEventListener("click", caret);
    },
    input(record, event) {
      if (!event.target.matches("[data-np-text]")) return;
      const v = record.np, tab = v.tabs[v.active], ta = event.target;
      tab.text = ta.value; tab.saved = false; v.caret = ta.selectionStart;
      const hl = record.content.querySelector(".np-hl"); hl.innerHTML = `${highlight(tab.text, tab.lang)}\n`;
      const lines = Math.max(1, tab.text.split("\n").length), g = record.content.querySelector(".np-gutter");
      if (g.children.length !== lines) g.innerHTML = Array.from({ length: lines }, (_, i) => `<span>${i + 1}</span>`).join("");
      record.content.querySelector(".np-status span:nth-child(2)").innerHTML = `comprimento : ${tab.text.length.toLocaleString("pt-BR")}&nbsp;&nbsp;&nbsp; linhas : ${lines}`;
      const disk = record.content.querySelector(".np-tab.is-on .np-disk"); disk?.classList.add("is-dirty");
      record.title.textContent = record.title.textContent.startsWith("*") ? record.title.textContent : `*${record.title.textContent}`;
      global.clearTimeout(record.npTyped);
      record.npTyped = later(() => emit("progs:npp-typed", { length: tab.text.length, hasTag: /<h1[^>]*>[\s\S]*<\/h1>/i.test(tab.text) || /<[a-z][\s\S]*>/i.test(tab.text) }), 400);
    },
    keydown(record, event) {
      if (event.target.matches("[data-np-text]") && event.key === "Tab") { event.preventDefault(); const ta = event.target, s = ta.selectionStart; ta.setRangeText("\t", s, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input", { bubbles: true })); }
      if (event.ctrlKey && (event.key === "s" || event.key === "S")) { event.preventDefault(); save(record, false); }
    },
    click(record, event, d) {
      const m = P.menuClick(record, event);
      if (m.handled) return;
      const v = record.np;
      const close = event.target.closest("[data-np-close]")?.dataset.npClose;
      if (close != null) { v.tabs.splice(Number(close), 1); if (!v.tabs.length) v.tabs.push({ name: "novo 1", text: "", lang: "normal", fileId: null, saved: true }); v.active = Math.min(v.active, v.tabs.length - 1); v.caret = null; P.rerender(record); return; }
      const tabI = event.target.closest("[data-np-tab]")?.dataset.npTab;
      if (tabI != null) { v.active = Number(tabI); v.caret = null; P.rerender(record); return; }
      const act = m.item || event.target.closest("[data-np]")?.dataset.np;
      if (!act) return;
      const tab = v.tabs[v.active];
      if (act === "new") { let n = 1; while (v.tabs.some((t) => t.name === `novo ${n}`)) n += 1; v.tabs.push({ name: `novo ${n}`, text: "", lang: "normal", fileId: null, saved: true }); v.active = v.tabs.length - 1; v.caret = 0; }
      else if (act === "open") { P.fileDialog(record, { title: "Abrir", folder: FS().roots.documents, accept: ["txt", "html", "htm", "css", "js", "py"], types: [["Todos os tipos (*.*)", "*"]], onPick: (it) => openTab(record, it) }); return; }
      else if (act === "save") { save(record, false); return; }
      else if (act === "saveas") { save(record, true); return; }
      else if (act === "saveall") { v.tabs.forEach((t, i) => { if (t.fileId) { v.active = i; save(record, false); } }); return; }
      else if (act === "close" || act === "closeall") { if (act === "closeall") v.tabs = []; else v.tabs.splice(v.active, 1); if (!v.tabs.length) v.tabs.push({ name: "novo 1", text: "", lang: "normal", fileId: null, saved: true }); v.active = Math.max(0, Math.min(v.active, v.tabs.length - 1)); }
      else if (act.startsWith("lang-")) { tab.lang = act.slice(5); v.caret = v.caret ?? tab.text.length; emit("progs:npp-lang", { lang: tab.lang }); }
      else if (act.startsWith("tab-")) { v.active = Number(act.slice(4)); }
      else if (act.startsWith("run-")) { run(record, act.slice(4)); return; }
      else if (act === "zoomIn" || act === "zoomin") { d.zoom = Math.min(10, d.zoom + 1); P.save(); }
      else if (act === "zoomOut" || act === "zoomout") { d.zoom = Math.max(-4, d.zoom - 1); P.save(); }
      else if (act === "exit") { O.shell.closeApp("notepadpp"); return; }
      else if (act === "about") { O.ui.notify("Notepad++ v8.9.8.1 (64-bit)", "Editor de código livre (GPL). Criado por Don Ho em 2003.", "info", 5200); return; }
      else if (["cut", "copy", "paste", "undo", "redo", "selall"].includes(act)) { const ta = record.content.querySelector("[data-np-text]"); ta?.focus(); if (act === "selall") ta?.select(); else O.ui.notify("Notepad++", `Use o teclado: ${({ cut: "Ctrl+X", copy: "Ctrl+C", paste: "Ctrl+V", undo: "Ctrl+Z", redo: "Ctrl+Y" })[act]}.`, "info"); return; }
      else { O.ui.notify("Notepad++", "Recurso do Notepad++. Nesta trilha: escrever, escolher a Linguagem, salvar e Executar no Chrome.", "info"); return; }
      P.rerender(record);
    },
  });
  function openTab(record, item) {
    const v = record.np || (record.np = { tabs: [], active: 0, ln: 1, col: 1 });
    const i = v.tabs.findIndex((t) => t.fileId === item.id);
    if (i >= 0) v.active = i;
    else { if (v.tabs.length === 1 && !v.tabs[0].fileId && !v.tabs[0].text) v.tabs = []; v.tabs.push({ name: item.name, text: item.content || "", lang: langFromName(item.name), fileId: item.id, saved: true }); v.active = v.tabs.length - 1; }
    v.caret = null;
    P.rerender(record);
  }
  function save(record, asNew) {
    const v = record.np, tab = v.tabs[v.active];
    const write = (folderId, name) => {
      // salvar por cima: o arquivo antigo dá lugar ao novo conteúdo (o sistema de arquivos grava na hora)
      const old = FS().find(folderId, name, "file");
      if (old) FS().permanentlyDelete(old.id);
      const file = FS().create({ parentId: folderId, kind: "file", name, content: tab.text, sizeBytes: Math.max(1, tab.text.length), mime: /\.html?$/i.test(name) ? "text/html" : "text/plain" });
      try { O.shell?.refreshDesktop?.(); } catch (_) { /* área de trabalho */ }
      tab.fileId = file.id; tab.name = file.name; tab.saved = true;
      if (tab.lang === "normal") tab.lang = langFromName(file.name);
      emit("progs:npp-saved", { name: file.name, folder: folderId, content: tab.text, lang: tab.lang });
      P.rerender(record);
    };
    if (tab.fileId && !asNew && FS().get(tab.fileId)) { const f = FS().get(tab.fileId); write(f.parentId, f.name); return; }
    P.fileDialog(record, { title: "Salvar como", mode: "save", folder: FS().roots.documents, name: tab.fileId ? tab.name : "", types: [["Normal text file (*.txt)", "txt"], ["Hyper Text Markup Language file (*.html;*.htm;*.shtml;*.xhtml)", "html"], ["Cascading Style Sheets File (*.css)", "css"], ["JavaScript file (*.js)", "js"]], okLabel: "Salvar", onPick: ({ folderId, name }) => write(folderId, name) });
  }
  function run(record, browser) {
    const tab = record.np.tabs[record.np.active];
    const file = tab.fileId && FS().get(tab.fileId);
    if (!file || !tab.saved) { O.ui.notify("Notepad++", "Salve o arquivo antes (Arquivo › Salvar como) para abrir no navegador.", "warning", 5200); return; }
    const appId = browser === "chrome" ? "google" : browser === "edge" ? "edge" : "firefox";
    const rec = O.shell.openApp(appId);
    const where = ROOTDIR()[file.parentId] || "Documents";
    if (rec) O.browserApp.navigate(rec, `file:///C:/Users/${user()}/${where}/${encodeURIComponent(file.name)}`);
    emit("progs:npp-run", { name: file.name, browser });
  }

  // =====================================================================================
  // CPU-Z 3.01
  // =====================================================================================
  const CZ_TABS = [["cpu", "CPU"], ["caches", "Caches"], ["mainboard", "Mainboard"], ["memory", "Memory"], ["spd", "SPD"], ["graphics", "Graphics"], ["bench", "Bench"], ["about", "About"]];
  const f = (label, value, cls = "") => `<label class="cz-f ${cls}"><span>${label}</span><output>${safe(value)}</output></label>`;
  const box = (title, html, cls = "") => `<fieldset class="cz-box ${cls}"><legend>${title}</legend>${html}</fieldset>`;
  P.register("cpuz", {
    initial: () => ({ validated: false }),
    render(record, d) {
      const v = record.cz || (record.cz = { tab: "cpu", mhz: 2394.6, bench: null });
      record.title.textContent = "CPU-Z";
      let body = "";
      if (v.tab === "cpu") body = `${box("Processor", `<div class="cz-proc"><div>${f("Name", "Intel Core i5 1135G7", "is-wide")}${f("Code Name", "Tiger Lake")}${f("Max TDP", "28.0 W", "is-short")}${f("Package", "Socket 1449 FCBGA", "is-wide")}${f("Technology", "10 nm")}${f("Core VID", "0.768 V", "is-short")}</div><div class="cz-logo"><span>intel</span><b>CORE i5</b><small>11th Gen</small></div></div>${f("Specification", "11th Gen Intel(R) Core(TM) i5-1135G7 @ 2.40GHz", "is-full")}<div class="cz-row6">${f("Family", "6")}${f("Model", "C")}${f("Stepping", "1")}${f("Ext. Family", "6")}${f("Ext. Model", "8C")}${f("Revision", "B1")}</div>${f("Instructions", "MMX, SSE, SSE2, SSE3, SSSE3, SSE4.1, SSE4.2, EM64T, VT-x, AES, AVX, AVX2, AVX512F, FMA3, SHA", "is-full is-tall")}`)}<div class="cz-two">${box("Clocks (Core #0)", `${f("Core Speed", `${v.mhz.toFixed(2)} MHz`)}${f("Multiplier", `x ${(v.mhz / 99.78).toFixed(1)} (4.0 - 42.0)`)}${f("Bus Speed", "99.78 MHz")}${f("Rated FSB", "")}`)}${box("Cache", `${f("L1 Data", "4 x 48 KBytes", "is-2")}<i>12-way</i>${f("L1 Inst.", "4 x 32 KBytes", "is-2")}<i>8-way</i>${f("Level 2", "4 x 1.25 MBytes", "is-2")}<i>20-way</i>${f("Level 3", "8 MBytes", "is-2")}<i>8-way</i>`, "is-cache")}</div><div class="cz-sel"><span>Selection</span><select><option>Socket #1</option></select><span>Cores</span><output>4</output><span>Threads</span><output>8</output></div>`;
      if (v.tab === "caches") body = ["L1 D-Cache|48 KBytes|x 4|12-way set associative, 64-byte line size", "L1 I-Cache|32 KBytes|x 4|8-way set associative, 64-byte line size", "L2 Cache|1.25 MBytes|x 4|20-way set associative, 64-byte line size", "L3 Cache|8 MBytes|x 1|8-way set associative, 64-byte line size"].map((r) => { const [t, s, n, desc] = r.split("|"); return box(t, `<div class="cz-cache">${f("Size", s)}<output class="cz-x">${n}</output></div>${f("Descriptor", desc, "is-full")}`); }).join("");
      if (v.tab === "mainboard") body = `${box("Motherboard", `${f("Manufacturer", "Vertex", "is-full")}<div class="cz-pair">${f("Model", "VN14-2026")}${f("", "Rev 1.0", "is-short")}</div>${f("Bus Specs.", "PCI-Express 4.0 (16.0 GT/s)", "is-full")}<div class="cz-pair">${f("Chipset", "Intel")}${f("", "Tiger Lake-LP")}${f("Rev.", "01", "is-short")}</div><div class="cz-pair">${f("Southbridge", "Intel")}${f("", "Tiger Lake-LP PCH")}${f("Rev.", "20", "is-short")}</div><div class="cz-pair">${f("LPCIO", "ITE")}${f("", "IT8227E")}</div>`)}${box("BIOS", `${f("Brand", "American Megatrends International, LLC.", "is-full")}${f("Version", "VN14.112", "is-full")}${f("Date", "03/14/2026", "is-full")}`)}${box("Graphic Interface", `<div class="cz-pair">${f("Bus", "PCI-Express 4.0")}</div><div class="cz-pair">${f("Current Link Width", "x4")}${f("Max. Supported", "x4")}</div><div class="cz-pair">${f("Current Link Speed", "16.0 GT/s")}${f("Max. Supported", "16.0 GT/s")}</div>`)}`;
      if (v.tab === "memory") body = `${box("General", `<div class="cz-pair">${f("Type", "DDR4")}${f("Channel #", "2 x 64-bit")}</div><div class="cz-pair">${f("Size", "8 GBytes")}${f("DC Mode", "")}</div><div class="cz-pair">${f("", "")}${f("Uncore Frequency", "3591.0 MHz")}</div>`)}${box("Timings", `${f("DRAM Frequency", "1596.0 MHz")}${f("FSB:DRAM", "1:16")}${f("CAS# Latency (CL)", "22.0 clocks")}${f("RAS# to CAS# Delay (tRCD)", "22 clocks")}${f("RAS# Precharge (tRP)", "22 clocks")}${f("Cycle Time (tRAS)", "52 clocks")}${f("Row Refresh Cycle Time (tRFC)", "560 clocks")}${f("Command Rate (CR)", "2T")}`, "is-timings")}`;
      if (v.tab === "spd") body = `${box("Memory Slot Selection", `<div class="cz-pair"><select data-cz-slot><option>Slot #1</option><option>Slot #2</option></select><output>DDR4</output></div>${f("Module Size", "4 GBytes")}${f("Max Bandwidth", "DDR4-3200 (1600 MHz)")}${f("Module Manuf.", "SK Hynix")}${f("DRAM Manuf.", "SK Hynix")}${f("Part Number", "HMA851S6DJR6N-XN")}${f("Serial Number", "2A6C1F04")}${f("Week/Year", "12 / 25")}`)}${box("Timings Table", `<table class="cz-table"><tr><th></th><th>JEDEC #8</th><th>JEDEC #9</th><th>JEDEC #10</th></tr><tr><td>Frequency</td><td>1466 MHz</td><td>1533 MHz</td><td>1600 MHz</td></tr><tr><td>CAS# Latency</td><td>21.0</td><td>22.0</td><td>22.0</td></tr><tr><td>RAS# to CAS#</td><td>21</td><td>22</td><td>22</td></tr><tr><td>Voltage</td><td>1.20 V</td><td>1.20 V</td><td>1.20 V</td></tr></table>`)}`;
      if (v.tab === "graphics") body = `${box("Display Device Selection", `<select><option>Intel(R) UHD Graphics</option></select>`)}${box("GPU", `${f("Name", "Intel UHD Graphics", "is-full")}${f("Board Manuf.", "Vertex", "is-full")}<div class="cz-pair">${f("Code Name", "Tiger Lake GT1")}${f("Revision", "1")}</div><div class="cz-pair">${f("Technology", "10 nm")}${f("TDP", "")}</div>`)}${box("Clocks", `${f("Core", "1300 MHz")}`)}${box("Memory", `${f("Size", "4096 MBytes")}${f("Type", "DDR4")}`)}`;
      if (v.tab === "bench") {
        const b = v.bench || { st: 0, mt: 0 };
        const bar = (val, ref, label) => `<div class="cz-bench-row"><span>${label}</span><div class="cz-bbar"><i style="width:${Math.min(100, val / 30)}%"></i></div><output>${val ? val.toFixed(1) : ""}</output></div><div class="cz-bench-row is-ref"><span>Reference</span><div class="cz-bbar is-ref"><i style="width:${ref / 30}%"></i></div><output>${ref}</output></div>`;
        body = `${box("CPU Single Thread", bar(b.st, 465, "This Processor"))}${box("CPU Multi Thread", `${bar(b.mt, 2994, "This Processor")}<div class="cz-pair">${f("Threads", "8")}${f("Multi Thread Ratio", b.mt ? (b.mt / b.st).toFixed(2) : "")}</div>`)}<div class="cz-bench-sel"><span>Benchmark</span><select><option>Version 17.01.64</option></select><span>Reference</span><select><option>Intel(R) Core(TM) i5-10400 CPU @ 2.90GHz (6C/12T)</option></select></div><div class="cz-bench-btns"><button type="button" data-cz="bench" ${v.benchRunning ? "disabled" : ""}>Bench CPU</button><button type="button" data-cz="stress">Stress CPU</button><button type="button" data-cz="submit">Submit and Compare</button></div>`;
      }
      if (v.tab === "about") body = `<div class="cz-about"><img src="assets/progs/icons/cpuz.png" alt="" /><div><strong>CPU-Z</strong><p>Version 3.01.0.x64</p><p>© 2001-2026 CPUID</p></div></div>${box("Windows Version", `<output class="cz-out">Microsoft Windows 11 Professional (10.0) 64-bit (Build 26100.6584)</output>`)}${box("DirectX Version", `<output class="cz-out">12.0</output>`)}${box("Tools", `<div class="cz-tools"><button type="button" data-cz="report">Save Report (.TXT)</button><button type="button" data-cz="report">Save Report (.HTML)</button><button type="button" data-cz="validate">Validate</button></div>`)}`;
      record.content.innerHTML = `<section class="cz-app"><nav class="cz-tabs">${CZ_TABS.map(([id, label]) => `<button type="button" data-cz-tab="${id}" class="${v.tab === id ? "is-on" : ""}">${label}</button>`).join("")}</nav><div class="cz-page">${body}</div><footer class="cz-foot"><span class="cz-brand">CPU-Z</span><span>Ver. 3.01.0.x64</span><div class="cz-tools-btn"><button type="button" data-cz="tools">Tools</button><button type="button" data-cz="tools" aria-label="Mais ferramentas">▾</button></div><button type="button" data-cz="validate">Validate</button><button type="button" data-cz="close">Close</button></footer></section>`;
      if (!record.czTimer) record.czTimer = global.setInterval(() => {
        if (!record.element?.isConnected) { global.clearInterval(record.czTimer); return; }
        if (record.cz.tab !== "cpu" || record.content.querySelector(".pg-modal")) return;
        record.cz.mhz = [1197.0, 2394.6, 3891.2, 4189.7, 2793.9, 1596.4][Math.floor(Math.random() * 6)] + Math.random();
        const out = record.content.querySelectorAll(".cz-box output");
        out.forEach((o) => { if (o.previousElementSibling?.textContent === "Core Speed") o.textContent = `${record.cz.mhz.toFixed(2)} MHz`; if (o.previousElementSibling?.textContent === "Multiplier") o.textContent = `x ${(record.cz.mhz / 99.78).toFixed(1)} (4.0 - 42.0)`; });
      }, 1100);
    },
    click(record, event, d) {
      const v = record.cz, tab = event.target.closest("[data-cz-tab]")?.dataset.czTab;
      if (tab) { v.tab = tab; emit("progs:cpuz-tab", { tab }); P.rerender(record); return; }
      const act = event.target.closest("[data-cz]")?.dataset.cz;
      if (!act) return;
      if (act === "close") { O.shell.closeApp("cpuz"); return; }
      if (act === "bench") {
        v.benchRunning = true; v.bench = { st: 0, mt: 0 }; let k = 0;
        const t = global.setInterval(() => { k += 1; v.bench.st = Math.min(543.1, k * 38); v.bench.mt = Math.min(2361.4, k * 165); if (k >= 15) { global.clearInterval(t); v.bench = { st: 543.1, mt: 2361.4 }; v.benchRunning = false; emit("progs:cpuz-bench", v.bench); } if (record.element?.isConnected) P.rerender(record); }, 160);
        P.rerender(record); return;
      }
      if (act === "validate") {
        const layer = P.modal(record, `<section class="cz-dlg"><header>CPU-Z Validator</header><div><p>A Validação V3 faz mais de 100 verificações de saúde do PC em menos de 10 segundos.</p><label>Name (optional)<input value="${safe(user())}" /></label><label>E-mail (optional)<input /></label><fieldset><legend>Validation mode</legend><label><input type="radio" name="vm" checked />Standard</label><label><input type="radio" name="vm" disabled />Advanced (coming soon)</label></fieldset></div><footer><button type="button" data-cz-v="ok">Submit</button><button type="button" data-cz-v="cancel">Cancel</button></footer></section>`);
        layer.addEventListener("click", (e) => {
          const a = e.target.closest("[data-cz-v]")?.dataset.czV;
          if (!a) return;
          if (a === "cancel") { P.closeModal(record); return; }
          layer.innerHTML = `<section class="cz-dlg"><header>CPU-Z Validator V3</header><div class="cz-valid"><strong>Validação concluída</strong><ul><li class="is-ok">Temperatura da CPU: 52 °C (normal)</li><li class="is-ok">Memória: 8 GB DDR4 em dual channel</li><li class="is-warn">Aviso: 8 drivers desatualizados (use o Driver Booster)</li><li class="is-ok">Armazenamento: SSD NVMe saudável</li><li class="is-info">Informação: 2 programas pré-instalados do fabricante</li></ul></div><footer><button type="button" data-cz-v="cancel">OK</button></footer></section>`;
          d.validated = true; P.save(); emit("progs:cpuz-validate", {});
        });
        return;
      }
      const tip = { tools: "Tools: salvar relatório, ver os clocks de cada núcleo e os tempos da memória.", stress: "O Stress CPU coloca o processador em 100% para testar a temperatura. Use com cuidado.", submit: "Envia o resultado para comparar com outros processadores.", report: "Relatório salvo em Documentos (simulação)." }[act];
      if (tip) O.ui.notify("CPU-Z", tip, "info", 4800);
    },
  });

  // =====================================================================================
  // CrystalDiskInfo 9.9.2
  // =====================================================================================
  const DISKS = [
    { model: "Vertex NV256 NVMe SSD 256,0 GB", health: "Bom", pct: "98 %", temp: 35, letter: "C:", fw: "VN1.4.03", serial: "VTX24N2560001234", iface: "NVM Express", mode: "PCIe 3.0 x4 | PCIe 3.0 x4", std: "NVM Express 1.4", feat: "S.M.A.R.T., TRIM, VolatileWriteCache", reads: "2.145 GB", writes: "1.982 GB", rpm: "---- (SSD)", count: "1.024 vezes", hours: "1.846 horas", nvme: true,
      smart: [["01", "Aviso crítico", "000000000000"], ["02", "Temperatura composta", "000000000134"], ["03", "Reserva disponível", "000000000064"], ["04", "Limite da reserva disponível", "00000000000A"], ["05", "Porcentagem usada", "000000000002"], ["06", "Unidades de dados lidas", "0000004490C6"], ["07", "Unidades de dados escritas", "0000003F7B12"], ["08", "Comandos de leitura do host", "00000A1C2B39"], ["09", "Comandos de escrita do host", "000007D4E1A0"], ["0A", "Tempo ocupado do controlador", "0000000003F8"], ["0B", "Ciclos de energia", "000000000400"], ["0C", "Horas ligado", "000000000736"], ["0D", "Desligamentos inseguros", "000000000017"], ["0E", "Erros de integridade de mídia e dados", "000000000000"], ["0F", "Entradas de log de informações de erro", "000000000000"]] },
    { model: "VTX-HD1000S 1000,2 GB", health: "Cuidado", pct: "", temp: 41, letter: "D:", fw: "VH12", serial: "VHD7729153", iface: "Serial ATA", mode: "SATA/600 | SATA/600", std: "ACS-3 | ACS-3 Revisão 5", feat: "S.M.A.R.T., APM, NCQ", reads: "----", writes: "----", rpm: "5400 RPM", count: "3.512 vezes", hours: "12.846 horas", nvme: false,
      smart: [["01", "Taxa de erros de leitura", 100, 99, 6, "000000000000"], ["03", "Tempo de rotação inicial", 98, 97, 0, "000000000000"], ["04", "Contagem de inicialização/parada", 96, 96, 20, "000000000DB8"], ["05", "Contagem de setores realocados", 87, 87, 36, "0000000000C8", "warn"], ["07", "Taxa de erros de busca", 80, 60, 30, "0000027A51B3"], ["09", "Horas ligado", 86, 86, 0, "00000000322E"], ["0A", "Contagem de tentativas de rotação", 100, 100, 97, "000000000000"], ["0C", "Contagem de ciclos de energia", 97, 97, 20, "000000000DB8"], ["B8", "Erro de ponta a ponta", 100, 100, 99, "000000000000"], ["BB", "Erros incorrigíveis reportados", 100, 100, 0, "000000000000"], ["C2", "Temperatura", 41, 52, 0, "000000000029"], ["C5", "Contagem de setores pendentes", 100, 100, 0, "000000000010", "warn"], ["C6", "Contagem de setores incorrigíveis", 100, 100, 0, "000000000004", "warn"], ["C7", "Contagem de erros CRC Ultra DMA", 200, 200, 0, "000000000000"]] },
  ];
  const tempCls = (t) => t >= 50 ? "is-hot" : t >= 40 ? "is-warm" : "is-cool";
  P.register("crystaldiskinfo", {
    initial: () => ({ theme: "default" }),
    render(record, d) {
      const v = record.cd || (record.cd = { disk: 0 });
      const k = DISKS[v.disk];
      record.title.textContent = "CrystalDiskInfo 9.9.2 x64";
      const menus = [{ id: "file", label: "Arquivo(F)", items: [{ id: "x", label: "Salvar (texto)", key: "Ctrl+T" }, { id: "x", label: "Salvar (imagem)", key: "Ctrl+S" }, { sep: true }, { id: "exit", label: "Sair", key: "Alt+F4" }] }, { id: "edit", label: "Editar(E)", items: [{ id: "x", label: "Copiar", key: "Ctrl+C" }] }, { id: "fn", label: "Função(u)", items: [{ id: "refresh", label: "Atualizar", key: "F5" }, { id: "x", label: "Atualização automática" }, { sep: true }, { id: "x", label: "Configurações de alerta" }, { id: "x", label: "Opções avançadas" }] }, { id: "theme", label: "Tema(T)", items: [{ id: "theme-default", label: "Default", check: d.theme === "default" }, { id: "theme-dark", label: "Dark", check: d.theme === "dark" }] }, { id: "disk", label: "Disco(D)", items: DISKS.map((x, i) => ({ id: `disk-${i}`, label: `(${i + 1}) ${x.model}`, check: v.disk === i })) }, { id: "help", label: "Ajuda(H)", items: [{ id: "about", label: "Sobre o CrystalDiskInfo" }] }, { id: "lang", label: "Idioma(Lang)", items: [{ id: "x", label: "Português (Brasil)", check: true }, { id: "x", label: "English" }, { id: "x", label: "日本語" }] }];
      const fld = (l, val) => `<div class="cd-f"><span>${l}</span><output>${safe(val)}</output></div>`;
      record.content.innerHTML = `<section class="cd-app ${d.theme === "dark" ? "is-dark" : ""}">${P.menubar(record, menus, "is-classic")}<div class="cd-disks">${DISKS.map((x, i) => `<button type="button" data-cd-disk="${i}" class="${v.disk === i ? "is-on" : ""}"><i class="cd-dot is-${x.health === "Bom" ? "good" : "caution"}"></i><span><b>${x.health}</b><small>${x.temp} °C</small><small>${x.letter}</small></span></button>`).join("")}</div><div class="cd-title"><button type="button" data-cd="prev" aria-label="Disco anterior">◀</button><strong>${safe(k.model)}</strong><button type="button" data-cd="next" aria-label="Próximo disco">▶</button></div><div class="cd-grid"><div class="cd-left"><span class="cd-lab">Estado de saúde</span><div class="cd-health is-${k.health === "Bom" ? "good" : "caution"}"><b>${k.health}</b>${k.pct ? `<small>${k.pct}</small>` : ""}</div><span class="cd-lab">Temperatura</span><div class="cd-temp ${tempCls(k.temp)}"><b>${k.temp} °C</b></div></div><div class="cd-fields">${fld("Firmware", k.fw)}${fld("Número de série", "*".repeat(k.serial.length))}${fld("Interface", k.iface)}${fld("Modo de transferência", k.mode)}${fld("Letra da unidade", k.letter)}${fld("Padrão", k.std)}${fld("Recursos", k.feat)}</div><div class="cd-fields is-right">${fld("Total de leitura do host", k.reads)}${fld("Total de escrita do host", k.writes)}${fld("Velocidade de rotação", k.rpm)}${fld("Contagem de ligações", k.count)}${fld("Horas ligado", k.hours)}</div></div><div class="cd-smart"><table><thead><tr><th></th><th>ID</th><th>Nome do atributo</th>${k.nvme ? "" : "<th>Atual</th><th>Pior</th><th>Limite</th>"}<th>Valores brutos</th></tr></thead><tbody>${k.smart.map((r) => k.nvme ? `<tr><td><i class="cd-dot is-good"></i></td><td>${r[0]}</td><td>${safe(r[1])}</td><td>${r[2]}</td></tr>` : `<tr class="${r[6] === "warn" ? "is-warn" : ""}"><td><i class="cd-dot is-${r[6] === "warn" ? "caution" : "good"}"></i></td><td>${r[0]}</td><td>${safe(r[1])}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${r[5]}</td></tr>`).join("")}</tbody></table></div></section>`;
    },
    click(record, event, d) {
      const m = P.menuClick(record, event);
      if (m.handled) return;
      const v = record.cd, disk = event.target.closest("[data-cd-disk]")?.dataset.cdDisk, act = m.item || event.target.closest("[data-cd]")?.dataset.cd;
      const pick = (i) => { v.disk = (i + DISKS.length) % DISKS.length; emit("progs:cdi-disk", { disk: v.disk, letter: DISKS[v.disk].letter, health: DISKS[v.disk].health }); P.rerender(record); };
      if (disk != null) return pick(Number(disk));
      if (!act) return;
      if (act === "prev" || act === "next") return pick(v.disk + (act === "next" ? 1 : -1));
      if (act.startsWith("disk-")) return pick(Number(act.slice(5)));
      if (act.startsWith("theme-")) { d.theme = act.slice(6); P.save(); P.rerender(record); return; }
      if (act === "refresh") { emit("progs:cdi-refresh", {}); O.ui.notify("CrystalDiskInfo", "Informações do S.M.A.R.T. atualizadas.", "info"); return; }
      if (act === "exit") { O.shell.closeApp("crystaldiskinfo"); return; }
      if (act === "about") { O.ui.notify("CrystalDiskInfo 9.9.2", "© 2008-2026 hiyohiyo · Crystal Dew World · Licença MIT", "info", 5200); return; }
      if (act === "x") O.ui.notify("CrystalDiskInfo", "Opção do CrystalDiskInfo. Nesta trilha, leia o Estado de saúde e a tabela S.M.A.R.T.", "info");
    },
    keydown(record, event) { if (event.key === "F5") { event.preventDefault(); emit("progs:cdi-refresh", {}); } },
  });

  // =====================================================================================
  // CCleaner 7
  // =====================================================================================
  const binBytes = () => FS().recycleItems().reduce((s, it) => s + FS().bytesForItem(it.id), 0);
  const mb = (n) => n >= 1024 ? `${(n / 1024).toFixed(1).replace(".", ",")} GB` : `${Math.round(n)} MB`;
  const CC_NAV = [["health", "Verificação de Saúde", "heart_pulse"], ["custom", "Limpeza Personalizada", "broom"], ["drivers", "Atualizador de Drivers", "arrow_sync_circle", true], ["software", "Atualizador de Software", "arrow_download", true], ["perf", "Otimizador de Desempenho", "top_speed", true], ["uninstall", "Desinstalador", "apps_list_detail"], ["dup", "Localizador de Duplicatas", "copy"], ["tools", "Ferramentas", "toolbox"], ["options", "Opções", "settings"]];
  const CUSTOM_ITEMS = [["Microsoft Edge", ["Cache da Internet", "Histórico", "Cookies", "Senhas salvas"]], ["Google Chrome", ["Cache da Internet", "Histórico de downloads", "Cookies", "Sessão"]], ["Explorador de Arquivos", ["Documentos recentes", "Executar (no Menu Iniciar)", "Miniaturas em cache"]], ["Sistema", ["Esvaziar Lixeira", "Arquivos temporários", "Área de transferência", "Despejos de memória", "Arquivos de log do Windows"]]];
  P.register("ccleaner", {
    initial: () => ({ freedMb: 0, runs: 0 }),
    render(record, d) {
      const v = record.cc || (record.cc = { nav: "health", stage: "intro", progress: 0, custom: { analyzed: false, cleaned: false }, unchecked: { "Senhas salvas": true, "Cookies": true } });
      record.title.textContent = "CCleaner";
      const binMb = binBytes() / 1048576;
      const junk = 1388 + binMb;
      let main = "";
      if (v.nav === "health") {
        if (v.stage === "intro") main = `<div class="cc-intro"><div class="cc-art"><span>${ic("desktop")}</span><i></i><i></i><i></i></div><h1>Verificação de Saúde</h1><p>Uma verificação rápida e completa para limpar, acelerar e proteger o seu PC.</p><button type="button" class="cc-primary" data-cc="start">Iniciar</button></div>`;
        if (v.stage === "scanning" || v.stage === "results" || v.stage === "cleaning") {
          const cards = [["Privacidade", "shield_lock", "Remover 312 rastreadores e cookies"], ["Espaço", "hard_drive", `Liberar ${mb(junk)} de arquivos inúteis${binMb > 1 ? " (inclui a Lixeira)" : ""}`], ["Velocidade", "top_speed", "Colocar 3 aplicativos em segundo plano para dormir"], ["Segurança", "shield", "2 aplicativos desatualizados (Pro)"]];
          main = `<div class="cc-health"><h1>${v.stage === "scanning" ? "Analisando o seu PC..." : v.stage === "cleaning" ? "Melhorando o seu PC..." : "Encontramos o que melhorar"}</h1><p>${v.stage === "results" ? "Revise os itens e clique em Corrigir tudo." : "Isso leva só alguns segundos."}</p><div class="cc-cards">${cards.map(([t, i, s], n) => { const done = v.stage === "results" || (v.stage === "scanning" && v.progress > (n + 1) * 25) || (v.stage === "cleaning" && v.progress > (n + 1) * 25); return `<article class="${done ? "is-done" : ""} ${n === 3 ? "is-pro" : ""}"><span class="cc-card-ic">${ic(i)}</span><strong>${t}</strong><small>${v.stage === "scanning" && !done ? "Analisando..." : v.stage === "cleaning" ? (done ? "Pronto" : "Corrigindo...") : s}</small>${n === 3 && v.stage === "results" ? "<em>Pro</em>" : ""}${!done ? '<i class="cc-spin"></i>' : ic(v.stage === "cleaning" ? "checkmark_circle" : n === 3 ? "lock_closed" : "warning", "cc-state")}</article>`; }).join("")}</div>${v.stage === "results" ? `<div class="cc-actions"><button type="button" class="cc-primary" data-cc="fix">Corrigir tudo</button><button type="button" class="cc-ghost" data-cc="review">Revisar itens</button></div>` : `<div class="cc-bar"><i style="width:${v.progress}%"></i></div>`}</div>`;
        }
        if (v.stage === "done") main = `<div class="cc-intro is-done"><div class="cc-art is-ok"><span>${ic("checkmark")}</span></div><h1>Seu PC está mais saudável!</h1><p>Liberamos <b>${mb(v.lastFreed || 0)}</b>, removemos 312 rastreadores e colocamos 3 aplicativos para dormir.</p><button type="button" class="cc-ghost" data-cc="again">Verificar de novo</button></div>`;
      }
      if (v.nav === "custom") {
        const rows = v.custom.analyzed ? [["Microsoft Edge - Cache da Internet", 214, 1204], ["Google Chrome - Cache da Internet", 356, 2187], ["Sistema - Arquivos temporários", 618, 2340], ["Sistema - Lixeira", Math.round(binMb), FS().recycleItems().length], ["Sistema - Arquivos de log do Windows", 92, 311], ["Explorador de Arquivos - Miniaturas em cache", 108, 1]].filter((r) => !v.unchecked[r[0].split(" - ")[1]] && !(r[0].includes("Lixeira") && v.unchecked["Esvaziar Lixeira"])) : [];
        const total = rows.reduce((s, r) => s + r[1], 0);
        main = `<div class="cc-custom"><div class="cc-tree"><nav><button type="button" class="is-on">Windows</button><button type="button">Aplicativos</button></nav>${CUSTOM_ITEMS.map(([g, items]) => `<div class="cc-group"><strong>${ic("chevron_down")}${g}</strong>${items.map((it) => `<label><input type="checkbox" data-cc-item="${safe(it)}" ${v.unchecked[it] ? "" : "checked"} />${safe(it)}</label>`).join("")}</div>`).join("")}</div><div class="cc-results"><h2>Limpeza Personalizada</h2>${v.custom.cleaned ? `<div class="cc-msg is-ok">${ic("checkmark_circle")}<span><strong>Limpeza concluída</strong><small>${mb(v.custom.freed)} removidos.</small></span></div>` : v.custom.analyzed ? `<div class="cc-msg">${ic("info")}<span><strong>Análise concluída</strong><small>${mb(total)} serão removidos (valores aproximados).</small></span></div><table><thead><tr><th>Item</th><th>Tamanho</th><th>Arquivos</th></tr></thead><tbody>${rows.map(([n, s, c]) => `<tr><td>${safe(n)}</td><td>${s.toLocaleString("pt-BR")} MB</td><td>${c.toLocaleString("pt-BR")} arquivos</td></tr>`).join("")}</tbody></table>` : `<p class="cc-muted">Escolha à esquerda o que limpar e clique em Analisar. Os itens marcados serão apagados quando você clicar em Executar limpeza.</p>`}<div class="cc-actions is-bottom"><button type="button" class="cc-ghost" data-cc="analyze">Analisar</button><button type="button" class="cc-primary" data-cc="clean">Executar limpeza</button></div></div></div>`;
      }
      if (["drivers", "software", "perf"].includes(v.nav)) main = `<div class="cc-intro"><div class="cc-art"><span>${ic(CC_NAV.find((x) => x[0] === v.nav)[2])}</span></div><h1>${CC_NAV.find((x) => x[0] === v.nav)[1]}</h1><p>Este recurso faz parte do CCleaner Professional (pago). A versão grátis tem a Verificação de Saúde e a Limpeza Personalizada.</p><button type="button" class="cc-ghost" data-cc="pro">Conhecer o Professional</button></div>`;
      if (v.nav === "uninstall") main = `<div class="cc-uninst"><h2>Desinstalador</h2><table><thead><tr><th>Programa</th><th>Editor</th><th>Tamanho</th></tr></thead><tbody>${O.software.getInstalledPrograms().map((p) => `<tr><td>${safe(p.name)}</td><td>${safe(p.publisher)}</td><td>${safe(p.size)}</td></tr>`).join("")}</tbody></table><p class="cc-muted">Para remover programas e as sobras, a trilha usa o Revo Uninstaller.</p></div>`;
      if (["dup", "tools", "options"].includes(v.nav)) main = `<div class="cc-intro"><h1>${CC_NAV.find((x) => x[0] === v.nav)[1]}</h1><p class="cc-muted">Opções do CCleaner. Nesta trilha, use a Verificação de Saúde.</p></div>`;
      record.content.innerHTML = `<section class="cc-app"><aside class="cc-side"><div class="cc-logo"><img src="assets/progs/icons/ccleaner.png" alt="" /><b>CCleaner</b><small>Free</small></div><nav>${CC_NAV.map(([id, label, icon, pro]) => `<button type="button" data-cc-nav="${id}" class="${v.nav === id ? "is-on" : ""}">${ic(icon)}<span>${label}</span>${pro ? "<em>Pro</em>" : ""}</button>`).join("")}</nav><button type="button" class="cc-upgrade" data-cc="pro">${ic("diamond")}Atualizar para Pro</button></aside><main class="cc-main"><header class="cc-head"><span>Windows 11 Pro 64 bits · Intel Core i5-1135G7 · 8,0 GB RAM</span></header>${main}</main></section>`;
    },
    click(record, event, d) {
      const v = record.cc, nav = event.target.closest("[data-cc-nav]")?.dataset.ccNav, act = event.target.closest("[data-cc]")?.dataset.cc;
      if (nav) { v.nav = nav; P.rerender(record); return; }
      if (!act) return;
      const animate = (stage, after) => { v.stage = stage; v.progress = 0; global.clearInterval(record.ccTimer); record.ccTimer = global.setInterval(() => { if (!record.element?.isConnected) return global.clearInterval(record.ccTimer); v.progress = Math.min(100, v.progress + 3); if (v.progress >= 100) { global.clearInterval(record.ccTimer); after(); } P.rerender(record); }, 90); P.rerender(record); };
      if (act === "start" || act === "again") { emit("progs:cc-health-start", {}); animate("scanning", () => { v.stage = "results"; emit("progs:cc-health-scanned", {}); }); return; }
      if (act === "fix") {
        const freed = 1388 + binBytes() / 1048576;
        animate("cleaning", () => { FS().emptyRecycleBin(); O.shell?.refreshDesktop?.(); v.stage = "done"; v.lastFreed = freed; d.freedMb += freed; d.runs += 1; P.save(); emit("progs:cc-health-done", { freedMb: Math.round(freed) }); });
        return;
      }
      if (act === "review") { v.nav = "custom"; P.rerender(record); return; }
      if (act === "analyze") { v.custom = { analyzed: true, cleaned: false }; emit("progs:cc-analyze", {}); P.rerender(record); return; }
      if (act === "clean") {
        if (!v.custom.analyzed) { O.ui.notify("CCleaner", "Clique em Analisar primeiro para ver o que será apagado.", "info"); return; }
        O.ui.confirm({ title: "CCleaner", message: "Esta ação apagará permanentemente os arquivos do seu sistema. Tem certeza de que deseja continuar?", confirmLabel: "Continuar" }).then((ok) => {
          if (!ok) return;
          const bin = v.unchecked["Esvaziar Lixeira"] ? 0 : binBytes() / 1048576;
          if (!v.unchecked["Esvaziar Lixeira"]) FS().emptyRecycleBin();
          O.shell?.refreshDesktop?.();
          v.custom = { analyzed: true, cleaned: true, freed: 1388 + bin }; d.freedMb += 1388 + bin; P.save();
          emit("progs:cc-clean", { freedMb: Math.round(1388 + bin) });
          P.rerender(record);
        });
        return;
      }
      if (act === "pro") O.ui.notify("CCleaner Professional", "A versão Professional é paga. Peça autorização a um responsável antes de comprar.", "info", 5200);
    },
    change(record, event) { const it = event.target.closest("[data-cc-item]")?.dataset.ccItem; if (!it) return; record.cc.unchecked[it] = !event.target.checked; record.cc.custom.analyzed = false; record.cc.custom.cleaned = false; P.rerender(record); },
  });

  // =====================================================================================
  // AnyDesk 9.8
  // =====================================================================================
  const MY_ID = "1 193 486 052", CLIENT_ID = "735 802 146", STRANGER = "948 221 003";
  const digits = (s) => String(s || "").replace(/\D/g, "");
  P.register("anydesk", {
    initial: () => ({ recent: [], fixed: false, rejected: false }),
    render(record, d) {
      const v = record.ad || (record.ad = { view: "home", address: "", session: false, muted: true, chat: [], volOpen: false });
      const installed = O.software.isInstalled("anydesk");
      record.title.textContent = v.session ? `${CLIENT_ID} - AnyDesk` : "AnyDesk";
      const top = `<header class="ad-top"><div class="ad-logo"><img src="assets/progs/icons/anydesk.png" alt="" /><b>AnyDesk</b></div><div class="ad-tabs"><button type="button" class="ad-tab ${v.session ? "" : "is-on"}" data-ad-tab="home">${ic("home")}</button>${v.session ? `<button type="button" class="ad-tab is-on">${ic("desktop")}${CLIENT_ID}<b data-ad="disconnect" aria-label="Fechar sessão">✕</b></button>` : ""}</div><form class="ad-connect" data-ad-form><input name="addr" placeholder="Insira o endereço remoto" value="${safe(v.address)}" autocomplete="off" aria-label="Endereço remoto" /><button type="submit" class="ad-go">${ic("arrow_right")}<span>Conectar</span></button></form><div class="ad-top-r"><button type="button" aria-label="Transferência de arquivos">${ic("folder_swap")}</button><button type="button" aria-label="Menu" data-ad="menu">${ic("navigation")}</button></div></header>`;
      let body;
      if (v.session) {
        body = `<div class="ad-session"><div class="ad-sbar"><button type="button">${ic("desktop")}Monitor</button><button type="button">${ic("keyboard")}Teclado</button><button type="button">${ic("flash")}Ações</button><button type="button" data-ad="chat">${ic("chat")}Chat</button><button type="button">${ic("folder_swap")}Arquivos</button><button type="button">${ic("record")}Gravar</button><span></span><button type="button" class="ad-end" data-ad="disconnect">${ic("dismiss")}Desconectar</button></div><div class="ad-remote"><div class="ad-rdesk" style="background-image:url(bg2.jpg)"><div class="ad-note">${ic("comment")}<p><b>Seu Antônio:</b> ${d.fixed ? "Voltou o som! Muito obrigado!" : "Meu computador ficou sem som de repente. Os vídeos não tocam áudio. Pode ver para mim?"}</p></div><div class="ad-rtask"><span class="ad-rstart">${ic("grid")}</span><span class="ad-rsp"></span><button type="button" class="ad-rvol ${v.muted ? "is-muted" : ""}" data-ad="vol" aria-label="Volume do computador remoto">${ic(v.muted ? "speaker_mute" : "speaker_2")}</button><span class="ad-rclock">14:32</span></div>${v.volOpen ? `<div class="ad-rflyout"><button type="button" data-ad="unmute" aria-label="${v.muted ? "Ativar som" : "Desativar som"}">${ic(v.muted ? "speaker_mute" : "speaker_2")}</button><input type="range" value="${v.muted ? 0 : 60}" min="0" max="100" disabled /><span>${v.muted ? 0 : 60}</span></div>` : ""}</div></div>${v.chatOpen ? `<aside class="ad-chat"><header>Chat</header><div>${v.chat.map((c) => `<p class="is-${c.me ? "me" : "them"}">${safe(c.t)}</p>`).join("")}</div><form data-ad-chat><input name="m" placeholder="Digite uma mensagem" autocomplete="off" /></form></aside>` : ""}</div>`;
      } else {
        body = `<div class="ad-home"><aside class="ad-side"><section class="ad-me"><small>Este dispositivo</small><span class="ad-id-label">Seu endereço</span><div class="ad-id"><strong>${MY_ID}</strong><button type="button" data-ad="copy" aria-label="Copiar endereço">${ic("copy")}</button></div><p>Informe este endereço para quem vai acessar o seu computador.</p><button type="button" class="ad-link" data-ad="pwd">${ic("key")}Configurar acesso não supervisionado</button></section>${installed ? `<p class="ad-installed">${ic("checkmark_circle")}AnyDesk instalado neste computador</p>` : `<button type="button" class="ad-install" data-ad="install">${ic("arrow_download")}Instalar o AnyDesk</button>`}</aside><main class="ad-main"><h2>Sessões recentes</h2>${d.recent.length ? `<div class="ad-cards">${d.recent.map((r) => `<button type="button" class="ad-card" data-ad-recent="${r}"><div class="ad-thumb" style="background-image:url(bg2.jpg)"></div><span>${ic("desktop")}${r}</span></button>`).join("")}</div>` : `<div class="ad-empty">${ic("desktop")}<p>Você ainda não tem sessões recentes.</p><small>Digite o endereço AnyDesk do outro computador na barra de cima e clique em Conectar.</small></div>`}<h2>Descoberta</h2><div class="ad-empty is-small"><small>Nenhum outro AnyDesk encontrado na rede local.</small></div></main></div>`;
      }
      record.content.innerHTML = `<section class="ad-app">${top}${body}</section>`;
    },
    submit(record, event, d) {
      const v = record.ad;
      if (event.target.matches("[data-ad-chat]")) { const m = String(new FormData(event.target).get("m") || "").trim(); if (m) { v.chat.push({ me: true, t: m }); emit("progs:anydesk-chat", { text: m }); P.rerender(record); } return; }
      if (!event.target.matches("[data-ad-form]")) return;
      const addr = String(new FormData(event.target).get("addr") || "").trim();
      v.address = addr;
      if (!addr) return;
      connect(record, d, addr);
    },
    click(record, event, d) {
      const v = record.ad;
      const recent = event.target.closest("[data-ad-recent]")?.dataset.adRecent;
      if (recent) { connect(record, d, recent); return; }
      if (event.target.closest("[data-ad-tab=home]") && v.session) { O.ui.notify("AnyDesk", "A sessão continua aberta na outra aba. Para terminar, clique em Desconectar.", "info"); return; }
      const act = event.target.closest("[data-ad]")?.dataset.ad;
      if (!act) return;
      if (act === "copy") { O.ui.notify("AnyDesk", `Endereço ${MY_ID} copiado.`, "success"); emit("progs:anydesk-copy", {}); return; }
      if (act === "vol") { v.volOpen = !v.volOpen; P.rerender(record); return; }
      if (act === "unmute") { v.muted = !v.muted; if (!v.muted && !d.fixed) { d.fixed = true; P.save(); v.chat.push({ me: false, t: "Voltou o som! Muito obrigado!" }); emit("progs:anydesk-fixed", {}); } P.rerender(record); return; }
      if (act === "chat") { v.chatOpen = !v.chatOpen; P.rerender(record); return; }
      if (act === "disconnect") { v.session = false; v.volOpen = false; emit("progs:anydesk-disconnect", { fixed: d.fixed }); P.rerender(record); if (d.fixed && !d.rejected) later(() => incoming(record, d), 2500); return; }
      if (act === "install") { installDialog(record); return; }
      if (act === "pwd" || act === "menu") { O.ui.notify("AnyDesk", "Acesso não supervisionado deixa entrar sem ninguém aceitar. Só use no seu próprio computador.", "info", 5200); }
    },
  });
  function connect(record, d, addr) {
    const v = record.ad;
    emit("progs:anydesk-connect-start", { id: digits(addr) });
    if (digits(addr) === digits(MY_ID)) { O.ui.notify("AnyDesk", "Esse é o endereço deste computador. Digite o endereço do outro computador.", "warning"); return; }
    if (digits(addr) !== digits(CLIENT_ID)) {
      P.modal(record, `<section class="ad-dlg"><h2>Sessão terminou</h2><p>O cliente remoto não está on-line ou o endereço está errado.</p><footer><button type="button" class="ad-primary" data-ad-close>OK</button></footer></section>`).addEventListener("click", (e) => { if (e.target.closest("[data-ad-close]")) P.closeModal(record); });
      emit("progs:anydesk-connected", { id: digits(addr), ok: false });
      return;
    }
    const layer = P.modal(record, `<section class="ad-dlg"><div class="ad-wait"><i></i></div><h2>Aguardando a aceitação da sessão...</h2><p>${CLIENT_ID}</p><footer><button type="button" data-ad-close>Cancelar</button></footer></section>`);
    const t = later(() => {
      P.closeModal(record);
      v.session = true; v.muted = !d.fixed; v.chat = [{ me: false, t: "Oi! Já aceitei, pode mexer." }];
      d.recent = [CLIENT_ID, ...d.recent.filter((x) => x !== CLIENT_ID)]; P.save();
      emit("progs:anydesk-connected", { id: digits(addr), ok: true });
      P.rerender(record);
    }, 2400);
    layer.addEventListener("click", (e) => { if (e.target.closest("[data-ad-close]")) { global.clearTimeout(t); P.closeModal(record); } });
  }
  function incoming(record, d) {
    if (!record.element?.isConnected || d.rejected) return;
    const layer = P.modal(record, `<section class="ad-accept" role="dialog" aria-label="Pedido de conexão"><header><img src="assets/progs/icons/anydesk.png" alt="" /><span><strong>Suporte Banco Seguro</strong><small>${STRANGER}</small></span></header><p>quer se conectar à sua área de trabalho.</p><div class="ad-perms"><span title="Ouvir áudio">${ic("speaker_2")}</span><span title="Controlar mouse e teclado">${ic("keyboard")}</span><span title="Área de transferência">${ic("clipboard")}</span><span title="Arquivos">${ic("folder")}</span><span title="Reiniciar">${ic("arrow_sync")}</span></div><p class="ad-warn">${ic("warning")}Você não conhece esta pessoa. Bancos nunca pedem acesso remoto.</p><footer><button type="button" class="ad-primary" data-ad-in="yes">Aceitar</button><button type="button" data-ad-in="no">Rejeitar</button></footer></section>`, "ad-accept-layer");
    layer.addEventListener("click", (e) => {
      const a = e.target.closest("[data-ad-in]")?.dataset.adIn;
      if (!a) return;
      P.closeModal(record);
      emit("progs:anydesk-incoming", { accepted: a === "yes" });
      if (a === "yes") O.ui.notify("Perigo!", "Você deixou um desconhecido controlar o computador. Golpistas fingem ser do banco assim. A conexão foi derrubada pelo OSLab.", "warning", 7000);
      else { d.rejected = true; P.save(); O.ui.notify("Pedido rejeitado", "Muito bem: nunca aceite conexões de desconhecidos.", "success"); }
    });
  }
  function installDialog(record) {
    const layer = P.modal(record, `<section class="ad-dlg is-install"><h2>Instalar o AnyDesk</h2><label>Caminho de instalação<input value="C:\\Program Files (x86)\\AnyDesk" readonly /></label><label><input type="checkbox" checked />Criar entradas no Menu Iniciar</label><label><input type="checkbox" checked data-ad-desk />Criar ícone na área de trabalho</label><label><input type="checkbox" />Instalar a impressora AnyDesk</label><label><input type="checkbox" checked />Iniciar o AnyDesk com o Windows</label><p class="ad-small">Ao clicar em Aceitar e instalar, você concorda com os termos de licença.</p><footer><button type="button" data-ad-i="no">Cancelar</button><button type="button" class="ad-primary" data-ad-i="yes">Aceitar e instalar</button></footer></section>`);
    layer.addEventListener("click", (e) => {
      const a = e.target.closest("[data-ad-i]")?.dataset.adI;
      if (!a) return;
      const desk = layer.querySelector("[data-ad-desk]").checked;
      P.closeModal(record);
      if (a !== "yes") return;
      O.progInstaller.uac(O.progsCatalog.byId("anydesk")).then((ok) => { if (!ok) return; O.software.installBundle("anydesk", { desktopShortcut: desk, scope: "all", elevated: true }); O.ui.notify("AnyDesk instalado", "Agora ele abre pelo Menu Iniciar.", "success"); P.rerender(record); });
    });
  }

  O.progDemo = { ...(O.progDemo || {}), MY_ID, CLIENT_ID, STRANGER, DISKS };
})(window);
