(function createProgInstaller(global) {
  "use strict";
  // Controle de Conta de Usuário + os instaladores de verdade de cada programa (NSIS, Inno Setup, WinRAR,
  // instaladores modernos com ofertas de parceiros, Adobe e Zoom). Nenhum executável real é iniciado.
  const O = global.OSLab;
  const P = () => O.progApps;
  const C = () => O.progsCatalog;
  const safe = (v) => O.ui.escapeHtml(v);
  const emit = (type, detail = {}) => O.events.emit(type, detail, "progInstaller");
  const freeGb = () => (O.systemState?.getStorage?.().freeBytes || 148e9) / 1073741824;
  const fmtGb = (n) => n.toFixed(1).replace(".", ",");

  // ---------------- Controle de Conta de Usuário (Windows 11) ----------------
  let uacLayer = null;
  function uac(prog) {
    uacLayer?.remove();
    return new Promise((resolve) => {
      uacLayer = document.createElement("div");
      uacLayer.className = "pg-uac-root";
      uacLayer.innerHTML = `<section class="pg-uac" role="dialog" aria-modal="true" aria-labelledby="pg-uac-q"><small>Controle de Conta de Usuário</small><h2 id="pg-uac-q">Deseja permitir que este aplicativo faça alterações no seu dispositivo?</h2><div class="pg-uac-app"><img src="${prog.icon}" alt="" /><strong>${safe(prog.portable ? prog.name : prog.installerName)}</strong></div><dl><div><dt>Editor verificado:</dt><dd>${safe(prog.signer)}</dd></div><div><dt>Origem do arquivo:</dt><dd>Disco rígido neste computador</dd></div></dl><button type="button" class="pg-uac-more" data-uac-more>Mostrar mais detalhes</button><p class="pg-uac-details" hidden>Local do programa: "C:\\Users\\${safe(O.users?.getCurrent?.()?.username || "Aluno")}\\Downloads\\${safe(prog.file)}"</p><footer><button type="button" class="is-primary" data-uac-answer="yes">Sim</button><button type="button" data-uac-answer="no">Não</button></footer></section>`;
      document.body.appendChild(uacLayer);
      uacLayer.querySelector("[data-uac-answer=yes]").focus();
      uacLayer.addEventListener("click", (event) => {
        if (event.target.closest("[data-uac-more]")) { uacLayer.querySelector(".pg-uac-details").hidden = false; event.target.closest("[data-uac-more]").remove(); return; }
        const answer = event.target.closest("[data-uac-answer]")?.dataset.uacAnswer;
        if (!answer) return;
        uacLayer.remove(); uacLayer = null;
        emit("progs:uac", { id: prog.id, accepted: answer === "yes" });
        resolve(answer === "yes");
      });
    });
  }

  /** "Abrir arquivo" no navegador ou duplo clique em Downloads */
  async function open(id, opts = {}) {
    const prog = C().byId(id);
    if (!prog) return { ok: false };
    const download = O.software.getDownload(id);
    const inFolder = O.fileSystem.find(O.fileSystem.roots.downloads, prog.file, "file");
    if (download?.status !== "completed" && !inFolder) { O.ui.notify("Ainda baixando", `Espere ${prog.file} terminar de baixar.`, "warning"); return { ok: false, reason: "download" }; }
    emit("progs:file-opened", { id, fromFile: Boolean(opts.fromFile) });
    O.events.emit("install:installer-opened", { installerId: id, fileName: prog.file }, "progInstaller");
    if (prog.id === "anydesk") { O.shell.openApp("anydesk", { portable: true }); emit("progs:portable-run", { id }); return { ok: true }; }
    if (!await uac(prog)) { O.ui.notify("Instalação cancelada", "Você respondeu Não no Controle de Conta de Usuário.", "info"); return { ok: false, reason: "uac" }; }
    if (prog.portable) { O.shell.openApp(prog.id, { portable: true }); emit("progs:portable-run", { id }); return { ok: true }; }
    O.shell.closeApp("proginstaller");
    const record = O.shell.openApp("proginstaller", { installerId: id });
    return { ok: Boolean(record) };
  }

  // ---------------- textos de licença (resumidos) ----------------
  const GPL = "GNU GENERAL PUBLIC LICENSE\nVersion 2, June 1991\n\nCopyright (C) 1989, 1991 Free Software Foundation, Inc.\nEveryone is permitted to copy and distribute verbatim copies of this license document, but changing it is not allowed.\n\nResumo em português: este é um software livre. Você pode usar, copiar, estudar e distribuir o programa. Ele é oferecido sem nenhuma garantia.";
  const EULA = (p) => `CONTRATO DE LICENÇA DE USUÁRIO FINAL\n\n${p.name} © ${p.publisher}\n\nLeia com atenção. Ao instalar, você concorda em usar o programa de acordo com estes termos.\n\n1. O programa pode ser usado gratuitamente em computadores pessoais.\n2. É proibido vender, modificar ou distribuir cópias alteradas.\n3. O programa é fornecido "no estado em que se encontra", sem garantias.\n\n(Simulação do OSLab: nenhum arquivo real é instalado.)`;
  const DEST = { vlc: "C:\\Program Files\\VideoLAN\\VLC", notepadpp: "C:\\Program Files\\Notepad++", obs: "C:\\Program Files\\obs-studio", steam: "C:\\Program Files (x86)\\Steam", cpuz: "C:\\Program Files\\CPUID\\CPU-Z", crystaldiskinfo: "C:\\Program Files\\CrystalDiskInfo", revo: "C:\\Program Files\\VS Revo Group\\Revo Uninstaller", winrar: "C:\\Program Files\\WinRAR", driverbooster: "C:\\Program Files (x86)\\IObit\\Driver Booster", avast: "C:\\Program Files\\Avast Software\\Avast", ccleaner: "C:\\Program Files\\CCleaner", acrobat: "C:\\Program Files\\Adobe\\Acrobat DC", zoom: "C:\\Users\\Aluno\\AppData\\Roaming\\Zoom" };
  const FILES = { vlc: ["libvlccore.dll", "plugins\\codec\\libavcodec_plugin.dll", "vlc.exe"], notepadpp: ["SciLexer.dll", "langs.model.xml", "notepad++.exe"], obs: ["obs-ffmpeg.dll", "libobs.dll", "obs64.exe"], steam: ["steamui.dll", "tier0_s.dll", "steam.exe"], cpuz: ["cpuz.ini", "cpuz.exe"], crystaldiskinfo: ["CdiResource\\themes\\default", "DiskInfo64.exe"], revo: ["RevoUnin.exe", "lang\\portuguese.ini"], winrar: ["Rar.exe", "WinRAR.exe"] };

  // ---------------- páginas de cada estilo ----------------
  const btn = (act, label, attrs = "") => `<button type="button" data-pi="${act}" ${attrs}>${label}</button>`;
  function nsisPages(p) {
    const steam = p.id === "steam", comps = ["vlc", "notepadpp"].includes(p.id);
    return ["welcome", ...(steam ? ["language"] : ["license"]), ...(comps ? ["components"] : []), "location", "installing", "finish"];
  }
  function innoPages(p) { return ["license", "location", "tasks", ...(p.offer ? ["offer"] : []), "ready", "installing", "finish"]; }
  function header(title, sub, p) { return `<header class="pi-head"><span><strong>${title}</strong><small>${sub}</small></span><img src="${p.icon}" alt="" /></header>`; }
  function progressBar(v) { return `<div class="pi-bar" role="progressbar" aria-valuenow="${Math.round(v)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${v}%"></i></div>`; }

  function nsis(record, p, s) {
    const page = s.pages[s.i];
    const verb = p.id === "steam" ? "Instalação do Steam" : `Instalação do ${p.name} ${p.version}`;
    record.title.textContent = `${verb}`;
    const side = (title, text, extra = "") => `<div class="pi-nsis-side"><div class="pi-banner is-${p.id}"><img src="${p.icon}" alt="" /></div><div class="pi-side-copy"><h1>${title}</h1>${text}${extra}</div></div>`;
    let body = "", nav = "";
    const back = btn("back", "&lt; Voltar", s.i ? "" : "disabled"), cancel = btn("cancel", "Cancelar");
    if (page === "welcome") { body = side(`Bem-vindo ao Assistente de Instalação do ${safe(p.name)}`, `<p>Este assistente guiará você durante a instalação do ${safe(p.name)}.</p><p>É recomendado que você feche todas as outras aplicações antes de iniciar a instalação. Isto possibilitará fazer a atualização de arquivos relevantes do sistema sem reiniciar o computador.</p><p>Clique em Próximo para continuar.</p>`); nav = back + btn("next", "Próximo &gt;", "class='is-primary'") + cancel; }
    if (page === "license") { body = `${header("Acordo de Licença", `Por favor, reveja os termos da licença antes de instalar o ${safe(p.name)}.`, p)}<div class="pi-pad"><p>Pressione Page Down para ver o resto do acordo.</p><textarea readonly>${safe(["vlc", "notepadpp", "obs"].includes(p.id) ? GPL : EULA(p))}</textarea><p>Se você aceitar os termos do acordo, clique em Eu Concordo para continuar. Você deve aceitar o acordo para instalar o ${safe(p.name)}.</p></div>`; nav = back + btn("next", "Eu Concordo", "class='is-primary'") + cancel; }
    if (page === "language") { body = `${header("Escolha o idioma", "Escolha o idioma do Steam.", p)}<div class="pi-pad"><p>Selecione o idioma que você quer usar no Steam. Dá para mudar depois nas configurações.</p><select size="7" class="pi-list">${["Alemão", "Espanhol (Espanha)", "Francês", "Inglês", "Italiano", "Português do Brasil", "Português (Portugal)"].map((l) => `<option ${l === "Português do Brasil" ? "selected" : ""}>${l}</option>`).join("")}</select></div>`; nav = back + btn("next", "Próximo &gt;", "class='is-primary'") + cancel; }
    if (page === "components") {
      const items = p.id === "vlc" ? [["Media player (necessário)", true, true], ["Atalho no Menu Iniciar", true], ["Atalho na Área de Trabalho", s.shortcut, false, "shortcut"], ["Reprodução automática de discos", true], ["Menu de contexto", true], ["Associações de arquivos", true], ["Excluir preferências e cache", false]] : [["Notepad++ (necessário)", true, true], ["Localização (Português)", true], ["Auto-Updater", true], ["Plugins Admin", true], ["Menu de contexto \"Editar com Notepad++\"", true], ["Criar atalho na Área de Trabalho", s.shortcut, false, "shortcut"]];
      body = `${header("Escolher Componentes", `Escolha quais funções do ${safe(p.name)} você quer instalar.`, p)}<div class="pi-pad"><p>Marque os componentes que você quer instalar e desmarque os componentes que você não quer instalar. Clique em Próximo para continuar.</p><div class="pi-comps">${items.map(([label, on, locked, key]) => `<label><input type="checkbox" ${on ? "checked" : ""} ${locked ? "disabled" : ""} ${key ? `data-pi-opt="${key}"` : ""} />${safe(label)}</label>`).join("")}</div><p>Espaço requerido: ${p.installMb} MB</p></div>`;
      nav = back + btn("next", "Próximo &gt;", "class='is-primary'") + cancel;
    }
    if (page === "location") { body = `${header("Escolha o Local da Instalação", `Escolha a pasta na qual instalar o ${safe(p.name)}.`, p)}<div class="pi-pad"><p>O Instalador instalará o ${safe(p.name)} na seguinte pasta. Para instalar numa pasta diferente, clique em Procurar e selecione outra pasta. Clique em Instalar para iniciar a instalação.</p><fieldset><legend>Pasta de Destino</legend><input value="${safe(DEST[p.id])}" readonly /><button type="button" disabled>Procurar...</button></fieldset><p>Espaço requerido: ${p.installMb} MB<br />Espaço disponível: ${fmtGb(freeGb())} GB</p></div>`; nav = back + btn("install", "Instalar", "class='is-primary'") + cancel; }
    if (page === "installing") { const f = FILES[p.id] || ["setup.dat"]; body = `${header("Instalando", `Por favor, aguarde enquanto o ${safe(p.name)} está sendo instalado.`, p)}<div class="pi-pad"><p>Extraindo: ${safe(DEST[p.id])}\\${safe(f[Math.min(f.length - 1, Math.floor(s.progress / (100 / f.length)))])}... ${Math.round(s.progress)}%</p>${progressBar(s.progress)}<button type="button" class="pi-details" disabled>Mostrar detalhes</button></div>`; nav = btn("back", "&lt; Voltar", "disabled") + btn("next", "Próximo &gt;", "disabled") + btn("cancel", "Cancelar", "disabled"); }
    if (page === "finish") { body = side(`Concluindo o Assistente de Instalação do ${safe(p.name)}`, `<p>O ${safe(p.name)} foi instalado no seu computador.</p><p>Clique em Terminar para fechar este assistente.</p>`, `<label class="pi-run"><input type="checkbox" data-pi-opt="run" ${s.run ? "checked" : ""} />Executar ${safe(p.name)}</label>`); nav = btn("back", "&lt; Voltar", "disabled") + btn("finish", "Terminar", "class='is-primary'") + btn("cancel", "Cancelar", "disabled"); }
    return `<section class="pi-nsis is-${page}">${body}<footer><span class="pi-brand">${p.id === "steam" ? "Valve Corporation" : "Nullsoft Install System v3.10"}</span><div>${nav}</div></footer></section>`;
  }

  function inno(record, p, s) {
    const page = s.pages[s.i];
    record.title.textContent = `Instalador - ${p.name} versão ${p.version}`;
    const back = btn("back", "&lt; Voltar", s.i ? "" : "disabled"), cancel = btn("cancel", "Cancelar");
    let body = "", nav = "";
    const side = (title, html) => `<div class="pi-inno-side"><div class="pi-banner is-inno is-${p.id}"><img src="${p.icon}" alt="" /></div><div class="pi-side-copy"><h1>${title}</h1>${html}</div></div>`;
    if (page === "license") { body = `${header("Acordo de Licença", "Por favor, leia as seguintes informações importantes antes de continuar.", p)}<div class="pi-pad"><p>Por favor, leia o seguinte Acordo de Licença. Você deve aceitar os termos deste acordo antes de continuar com a instalação.</p><textarea readonly>${safe(p.id === "crystaldiskinfo" ? "The MIT License\n\nCopyright (c) 2008-2026 hiyohiyo\n\nResumo: software livre. Pode usar, copiar e modificar, mantendo este aviso." : EULA(p))}</textarea><label><input type="radio" name="pi-acc" data-pi-opt="accept" ${s.accepted ? "checked" : ""} />Eu aceito o acordo</label><label><input type="radio" name="pi-acc" data-pi-opt="reject" ${s.accepted ? "" : "checked"} />Eu não aceito o acordo</label></div>`; nav = back + btn("next", "Próximo &gt;", `class='is-primary' ${s.accepted ? "" : "disabled"}`) + cancel; }
    if (page === "location") { body = `${header("Selecione o Local de Destino", `Onde ${safe(p.name)} deve ser instalado?`, p)}<div class="pi-pad"><p class="pi-folder-line">📁 O Instalador instalará ${safe(p.name)} na seguinte pasta.</p><p>Para continuar, clique em Próximo. Se você deseja selecionar uma pasta diferente, clique em Procurar.</p><div class="pi-path"><input value="${safe(DEST[p.id])}" readonly /><button type="button" disabled>Procurar...</button></div><p>Pelo menos ${p.installMb} MB de espaço livre em disco são requeridos.</p></div>`; nav = back + btn("next", "Próximo &gt;", "class='is-primary'") + cancel; }
    if (page === "tasks") { body = `${header("Selecionar Tarefas Adicionais", "Quais tarefas adicionais devem ser executadas?", p)}<div class="pi-pad"><p>Selecione as tarefas adicionais que você deseja que o Instalador execute enquanto instala ${safe(p.name)}, então clique em Próximo.</p><p>Ícones adicionais:</p><label class="pi-indent"><input type="checkbox" data-pi-opt="shortcut" ${s.shortcut ? "checked" : ""} />Criar um ícone na área de trabalho</label></div>`; nav = back + btn("next", "Próximo &gt;", "class='is-primary'") + cancel; }
    if (page === "offer") { body = `${header("Oferta de parceiro", "Software adicional recomendado", p)}<div class="pi-pad pi-offer-box"><div class="pi-offer-card"><img src="assets/progs/files/partner.svg" alt="" /><span><strong>Aplicativo de parceiro</strong><small>Programa extra de outra empresa, oferecido para ajudar a manter o ${safe(p.name)}.</small></span></div><label><input type="checkbox" data-pi-opt="offer" ${s.offer ? "checked" : ""} />${safe(p.offer.label)}</label><p class="pi-small">Ao deixar marcado, o aplicativo do parceiro também será instalado.</p></div>`; nav = back + btn("next", "Próximo &gt;", "class='is-primary'") + cancel; }
    if (page === "ready") { body = `${header("Pronto para Instalar", `O Instalador está agora pronto para começar a instalar ${safe(p.name)} no seu computador.`, p)}<div class="pi-pad"><p>Clique em Instalar para continuar a instalação, ou clique em Voltar se você deseja revisar ou alterar alguma configuração.</p><textarea readonly>Local de destino:\n      ${DEST[p.id]}\n\nPasta do Menu Iniciar:\n      ${p.name}\n\nTarefas adicionais:\n      ${s.shortcut ? "Criar um ícone na área de trabalho" : "(nenhuma)"}${p.offer ? `\n      ${s.offer ? "Instalar aplicativo de parceiro" : ""}` : ""}</textarea></div>`; nav = back + btn("install", "Instalar", "class='is-primary'") + cancel; }
    if (page === "installing") { body = `${header("Instalando", `Por favor, aguarde enquanto o Instalador instala ${safe(p.name)} no seu computador.`, p)}<div class="pi-pad"><p>Extraindo arquivos...</p><p class="pi-small">${safe(DEST[p.id])}\\${safe((FILES[p.id] || ["setup.dat"])[0])}</p>${progressBar(s.progress)}</div>`; nav = btn("cancel", "Cancelar", "disabled"); }
    if (page === "finish") { body = side(`Finalizando o Assistente de Instalação de ${safe(p.name)}`, `<p>O Instalador terminou de instalar ${safe(p.name)} no seu computador. O programa pode ser iniciado selecionando os ícones instalados.</p><p>Clique em Concluir para sair do Instalador.</p><label class="pi-run"><input type="checkbox" data-pi-opt="run" ${s.run ? "checked" : ""} />Executar ${safe(p.name)}</label>`); nav = btn("finish", "Concluir", "class='is-primary'"); }
    return `<section class="pi-inno is-${page}">${body}<footer><div>${nav}</div></footer></section>`;
  }

  function winrar(record, p, s) {
    record.title.textContent = s.stage === "setup" ? "Configuração do WinRAR" : "WinRAR 7.23 (64 bits)";
    if (s.stage === "setup") {
      const types = ["RAR", "ZIP", "7Z", "ARJ", "BZ2", "CAB", "GZ", "ISO", "JAR", "LZ", "LZH", "TAR", "UUE", "XZ", "Z", "ZIPX", "ZST", "001"];
      return `<section class="pi-winrar is-setup"><div class="pi-wr-grid"><fieldset><legend>Associar o WinRAR com</legend><div class="pi-wr-types">${types.map((t) => `<label><input type="checkbox" checked />${t}</label>`).join("")}</div><button type="button" disabled>Alternar tudo</button></fieldset><div><fieldset><legend>Interface</legend><label><input type="checkbox" data-pi-opt="shortcut" ${s.shortcut ? "checked" : ""} />Adicionar o WinRAR à Área de Trabalho</label><label><input type="checkbox" checked />Adicionar o WinRAR ao Menu Iniciar</label><label><input type="checkbox" checked />Criar grupo de programas do WinRAR</label></fieldset><fieldset><legend>Integração com o shell</legend><label><input type="checkbox" checked />Integrar o WinRAR ao shell</label><label><input type="checkbox" />Menus de contexto em cascata</label><label><input type="checkbox" checked />Ícones nos menus de contexto</label><button type="button" disabled>Itens do menu de contexto...</button></fieldset></div></div><p class="pi-small">Estas opções controlam a integração do WinRAR com o Windows. A primeira lista escolhe os tipos de arquivo que o WinRAR vai abrir.</p><footer><div>${btn("wr-ok", "OK", "class='is-primary'")}${btn("cancel", "Cancelar", "disabled")}${btn("x", "Ajuda", "disabled")}</div></footer></section>`;
    }
    if (s.stage === "done") return `<section class="pi-winrar is-done"><img src="${p.icon}" alt="" /><div><h1>O WinRAR foi instalado com sucesso.</h1><p>Obrigado por escolher o WinRAR! A pasta com os atalhos do WinRAR foi adicionada ao Menu Iniciar.</p><p>O WinRAR é shareware: você pode avaliá-lo por 40 dias.</p></div><footer><div>${btn("finish", "Concluído", "class='is-primary'")}</div></footer></section>`;
    return `<section class="pi-winrar"><div class="pi-wr-top"><img src="${p.icon}" alt="" /><span><strong>WinRAR 7.23</strong><small>64 bits · Português brasileiro</small></span></div><div class="pi-pad"><label class="pi-wr-dest">Pasta de destino<div><input value="${safe(DEST.winrar)}" readonly /><button type="button" disabled>Procurar...</button></div></label>${s.stage === "installing" ? `<p>Copiando arquivos... ${Math.round(s.progress)}%</p>${progressBar(s.progress)}` : `<p class="pi-small">Ao clicar em Instalar, você aceita os termos do contrato de licença. O WinRAR pode ser avaliado gratuitamente por 40 dias.</p><button type="button" class="pi-link" disabled>Contrato de licença</button>`}</div><footer><div>${btn("wr-install", "Instalar", `class='is-primary' ${s.stage === "installing" ? "disabled" : ""}`)}${btn("cancel", "Cancelar", s.stage === "installing" ? "disabled" : "")}</div></footer></section>`;
  }

  function modern(record, p, s) {
    record.title.textContent = `${p.name} Setup`;
    const brand = { driverbooster: "Driver Booster 13", avast: "Avast One", ccleaner: "CCleaner" }[p.id];
    if (s.stage === "progress") return `<section class="pi-modern is-${p.id} is-progress"><div class="pi-m-logo"><img src="${p.icon}" alt="" /><strong>${brand}</strong></div><h1>${p.id === "avast" ? "Instalando o Avast One" : "Instalando..."}</h1><p>${p.id === "avast" ? "Isso leva só alguns minutos. A proteção começa assim que terminar." : p.id === "ccleaner" ? "Preparando a limpeza do seu PC..." : "Deixe seus drivers em dia com 1 clique."}</p><div class="pi-m-bar"><i style="width:${s.progress}%"></i></div><strong class="pi-m-pct">${Math.round(s.progress)}%</strong></section>`;
    if (s.stage === "offer") return `<section class="pi-modern is-${p.id} is-offer"><div class="pi-m-logo"><img src="${p.icon}" alt="" /><strong>${brand}</strong></div><h1>Recomendação para você</h1><div class="pi-offer-card"><img src="assets/progs/files/partner.svg" alt="" /><span><strong>Advanced SystemCare</strong><small>Programa extra da IObit para "acelerar" o PC. Não é necessário para atualizar drivers.</small></span></div><div class="pi-m-actions">${btn("offer-yes", "Aceitar", "class='is-primary'")}${btn("offer-no", "Recusar", "class='is-ghost'")}</div><p class="pi-small">Ao aceitar, o Advanced SystemCare também será instalado.</p></section>`;
    if (s.stage === "done") return `<section class="pi-modern is-${p.id} is-done"><div class="pi-m-logo"><img src="${p.icon}" alt="" /><strong>${brand}</strong></div><div class="pi-m-ok">✓</div><h1>${p.id === "avast" ? "Pronto! Você está protegido." : "Instalação concluída!"}</h1><p>${p.id === "driverbooster" ? "Clique para abrir o Driver Booster e escanear os drivers." : `Clique para abrir o ${safe(p.name)}.`}</p><div class="pi-m-actions">${btn("finish", p.id === "driverbooster" ? "Escanear Agora" : `Abrir o ${safe(p.name)}`, "class='is-primary'")}</div></section>`;
    const offerBox = p.offer && p.id !== "driverbooster" ? `<label class="pi-m-offer"><input type="checkbox" data-pi-opt="offer" ${s.offer ? "checked" : ""} />${safe(p.offer.label)}</label>` : "";
    return `<section class="pi-modern is-${p.id}"><div class="pi-m-lang">Português (Brasil) ▾</div><div class="pi-m-logo is-big"><img src="${p.icon}" alt="" /><strong>${brand}</strong><small>${p.id === "driverbooster" ? "Free" : p.id === "avast" ? "Antivírus grátis" : "Free"}</small></div>${s.custom ? `<div class="pi-m-custom"><label>Pasta de instalação<input value="${safe(DEST[p.id])}" readonly /></label><label><input type="checkbox" data-pi-opt="shortcut" ${s.shortcut ? "checked" : ""} />Criar atalho na área de trabalho</label></div>` : ""}${offerBox}<div class="pi-m-actions">${btn("modern-install", "Instalar", "class='is-primary is-big'")}</div><button type="button" class="pi-link" data-pi="custom">${s.custom ? "Ocultar opções" : "Personalizar instalação"} ›</button><p class="pi-small">Ao clicar em Instalar, você concorda com o Contrato de Licença do Usuário Final e a Política de Privacidade.</p></section>`;
  }

  function adobe(record, p, s) {
    record.title.textContent = "Instalador do Adobe Acrobat Reader";
    return `<section class="pi-adobe"><header><img src="${p.icon}" alt="" /><strong>Adobe Acrobat Reader</strong></header>${s.stage === "done" ? `<div class="pi-pad"><h1>Instalação concluída</h1><p>O Acrobat Reader está pronto. Clique em Concluir para abrir.</p></div><footer><div>${btn("finish", "Concluir", "class='is-primary'")}</div></footer>` : `<div class="pi-pad"><h1>Instalando o Acrobat Reader...</h1><p>${s.progress < 50 ? "Baixando o Acrobat Reader" : "Instalando o Acrobat Reader"} · ${Math.round(s.progress)}%</p>${progressBar(s.progress)}<p class="pi-small">Não desligue o computador.</p></div>`}</section>`;
  }
  function zoom(record, p, s) {
    record.title.textContent = "Zoom Workplace Installer";
    return `<section class="pi-zoom"><img src="${p.icon}" alt="" /><div><strong>${s.progress < 100 ? "Instalando..." : "Concluído"}</strong>${progressBar(s.progress)}<small>${Math.round(s.progress)}%</small></div></section>`;
  }

  // ---------------- motor do instalador ----------------
  function state(record) {
    const p = C().byId(record.options?.installerId || record.piId);
    if (!p) return null;
    record.piId = p.id;
    if (!record.pi) {
      record.pi = { i: 0, stage: "start", progress: 0, shortcut: p.id !== "winrar", run: true, accepted: false, offer: Boolean(p.offer?.checked), custom: false, lang: ["vlc", "notepadpp", "cpuz", "crystaldiskinfo", "revo"].includes(p.id) };
      record.pi.pages = p.installer === "nsis" ? nsisPages(p) : p.installer === "inno" ? innoPages(p) : [];
      if (p.installer === "adobe" || p.installer === "zoom") global.setTimeout(() => run(record, p), 300);
    }
    return { p, s: record.pi };
  }
  function langDialog(p) {
    const inno = p.installer === "inno";
    return `<div class="pi-lang"><section role="dialog"><header>${inno ? "Selecionar Idioma do Instalador" : "Installer Language"}</header><div><img src="${p.icon}" alt="" /><p>${inno ? "Selecione o idioma que será usado durante a instalação." : "Please select a language."}</p></div><select><option>${inno ? "Português (Brasil)" : "Português Brasileiro"}</option><option>English</option><option>Español</option></select><footer>${btn("lang-ok", "OK", "class='is-primary'")}${btn("cancel", inno ? "Cancelar" : "Cancel")}</footer></section></div>`;
  }
  function render(record) {
    const st = state(record);
    if (!st) { record.content.innerHTML = `<section class="pi-error"><h2>Instalador indisponível</h2></section>`; return; }
    const { p, s } = st;
    record.element.dataset.pistyle = s.lang ? "lang" : p.installer;
    record.element.querySelector("[data-window-role='icon']").src = p.icon;
    const html = s.lang ? langDialog(p) : p.installer === "nsis" ? nsis(record, p, s) : p.installer === "inno" ? inno(record, p, s) : p.installer === "winrar" ? winrar(record, p, s) : p.installer === "adobe" ? adobe(record, p, s) : p.installer === "zoom" ? zoom(record, p, s) : modern(record, p, s);
    record.content.innerHTML = `<div class="pi-root is-${p.installer}">${html}</div>`;
  }
  function run(record, p) {
    const s = record.pi;
    s.progress = 0;
    global.clearInterval(record.piTimer);
    const speed = p.installer === "zoom" ? 9 : p.installer === "adobe" ? 5 : 6 + Math.random() * 3;
    record.piTimer = global.setInterval(() => {
      if (!record.element?.isConnected) { global.clearInterval(record.piTimer); return; }
      s.progress = Math.min(100, s.progress + speed);
      if (s.progress >= 100) { global.clearInterval(record.piTimer); finishInstall(record, p); }
      render(record);
    }, 220);
  }
  function finishInstall(record, p) {
    const s = record.pi;
    O.software.installBundle(p.id, { desktopShortcut: Boolean(s.shortcut), scope: "all", elevated: true });
    if (p.installer === "nsis" || p.installer === "inno") s.i += 1;
    else if (p.installer === "winrar") s.stage = "setup";
    else if (p.installer === "modern") s.stage = p.id === "driverbooster" ? "offer" : "done";
    else if (p.installer === "adobe") s.stage = "done";
    else if (p.installer === "zoom") { global.setTimeout(() => { O.shell.closeApp("proginstaller"); O.shell.openApp("zoom"); }, 500); }
    // ofertas de parceiros marcadas no instalador (o aluno aprende a desmarcar)
    if (p.offer && p.id !== "driverbooster") offerResult(p, s.offer);
    // ofertas que ficaram marcadas no site da Adobe
    if (p.id === "acrobat") { const d = P().data("acrobat"); (d.pendingOffers || []).forEach(addExtra); d.pendingOffers = []; P().save(); }
  }
  function addExtra(name) {
    const revo = P().data("revo");
    revo.extras = [...new Set([...(revo.extras || []), name])];
    P().save();
    O.ui.notify("Programa extra instalado", `${name} foi instalado junto porque a oferta estava marcada.`, "warning", 6500);
  }
  function offerResult(p, accepted) {
    emit("progs:offer", { id: p.id, accepted });
    if (!accepted) return;
    addExtra({ driverbooster: "Advanced SystemCare", avast: "Avast Secure Browser", ccleaner: "Avast Free Antivirus (oferta do CCleaner)", crystaldiskinfo: "Aplicativo de parceiro (CrystalDiskInfo)" }[p.id] || "Programa de parceiro");
  }
  function click(record, event) {
    const act = event.target.closest("[data-pi]")?.dataset.pi;
    if (!act) return;
    const p = C().byId(record.piId), s = record.pi;
    if (act === "cancel") { if (s.lang) { O.shell.closeApp("proginstaller"); return; } O.ui.confirm({ title: `Instalação do ${p.name}`, message: "Tem certeza que deseja cancelar a instalação?", confirmLabel: "Sim", cancelLabel: "Não" }).then((ok) => { if (ok) { emit("progs:install-cancel", { id: p.id }); O.shell.closeApp("proginstaller"); } }); return; }
    if (act === "lang-ok") s.lang = false;
    if (act === "back") s.i = Math.max(0, s.i - 1);
    if (act === "next") s.i = Math.min(s.pages.length - 1, s.i + 1);
    if (act === "install") { s.i = s.pages.indexOf("installing"); run(record, p); }
    if (act === "custom") s.custom = !s.custom;
    if (act === "modern-install") { s.stage = "progress"; run(record, p); }
    if (act === "wr-install") { s.stage = "installing"; run(record, p); }
    if (act === "wr-ok") s.stage = "done";
    if (act === "offer-yes" || act === "offer-no") { offerResult(p, act === "offer-yes"); s.stage = "done"; }
    if (act === "finish") {
      O.shell.closeApp("proginstaller");
      if (s.run !== false || ["modern", "adobe", "winrar"].includes(p.installer)) O.shell.openApp(p.id);
      emit("progs:installer-finished", { id: p.id });
      return;
    }
    render(record);
  }
  function change(record, event) {
    const opt = event.target.closest("[data-pi-opt]")?.dataset.piOpt;
    if (!opt) return;
    const s = record.pi;
    if (opt === "accept" || opt === "reject") s.accepted = opt === "accept";
    if (opt === "shortcut") s.shortcut = event.target.checked;
    if (opt === "run") s.run = event.target.checked;
    if (opt === "offer") { s.offer = event.target.checked; emit("progs:offer-toggle", { id: record.piId, checked: s.offer }); }
    render(record);
  }

  P().register("proginstaller", { render: (record) => { render(record); }, click, change });
  O.apps.register("proginstaller", { title: "Instalação", icon: "assets/programs/installer.svg", address: "Instalador", task: "proginstaller" });
  O.progInstaller = { open, uac };
})(window);
