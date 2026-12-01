(function createProgApps3(global) {
  "use strict";
  // Rufus 4.15, Revo Uninstaller Free 2.7.0, Zoom Workplace, OBS Studio 33.0.1 e Steam.
  const O = global.OSLab;
  const P = O.progApps;
  const { ic, safe, emit } = P;
  const FS = () => O.fileSystem;
  const later = (fn, ms) => global.setTimeout(fn, ms);
  const user = () => O.users?.getCurrent?.()?.username || "Aluno";
  const fmtDate = (d = new Date()) => d.toLocaleDateString("pt-BR");

  // =====================================================================================
  // Rufus 4.15
  // =====================================================================================
  const ISO = "Win11_25H2_BrazilianPortuguese_x64.iso";
  const DEVICE = "PENDRIVE (E:) [32 GB]";
  const WUE = [["tpm", "Remover requisito de 4GB+ de RAM, Secure Boot e TPM 2.0", true], ["msa", "Remover requisito de uma conta Microsoft online", true], ["local", `Criar uma conta local com o nome de usuário:`, true], ["region", "Definir as opções regionais com os mesmos valores deste usuário", true], ["privacy", "Desativar a coleta de dados (Pular as perguntas de privacidade)", true], ["bitlocker", "Desativar a criptografia automática de dispositivo do BitLocker", false]];
  P.register("rufus", {
    initial: () => ({ policyAsked: false, made: 0 }),
    render(record, d) {
      const v = record.rf || (record.rf = { iso: null, status: "PRONTO", progress: 0, running: false, advD: false, advF: false, done: false });
      record.title.textContent = "Rufus 4.15.2290";
      const iso = v.iso ? FS().get(v.iso) : null;
      const sel = (label, value, attrs = "") => `<label class="rf-field"><span>${label}</span><select ${attrs}>${(Array.isArray(value) ? value : [value]).map((o) => `<option>${safe(o)}</option>`).join("")}</select></label>`;
      record.content.innerHTML = `<section class="rf-app"><h3 class="rf-sec">Propriedades da Unidade</h3><label class="rf-field"><span>Dispositivo</span><div class="rf-line"><select data-rf-dev><option>${DEVICE}</option></select><button type="button" class="rf-ico" data-rf="save" title="Salvar a imagem do disco">${ic("save")}</button></div></label><label class="rf-field"><span>Seleção de boot</span><div class="rf-line"><select><option>${iso ? safe(iso.name) : "Imagem de disco ou ISO (por favor, selecione)"}</option><option>Não inicializável</option><option>FreeDOS</option></select><button type="button" class="rf-ico" title="Verificar a imagem">${ic("checkmark")}</button><div class="rf-split"><button type="button" data-rf="select" ${v.running ? "disabled" : ""}>SELECIONAR</button><button type="button" class="rf-arrow" data-rf="download" aria-label="Baixar uma ISO">▾</button></div></div></label>${iso ? sel("Opção de imagem", ["Instalação padrão do Windows", "Windows To Go"]) : ""}<div class="rf-two">${sel("Esquema de partição", ["GPT", "MBR"])}${sel("Sistema de destino", ["UEFI (não CSM)"])}</div><button type="button" class="rf-adv" data-rf="advD">${v.advD ? "⌃ Ocultar" : "⌄ Mostrar"} propriedades avançadas da unidade</button>${v.advD ? `<div class="rf-advbox"><label><input type="checkbox" />Listar unidades USB de disco rígido</label><label><input type="checkbox" checked />Adicionar correções para BIOS antigas</label><label><input type="checkbox" />Usar MBR do Rufus com ID de BIOS</label></div>` : ""}<h3 class="rf-sec">Opções de Formatação</h3><label class="rf-field"><span>Nome do volume</span><input value="${iso ? "CCCOMA_X64FRE_PT-BR_DV9" : "PENDRIVE"}" /></label><div class="rf-two">${sel("Sistema de arquivos", iso ? ["NTFS"] : ["FAT32 (Padrão)", "NTFS", "exFAT"])}${sel("Tamanho do cluster", [iso ? "4096 bytes (Padrão)" : "16 kilobytes (Padrão)"])}</div><button type="button" class="rf-adv" data-rf="advF">${v.advF ? "⌃ Ocultar" : "⌄ Mostrar"} opções avançadas de formatação</button>${v.advF ? `<div class="rf-advbox"><label><input type="checkbox" checked />Formatação rápida</label><label><input type="checkbox" checked />Criar rótulo estendido e arquivos de ícone</label><label><input type="checkbox" />Verificar blocos defeituosos</label></div>` : ""}<h3 class="rf-sec">Status</h3><div class="rf-status ${v.done ? "is-done" : ""}"><i style="width:${v.running || v.done ? v.progress : 0}%"></i><span>${safe(v.status)}</span></div><footer class="rf-foot"><div class="rf-icons"><button type="button" data-rf="lang" title="Idioma">${ic("globe")}</button><button type="button" data-rf="about" title="Sobre">${ic("info")}</button><button type="button" data-rf="settings" title="Configurações">${ic("settings")}</button><button type="button" data-rf="log" title="Registro">${ic("document_text")}</button></div><div class="rf-btns"><button type="button" data-rf="start" ${!iso || v.running ? "disabled" : ""}>INICIAR</button><button type="button" data-rf="close" ${v.running ? "" : ""}>${v.running ? "CANCELAR" : "FECHAR"}</button></div></footer><p class="rf-count">${v.running ? "Copiando arquivos ISO..." : "1 dispositivo encontrado"}</p></section>`;
      if (!d.policyAsked && !record.rfAsked) {
        record.rfAsked = true;
        const layer = P.modal(record, `<section class="rf-dlg"><header>Política de atualização do Rufus</header><div><span class="rf-q">${ic("question_circle")}</span><p>Deseja permitir que o Rufus verifique on-line se há atualizações do aplicativo?</p></div><p class="rf-small">A verificação envia só o número da versão. Nenhum dado pessoal é coletado.</p><footer><button type="button" data-rf-pol="yes">Sim</button><button type="button" data-rf-pol="no">Não</button></footer></section>`);
        layer.addEventListener("click", (e) => { if (!e.target.closest("[data-rf-pol]")) return; d.policyAsked = true; P.save(); P.closeModal(record); });
      }
    },
    click(record, event, d) {
      const v = record.rf, act = event.target.closest("[data-rf]")?.dataset.rf;
      if (!act) return;
      if (act === "select") { P.fileDialog(record, { title: "Abrir", folder: FS().roots.downloads, accept: ["iso", "img", "vhd"], types: [["Imagem ISO (*.iso)", "iso"]], onPick: (it) => { v.iso = it.id; v.done = false; v.status = "PRONTO"; emit("progs:rufus-iso", { name: it.name }); P.rerender(record); } }); return; }
      if (act === "download") { O.ui.notify("Rufus", "O Rufus pode baixar a ISO do Windows direto da Microsoft. Nesta trilha, a ISO já está em Downloads.", "info", 5200); return; }
      if (act === "advD" || act === "advF") { v[act] = !v[act]; P.rerender(record); return; }
      if (act === "close") { if (v.running) { O.ui.notify("Rufus", "Espere terminar: cancelar agora deixaria o pendrive inutilizável.", "warning"); return; } O.shell.closeApp("rufus"); return; }
      if (act === "start") return wue(record, d);
      if (act === "about") { O.ui.notify("Rufus 4.15", "© 2011-2026 Pete Batard · Software livre (GPLv3)", "info", 5200); return; }
      if (act === "save") { O.ui.notify("Rufus", "Salva uma cópia (imagem) do pendrive. Não é usado nesta trilha.", "info"); return; }
      O.ui.notify("Rufus", { lang: "Idioma: Português (Brasil).", settings: "Configurações de atualização do Rufus.", log: "O registro mostra o que o Rufus fez, passo a passo." }[act] || "Rufus", "info");
    },
  });
  function wue(record, d) {
    const layer = P.modal(record, `<section class="rf-dlg is-wue"><header>Experiência do Usuário do Windows</header><p>Personalizar a instalação do Windows?</p>${WUE.map(([id, label, on]) => `<label><input type="checkbox" data-rf-w="${id}" ${on ? "checked" : ""} />${safe(label)}${id === "local" ? ` <input class="rf-user" value="${safe(user())}" />` : ""}</label>`).join("")}<footer><button type="button" data-rf-x="ok">OK</button><button type="button" data-rf-x="cancel">Cancelar</button></footer></section>`);
    layer.addEventListener("click", (e) => {
      const a = e.target.closest("[data-rf-x]")?.dataset.rfX;
      if (!a) return;
      const opts = Object.fromEntries([...layer.querySelectorAll("[data-rf-w]")].map((c) => [c.dataset.rfW, c.checked]));
      P.closeModal(record);
      if (a !== "ok") return;
      emit("progs:rufus-wue", opts);
      const warn = P.modal(record, `<section class="rf-dlg is-warn"><header>Rufus</header><div><span class="rf-q is-warn">${ic("warning")}</span><p>AVISO: TODOS OS DADOS NO DISPOSITIVO '${DEVICE}' SERÃO DESTRUÍDOS.<br />Para continuar com esta operação, clique em OK. Para sair, clique em CANCELAR.</p></div><footer><button type="button" data-rf-y="ok">OK</button><button type="button" data-rf-y="cancel">Cancelar</button></footer></section>`);
      warn.addEventListener("click", (e2) => {
        const b = e2.target.closest("[data-rf-y]")?.dataset.rfY;
        if (!b) return;
        P.closeModal(record);
        if (b === "ok") burn(record, d);
      });
    });
  }
  function burn(record, d) {
    const v = record.rf;
    v.running = true; v.progress = 0; v.done = false;
    emit("progs:rufus-start", {});
    global.clearInterval(record.rfTimer);
    record.rfTimer = global.setInterval(() => {
      if (!record.element?.isConnected) return global.clearInterval(record.rfTimer);
      v.progress = Math.min(100, v.progress + 2.2);
      v.status = v.progress < 6 ? "Formatando (NTFS)..." : v.progress < 12 ? "Criando sistema de arquivos..." : v.progress < 97 ? `Copiando arquivos ISO: ${(((v.progress - 12) / 85) * 100).toFixed(1).replace(".", ",")}%` : "Finalizando, por favor aguarde...";
      if (v.progress >= 100) { global.clearInterval(record.rfTimer); v.running = false; v.done = true; v.status = "PRONTO"; d.made += 1; P.save(); emit("progs:rufus-done", { device: DEVICE }); O.ui.notify("Rufus", "Pendrive de instalação do Windows 11 pronto!", "success", 5200); }
      P.rerender(record);
    }, 130);
    P.rerender(record);
  }

  // =====================================================================================
  // Revo Uninstaller Free 2.7.0
  // =====================================================================================
  const BLOAT = [
    { id: "vertex-games", name: "Vertex Jogos Grátis", size: "412,6 MB", version: "3.4.1", type: "32 bits", date: "02/02/2026", company: "Vertex Entretenimento", reg: ["HKCU\\Software\\Vertex\\Jogos Gratis", "HKLM\\SOFTWARE\\WOW6432Node\\Vertex\\VertexGames", "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Run\\VertexGamesUpdater"], files: ["C:\\Program Files (x86)\\Vertex Games", "C:\\Users\\Aluno\\AppData\\Local\\VertexGames\\cache", "C:\\ProgramData\\VertexGames\\anuncios"] },
    { id: "vertex-offers", name: "Vertex Central de Ofertas", size: "96,3 MB", version: "1.9.0", type: "32 bits", date: "02/02/2026", company: "Vertex", reg: ["HKCU\\Software\\Vertex\\Ofertas", "HKLM\\SOFTWARE\\WOW6432Node\\Vertex\\Ofertas"], files: ["C:\\Program Files (x86)\\Vertex\\Ofertas"] },
    { id: "searchbar", name: "Barra Busca Fácil", size: "18,4 MB", version: "6.2.0", type: "32 bits", date: "02/02/2026", company: "Busca Fácil Ltda.", reg: ["HKCU\\Software\\BuscaFacil", "HKCU\\Software\\Microsoft\\Internet Explorer\\SearchScopes\\BuscaFacil"], files: ["C:\\Users\\Aluno\\AppData\\Roaming\\BuscaFacil"] },
  ];
  const REVO_TOOLS = ["Desinstalador", "Gerenciador de Inicialização Automática", "Ferramentas do Windows", "Limpador de Lixo", "Limpador de Navegadores", "Limpador do Microsoft Office", "Limpador do Windows", "Eliminador de Evidências", "Exclusão Irrecuperável"];
  function revoList(d) {
    const soft = O.software.getInstalledPrograms().map((p) => ({ id: p.id, name: p.name, size: p.size, version: p.version, type: "64 bits", date: p.installDate || fmtDate(), company: p.publisher, icon: p.icon, real: true }));
    const bloat = BLOAT.filter((b) => !d.removed.includes(b.id)).map((b) => ({ ...b, icon: "assets/progs/files/bloat.svg" }));
    const extras = (d.extras || []).filter((n) => !d.removed.includes(n)).map((n) => ({ id: n, name: n, size: "64,0 MB", version: "1.0", type: "32 bits", date: fmtDate(), company: "Parceiro", icon: "assets/progs/files/partner.svg", reg: [`HKCU\\Software\\${n.split(" ")[0]}`], files: [`C:\\Program Files (x86)\\${n}`] }));
    return [...bloat, ...extras, ...soft].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }
  P.register("revo", {
    initial: () => ({ removed: [], extras: [] }),
    render(record, d) {
      const v = record.rv || (record.rv = { tool: 0, view: "details", sel: null, q: "" });
      record.title.textContent = "Revo Uninstaller 2.7.0";
      const list = revoList(d).filter((p) => !v.q || p.name.toLowerCase().includes(v.q.toLowerCase()));
      const rb = (id, label, icon, extra = "") => `<button type="button" data-rv="${id}" ${extra}>${ic(icon, "is-big")}<span>${label}</span></button>`;
      const main = v.tool === 0
        ? `<div class="rv-search"><span>${list.length} aplicativos</span><label>Procurar<input data-rv-q value="${safe(v.q)}" autocomplete="off" /></label></div><div class="rv-grid ${v.view === "icons" ? "is-icons" : ""}">${v.view === "icons" ? list.map((p) => `<button type="button" class="rv-tile${v.sel === p.id ? " is-sel" : ""}" data-rv-sel="${safe(p.id)}"><img src="${p.icon}" alt="" /><span>${safe(p.name)}</span></button>`).join("") : `<div class="rv-head"><span>Aplicativo</span><span>Tamanho</span><span>Versão</span><span>Tipo</span><span>Data de instalação</span><span>Empresa</span></div>${list.map((p) => `<button type="button" class="rv-row${v.sel === p.id ? " is-sel" : ""}" data-rv-sel="${safe(p.id)}"><span><img src="${p.icon}" alt="" />${safe(p.name)}</span><span>${safe(p.size)}</span><span>${safe(p.version)}</span><span>${p.type}</span><span>${safe(p.date)}</span><span>${safe(p.company)}</span></button>`).join("")}`}</div>`
        : `<div class="rv-tool-page"><h2>${REVO_TOOLS[v.tool]}</h2><p>Ferramenta do Revo Uninstaller Free. Nesta trilha, use o Desinstalador para remover os programas pré-instalados.</p></div>`;
      record.content.innerHTML = `<section class="rv-app"><header class="rv-ribbon"><div class="rv-group">${rb("uninstall", "Desinstalar", "delete", v.sel ? "" : "disabled")}${rb("refresh", "Atualizar", "arrow_sync")}${rb("view", "Exibir", "grid")}${rb("find", "Procurar", "search")}</div><div class="rv-group">${rb("hunter", "Modo Caçador", "target")}${rb("options", "Opções", "settings")}${rb("help", "Ajuda", "question_circle")}</div><button type="button" class="rv-pro" data-rv="pro">${ic("diamond")}Revo Uninstaller Pro</button></header><div class="rv-body"><aside class="rv-tools"><h3>Ferramentas</h3>${REVO_TOOLS.map((t, i) => `<button type="button" data-rv-tool="${i}" class="${v.tool === i ? "is-on" : ""}">${ic(["delete", "rocket", "wrench", "broom", "globe", "document", "window", "eye_off", "shield"][i])}<span>${t}</span></button>`).join("")}</aside><main class="rv-main">${main}</main></div><footer class="rv-status">Instalações: ${revoList(d).length}</footer></section>`;
    },
    input(record, event) { if (event.target.matches("[data-rv-q]")) { record.rv.q = event.target.value; const pos = event.target.selectionStart; P.rerender(record); const inp = record.content.querySelector("[data-rv-q]"); inp.focus(); inp.setSelectionRange(pos, pos); } },
    click(record, event, d) {
      const v = record.rv;
      const sel = event.target.closest("[data-rv-sel]")?.dataset.rvSel;
      if (sel) { v.sel = sel; P.rerender(record); return; }
      const tool = event.target.closest("[data-rv-tool]")?.dataset.rvTool;
      if (tool != null) { v.tool = Number(tool); P.rerender(record); return; }
      const act = event.target.closest("[data-rv]")?.dataset.rv;
      if (!act) return;
      if (act === "uninstall") { const p = revoList(d).find((x) => x.id === v.sel); if (p) uninstallFlow(record, d, p); return; }
      if (act === "view") { v.view = v.view === "icons" ? "details" : "icons"; P.rerender(record); return; }
      if (act === "refresh") { P.rerender(record); return; }
      if (act === "find") { record.content.querySelector("[data-rv-q]")?.focus(); return; }
      O.ui.notify("Revo Uninstaller", { hunter: "O Modo Caçador mostra uma mira: arraste até a janela de um programa para desinstalá-lo.", options: "Opções do Revo: idioma, aparência e pastas.", help: "Selecione um programa e clique em Desinstalar.", pro: "A versão Pro é paga. A Free procura as sobras depois de desinstalar." }[act] || "Revo", "info", 5200);
    },
    dblclick(record, event, d) { const sel = event.target.closest("[data-rv-sel]")?.dataset.rvSel; if (sel) { const p = revoList(d).find((x) => x.id === sel); if (p) uninstallFlow(record, d, p); } },
  });
  function uninstallFlow(record, d, prog) {
    emit("progs:revo-uninstall-start", { id: prog.id, name: prog.name });
    const step1 = P.modal(record, `<section class="rv-dlg"><header>Revo Uninstaller</header><div class="rv-q"><img src="${prog.icon}" alt="" /><p>Tem certeza de que deseja desinstalar <b>${safe(prog.name)}</b>?</p></div><label><input type="checkbox" checked data-rv-restore />Criar um ponto de restauração do sistema antes da desinstalação</label><footer><button type="button" class="is-primary" data-rv-a="yes">Continuar</button><button type="button" data-rv-a="no">Cancelar</button></footer></section>`);
    step1.addEventListener("click", (e) => {
      const a = e.target.closest("[data-rv-a]")?.dataset.rvA;
      if (!a) return;
      const restore = step1.querySelector("[data-rv-restore]").checked;
      P.closeModal(record);
      if (a !== "yes") return;
      const run = P.modal(record, `<section class="rv-dlg is-wide"><header>Desinstalar ${safe(prog.name)}</header><ol class="rv-steps"><li class="is-run" data-rv-s="0">${restore ? "Criando um ponto de restauração do sistema..." : "Ponto de restauração ignorado"}</li><li data-rv-s="1">Executando o desinstalador interno do aplicativo...</li></ol><div class="rv-bar"><i></i></div></section>`);
      later(() => {
        run.querySelector('[data-rv-s="0"]').className = "is-ok";
        run.querySelector('[data-rv-s="1"]').className = "is-run";
        run.querySelector(".rv-bar i").style.width = "55%";
        later(() => {
          // o desinstalador do próprio programa
          const own = P.modal(record, `<section class="rv-dlg is-own"><header>Desinstalação de ${safe(prog.name)}</header><div class="rv-q"><img src="${prog.icon}" alt="" /><p>Deseja remover completamente o ${safe(prog.name)} e todos os seus componentes?</p></div><footer><button type="button" class="is-primary" data-rv-o="yes">Sim</button><button type="button" data-rv-o="no">Não</button></footer></section>`);
          own.addEventListener("click", (e2) => {
            const o = e2.target.closest("[data-rv-o]")?.dataset.rvO;
            if (!o) return;
            P.closeModal(record);
            if (o !== "yes") return;
            if (prog.real) O.software.uninstall(prog.id, { elevated: true });
            else { d.removed.push(prog.id); P.save(); }
            emit("progs:revo-uninstalled", { id: prog.id, name: prog.name, bloat: !prog.real });
            record.rv.sel = null;
            P.rerender(record);
            leftovers(record, d, prog);
          });
        }, 900);
      }, restore ? 1300 : 300);
    });
  }
  function leftovers(record, d, prog) {
    const reg = prog.reg || [`HKCU\\Software\\${prog.company || prog.name}`, `HKLM\\SOFTWARE\\${prog.name}`];
    const files = prog.files || [`C:\\Program Files\\${prog.name}`, `C:\\Users\\${user()}\\AppData\\Roaming\\${prog.name}`];
    const scan = P.modal(record, `<section class="rv-dlg is-wide"><header>Desinstalar ${safe(prog.name)}</header><p>A desinstalação interna terminou. Agora o Revo procura as sobras no registro e nas pastas.</p><fieldset><legend>Modos de escaneamento</legend><label><input type="radio" name="rvm" />Seguro</label><label><input type="radio" name="rvm" checked />Moderado</label><label><input type="radio" name="rvm" />Avançado</label></fieldset><footer><button type="button" class="is-primary" data-rv-sc="scan">Escanear</button><button type="button" data-rv-sc="skip">Concluir sem escanear</button></footer></section>`);
    scan.addEventListener("click", (e) => {
      const a = e.target.closest("[data-rv-sc]")?.dataset.rvSc;
      if (!a) return;
      if (a === "skip") { P.closeModal(record); emit("progs:revo-leftovers", { name: prog.name, registry: false, files: false, skipped: true }); O.ui.notify("Revo Uninstaller", "Sem escanear, as sobras continuam no computador.", "warning"); return; }
      scan.innerHTML = `<section class="rv-dlg is-wide"><header>Escaneando...</header><p>Procurando itens de registro e arquivos restantes...</p><div class="rv-bar"><i style="width:100%"></i></div></section>`;
      later(() => {
        let stage = "reg", regDone = false;
        const draw = () => {
          const items = stage === "reg" ? reg : files;
          scan.innerHTML = `<section class="rv-dlg is-wide is-left"><header>${stage === "reg" ? "Itens de registro restantes encontrados" : "Arquivos e pastas restantes encontrados"}</header><p>${stage === "reg" ? "Os itens em negrito são seguros para excluir. Selecione e clique em Excluir." : "Selecione os arquivos e pastas que sobraram e clique em Excluir."}</p><div class="rv-tree">${stage === "reg" ? `<div class="rv-node">${ic("desktop")}Meu Computador</div>` : ""}${items.map((it) => `<label class="rv-leaf"><input type="checkbox" data-rv-item /><b>${safe(it)}</b></label>`).join("")}</div><footer><button type="button" data-rv-l="all">Selecionar tudo</button><button type="button" data-rv-l="none">Desmarcar tudo</button><button type="button" class="is-primary" data-rv-l="delete">Excluir</button><button type="button" data-rv-l="next">${stage === "reg" ? "Avançar" : "Concluir"}</button></footer></section>`;
        };
        draw();
        scan.onclick = (e2) => {
          const l = e2.target.closest("[data-rv-l]")?.dataset.rvL;
          if (!l) return;
          const boxes = [...scan.querySelectorAll("[data-rv-item]")];
          if (l === "all" || l === "none") { boxes.forEach((b) => { b.checked = l === "all"; }); return; }
          if (l === "delete") {
            if (!boxes.some((b) => b.checked)) { O.ui.notify("Revo Uninstaller", "Selecione os itens primeiro (Selecionar tudo).", "info"); return; }
            O.ui.confirm({ title: "Revo Uninstaller", message: `Tem certeza de que deseja excluir permanentemente ${stage === "reg" ? "as entradas de registro" : "os arquivos e pastas"} selecionados?`, confirmLabel: "Sim", cancelLabel: "Não" }).then((ok) => {
              if (!ok) return;
              if (stage === "reg") { regDone = boxes.every((b) => b.checked); stage = "files"; draw(); }
              else { P.closeModal(record); emit("progs:revo-leftovers", { name: prog.name, id: prog.id, registry: regDone, files: boxes.every((b) => b.checked) }); O.ui.notify("Revo Uninstaller", `${prog.name} foi removido por completo, com as sobras.`, "success", 5200); }
            });
            return;
          }
          if (l === "next") { if (stage === "reg") { stage = "files"; draw(); } else { P.closeModal(record); emit("progs:revo-leftovers", { name: prog.name, id: prog.id, registry: regDone, files: false }); } }
        };
      }, 1400);
    });
  }

  // =====================================================================================
  // Zoom Workplace
  // =====================================================================================
  const MEETING_ID = "845 6213 9047", MEETING_PASS = "aula2026";
  const PEOPLE = [["Prof. Fernando", "#2d8cff", true], ["Ana Clara", "#e6688f"], ["Bruno", "#41b883"], ["Davi", "#f5a623"], ["Júlia", "#9b59b6"], ["Lucas", "#1abc9c"], ["Maria Eduarda", "#e74c3c"]];
  P.register("zoom", {
    initial: () => ({ name: "", meetings: 0 }),
    render(record, d) {
      const v = record.zm || (record.zm = { view: "start", mic: false, cam: false, hand: false, chatOpen: false, partOpen: false, chat: [], step: 0 });
      record.title.textContent = v.view === "meeting" ? "Zoom Reunião" : "Zoom Workplace";
      record.element.classList.toggle("is-dark-title", v.view === "meeting");
      if (v.view !== "meeting") {
        record.content.innerHTML = `<section class="zm-start"><div class="zm-brand"><span class="zm-word">zoom</span><span class="zm-wp">Workplace</span></div><div class="zm-btns"><button type="button" class="zm-blue" data-zm="join">Ingressar em uma reunião</button><button type="button" class="zm-gray" data-zm="signin">Entrar</button></div><button type="button" class="zm-link" data-zm="signup">Inscreva-se gratuitamente</button><footer><span>Versão: 6.6.5 (64 bits)</span><button type="button" class="zm-link" data-zm="lang">Português ▾</button></footer></section>`;
        return;
      }
      const me = d.name || user();
      const tiles = [...PEOPLE.map(([n, c, cam]) => ({ n, c, cam, mic: n === "Prof. Fernando" })), { n: `${me} (você)`, c: "#555", cam: v.cam, mic: v.mic, me: true }];
      record.content.innerHTML = `<section class="zm-meet"><header class="zm-mtop"><button type="button" class="zm-info" data-zm="info">${ic("shield_checkmark")}<span></span></button><span class="zm-mtitle">Aula de Informática — 2º Técnico</span><button type="button" class="zm-view">${ic("grid")}Exibir</button></header><div class="zm-stage"><div class="zm-grid">${tiles.map((t) => `<div class="zm-tile ${t.cam ? "is-cam" : ""} ${t.me && v.hand ? "is-hand" : ""} ${t.n === "Prof. Fernando" ? "is-speaking" : ""}" style="--c:${t.c}">${t.cam ? `<div class="zm-face"><span></span><i></i></div>` : `<span class="zm-name-big">${safe(t.n.replace(" (você)", ""))}</span>`}<span class="zm-label">${t.mic ? "" : ic("mic_off", "zm-muted")}${safe(t.n)}</span>${t.me && v.hand ? `<span class="zm-handic">✋</span>` : ""}</div>`).join("")}</div>${v.chatOpen ? `<aside class="zm-panel"><header>Chat da reunião<button type="button" data-zm="chat" aria-label="Fechar">✕</button></header><div class="zm-msgs">${v.chat.map((m) => `<p class="${m.me ? "is-me" : ""}"><b>${safe(m.from)}</b>${safe(m.t)}</p>`).join("")}</div><form data-zm-chat><input name="m" placeholder="Mensagem para todos" autocomplete="off" aria-label="Mensagem para todos" /><button type="submit" aria-label="Enviar">${ic("send")}</button></form></aside>` : v.partOpen ? `<aside class="zm-panel"><header>Participantes (${tiles.length})<button type="button" data-zm="part" aria-label="Fechar">✕</button></header><div class="zm-plist">${tiles.map((t) => `<p><span class="zm-av" style="--c:${t.c}">${safe(t.n[0])}</span>${safe(t.n)}${t.n === "Prof. Fernando" ? " (Anfitrião)" : ""}<i>${ic(t.mic ? "mic" : "mic_off")}${ic(t.cam ? "video" : "video_off")}</i></p>`).join("")}</div></aside>` : ""}</div><footer class="zm-bar"><div class="zm-left"><button type="button" data-zm="mic" class="${v.mic ? "" : "is-off"}">${ic(v.mic ? "mic" : "mic_off")}<span>${v.mic ? "Desativar áudio" : "Ativar áudio"}</span></button><button type="button" data-zm="cam" class="${v.cam ? "" : "is-off"}">${ic(v.cam ? "video" : "video_off")}<span>${v.cam ? "Parar vídeo" : "Iniciar vídeo"}</span></button></div><div class="zm-mid"><button type="button" data-zm="part">${ic("people")}<span>Participantes</span><b>${tiles.length}</b></button><button type="button" data-zm="chat">${ic("chat")}<span>Chat</span>${v.unread ? `<b class="is-red">${v.unread}</b>` : ""}</button><button type="button" data-zm="react">${ic("emoji")}<span>Reagir</span></button><button type="button" data-zm="share" class="is-green">${ic("share_screen_start")}<span>Compartilhar</span></button><button type="button" data-zm="more">${ic("more_horizontal")}<span>Mais</span></button></div><div class="zm-right"><button type="button" class="zm-leave" data-zm="leave">Sair</button></div>${v.reactOpen ? `<div class="zm-react"><div>${["👏", "👍", "❤️", "😂", "😮", "🎉"].map((e) => `<button type="button" data-zm-emoji="${e}">${e}</button>`).join("")}</div><button type="button" class="zm-hand" data-zm="hand">✋ ${v.hand ? "Abaixar a mão" : "Levantar a mão"}</button></div>` : ""}</footer>${v.toast ? `<div class="zm-toast">${safe(v.toast)}</div>` : ""}</section>`;
      const box = record.content.querySelector(".zm-msgs"); if (box) box.scrollTop = box.scrollHeight;
    },
    click(record, event, d) {
      const v = record.zm, act = event.target.closest("[data-zm]")?.dataset.zm, emoji = event.target.closest("[data-zm-emoji]")?.dataset.zmEmoji;
      if (emoji) { v.reactOpen = false; v.toast = `Você reagiu com ${emoji}`; later(() => { v.toast = null; P.rerender(record); }, 1800); P.rerender(record); return; }
      if (!act) return;
      if (act === "join") return joinDialog(record, d);
      if (act === "signin" || act === "signup") { O.ui.notify("Zoom", "Não precisa de conta para entrar em uma aula: use Ingressar em uma reunião.", "info"); return; }
      if (act === "mic") { v.mic = !v.mic; emit("progs:zoom-mic", { on: v.mic }); profFlow(record, "mic"); }
      if (act === "cam") { v.cam = !v.cam; emit("progs:zoom-video", { on: v.cam }); }
      if (act === "chat") { v.chatOpen = !v.chatOpen; v.partOpen = false; v.unread = 0; }
      if (act === "part") { v.partOpen = !v.partOpen; v.chatOpen = false; }
      if (act === "react") v.reactOpen = !v.reactOpen;
      if (act === "hand") { v.hand = !v.hand; v.reactOpen = false; emit("progs:zoom-hand", { up: v.hand }); if (v.hand) profFlow(record, "hand"); }
      if (act === "share") { O.ui.notify("Compartilhar tela", "O anfitrião desativou o compartilhamento dos participantes.", "info"); return; }
      if (act === "more" || act === "info") { O.ui.notify("Zoom", `ID da reunião: ${MEETING_ID} · Anfitrião: Prof. Fernando`, "info"); return; }
      if (act === "leave") {
        const layer = P.modal(record, `<section class="zm-dlg"><p>Tem certeza de que deseja sair da reunião?</p><footer><button type="button" class="zm-red" data-zm-l="yes">Sair da reunião</button><button type="button" data-zm-l="no">Cancelar</button></footer></section>`);
        layer.addEventListener("click", (e) => { const a = e.target.closest("[data-zm-l]")?.dataset.zmL; if (!a) return; P.closeModal(record); if (a === "yes") { global.clearTimeout(record.zmProf); record.zm = { view: "start", mic: false, cam: false, hand: false, chat: [], step: 0 }; record.element.classList.remove("is-maximized"); Object.assign(record.element.style, { width: "", height: "" }); d.meetings += 1; P.save(); emit("progs:zoom-leave", {}); P.rerender(record); } });
        return;
      }
      P.rerender(record);
    },
    submit(record, event) {
      if (!event.target.matches("[data-zm-chat]")) return;
      const v = record.zm, t = String(new FormData(event.target).get("m") || "").trim();
      if (!t) return;
      v.chat.push({ from: "Você para Todos", t, me: true });
      emit("progs:zoom-chat", { text: t });
      if (/presente/i.test(t)) profFlow(record, "chat");
      P.rerender(record);
      record.content.querySelector("[data-zm-chat] input")?.focus();
    },
  });
  function profSay(record, text, ms = 1400) {
    record.zmProf = later(() => {
      const v = record.zm;
      if (!record.element?.isConnected || v.view !== "meeting") return;
      v.chat.push({ from: "Prof. Fernando para Todos", t: text });
      if (!v.chatOpen) v.unread = (v.unread || 0) + 1;
      v.toast = `Prof. Fernando: ${text}`;
      later(() => { if (record.zm === v) { v.toast = null; P.rerender(record); } }, 3600);
      P.rerender(record);
    }, ms);
  }
  function profFlow(record, what) {
    const v = record.zm;
    if (what === "chat" && v.step === 0) { v.step = 1; profSay(record, "Ótimo! Agora levante a mão: clique em Reagir › Levantar a mão."); }
    if (what === "hand" && v.step === 1) { v.step = 2; profSay(record, "Pode falar! Ative o seu áudio (botão Ativar áudio)."); }
    if (what === "mic" && v.step === 2 && v.mic) { v.step = 3; profSay(record, "Perfeito, te ouvi! A aula de hoje acabou. Podem sair da reunião."); }
  }
  function joinDialog(record, d) {
    const layer = P.modal(record, `<form class="zm-dlg is-join" data-zm-join><h2>Ingressar na reunião</h2><label class="zm-in"><input name="id" placeholder="ID da reunião ou nome do link pessoal" autocomplete="off" /></label><label class="zm-in"><input name="name" value="${safe(d.name || user())}" placeholder="Seu nome" /></label><label><input type="checkbox" checked />Lembrar meu nome para reuniões futuras</label><label><input type="checkbox" />Não conectar ao áudio</label><label><input type="checkbox" checked />Desligar meu vídeo</label><p class="zm-small">Ao clicar em "Ingressar", você concorda com os Termos de Serviço e a Política de Privacidade.</p><footer><button type="submit" class="zm-blue">Ingressar</button><button type="button" data-zm-j="cancel">Cancelar</button></footer></form>`);
    layer.querySelector("[name=id]").focus();
    layer.addEventListener("click", (e) => { if (e.target.closest("[data-zm-j=cancel]")) P.closeModal(record); });
    layer.addEventListener("submit", (e) => {
      e.preventDefault(); e.stopPropagation();
      const fd = new FormData(e.target), id = String(fd.get("id") || "").replace(/\D/g, ""), name = String(fd.get("name") || "").trim() || user();
      if (id !== MEETING_ID.replace(/\D/g, "")) { O.ui.notify("Zoom", "Este ID de reunião não é válido. Confira o número que o professor passou.", "warning"); emit("progs:zoom-join", { ok: false, reason: "id" }); return; }
      d.name = name; P.save();
      layer.innerHTML = `<form class="zm-dlg is-join" data-zm-pass><h2>Insira a senha da reunião</h2><label class="zm-in"><input name="p" type="password" placeholder="Senha da reunião" autocomplete="off" /></label><footer><button type="submit" class="zm-blue">Ingressar na reunião</button><button type="button" data-zm-j="cancel">Cancelar</button></footer></form>`;
      layer.querySelector("[name=p]").focus();
      layer.onsubmit = (e2) => {
        e2.preventDefault(); e2.stopPropagation();
        if (String(new FormData(e2.target).get("p")) !== MEETING_PASS) { O.ui.notify("Zoom", "Senha incorreta. Tente novamente.", "warning"); emit("progs:zoom-join", { ok: false, reason: "pass" }); return; }
        layer.innerHTML = `<section class="zm-dlg is-wait"><div class="zm-brand is-small"><span class="zm-word">zoom</span></div><h2>Aguarde. O anfitrião da reunião permitirá sua entrada em breve.</h2><p>Aula de Informática — 2º Técnico</p><i class="zm-spin"></i></section>`;
        later(() => {
          P.closeModal(record);
          const v = record.zm;
          v.view = "meeting"; v.chat = []; v.step = 0; v.mic = false; v.cam = false; v.hand = false; v.chatOpen = false;
          if (!O.progTrailApp?.fitBeside?.("zoom", { fill: true })) record.element.classList.add("is-maximized");
          emit("progs:zoom-join", { ok: true, name });
          P.rerender(record);
          profSay(record, "Bom dia, turma! Quem chegou, escreva Presente no chat 🙂", 1600);
        }, 2200);
      };
    });
  }

  // =====================================================================================
  // OBS Studio 33.0.1
  // =====================================================================================
  const OBS_TYPES = [["audio-in", "Captura de entrada de áudio", "microphone"], ["audio-out", "Captura de saída de áudio", "windowaudio"], ["window", "Captura de janela", "window"], ["game", "Captura de jogo", "gamepad"], ["display", "Captura de tela", "default"], ["scene", "Cena", "scene"], ["color", "Fonte de cor", "brush"], ["media", "Fonte de mídia", "media"], ["image", "Imagem", "image"], ["browser", "Navegador", "globe"], ["slides", "Apresentação de imagens", "slideshow"], ["text", "Texto (GDI+)", "text"], ["camera", "Dispositivo de captura de vídeo", "camera"]];
  const OI = (n) => `<img class="ob-i" src="assets/progs/obs/${n}.svg" alt="" />`;
  const pad = (n) => String(n).padStart(2, "0");
  const hms = (s) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  P.register("obs", {
    initial: () => ({ wizard: false, sources: [], recordings: 0 }),
    render(record, d) {
      const v = record.ob || (record.ob = { sel: null, rec: false, recStart: 0, add: false });
      record.title.textContent = "OBS 33.0.1 - Perfil: Sem título - Cenas: Sem título";
      const menus = [{ id: "file", label: "<u>A</u>rquivo", items: [{ id: "x", label: "Mostrar gravações" }, { id: "x", label: "Remux de gravações" }, { sep: true }, { id: "settings", label: "Configurações" }, { id: "x", label: "Mostrar pasta de configurações" }, { sep: true }, { id: "exit", label: "Sair" }] }, { id: "edit", label: "<u>E</u>ditar", items: [{ id: "x", label: "Desfazer", key: "Ctrl+Z" }, { id: "x", label: "Refazer", key: "Ctrl+Y" }, { sep: true }, { id: "x", label: "Copiar", key: "Ctrl+C" }, { id: "x", label: "Colar (referência)", key: "Ctrl+V" }, { sep: true }, { id: "x", label: "Transformar" }] }, { id: "view", label: "E<u>x</u>ibir", items: [{ id: "x", label: "Tela cheia" }, { id: "x", label: "Barra de status", check: true }] }, { id: "docks", label: "<u>D</u>ocks", items: [{ id: "x", label: "Redefinir interface" }, { id: "x", label: "Bloquear docks" }] }, { id: "profile", label: "<u>P</u>erfil", items: [{ id: "x", label: "Novo" }] }, { id: "coll", label: "<u>C</u>oleção de cenas", items: [{ id: "x", label: "Novo" }] }, { id: "tools", label: "<u>F</u>erramentas", items: [{ id: "wizard", label: "Assistente de configuração automática" }, { id: "x", label: "Captions" }] }, { id: "help", label: "<u>A</u>juda", items: [{ id: "x", label: "Portal de ajuda" }, { id: "x", label: "Visitar o site" }, { sep: true }, { id: "about", label: "Sobre" }] }];
      const srcs = d.sources, display = srcs.find((s) => s.type === "display" && s.visible), cam = srcs.find((s) => s.type === "camera" && s.visible), txt = srcs.filter((s) => s.type === "text" && s.visible);
      const recSec = v.rec ? Math.floor((Date.now() - v.recStart) / 1000) : 0;
      const dock = (title, body, foot = "") => `<section class="ob-dock"><header>${title}</header><div class="ob-dock-body">${body}</div>${foot ? `<footer>${foot}</footer>` : ""}</section>`;
      const tools = (prefix) => `<button type="button" data-ob="${prefix}-add" title="Adicionar">${OI("plus")}</button><button type="button" data-ob="${prefix}-del" title="Remover">${OI("trash")}</button><button type="button" data-ob="${prefix}-props" title="Propriedades">${OI("cogs")}</button><span></span><button type="button" data-ob="${prefix}-up" title="Mover para cima">${OI("up")}</button><button type="button" data-ob="${prefix}-down" title="Mover para baixo">${OI("down")}</button>`;
      const meter = (name, db) => `<div class="ob-ch"><div class="ob-ch-top"><span>${name}</span><b>${db} dB</b></div><div class="ob-meter"><i style="width:${v.rec || display ? 40 + Math.random() * 35 : 8 + Math.random() * 10}%"></i></div><input type="range" value="100" aria-label="Volume ${name}" /><div class="ob-ch-btns"><button type="button" aria-label="Mudo">${OI("mute")}</button><button type="button" aria-label="Opções">${OI("dots-vert")}</button></div></div>`;
      record.content.innerHTML = `<section class="ob-app">${P.menubar(record, menus, "is-dark")}<div class="ob-preview"><div class="ob-canvas">${display ? `<div class="ob-screen ${v.sel === display.id ? "is-sel" : ""}" style="background-image:url(${O.shell?.getWallpaper ? ["bg.png", "bg2.jpg", "bg3.jpg", "bg4.jpg", "bg5.jpg", "bg6.jpg", "bg7.jpg"][Number(O.shell.getWallpaper()) - 1] || "bg.png" : "bg.png"})"><div class="ob-fakeicons"><i></i><i></i><i></i><i></i></div><div class="ob-faketask"><i></i><i></i><i></i><i></i><i></i></div></div>` : ""}${cam ? `<div class="ob-cam ${v.sel === cam.id ? "is-sel" : ""}"><span></span></div>` : ""}${txt.map((t) => `<div class="ob-text">${safe(t.name)}</div>`).join("")}</div></div><div class="ob-docks">${dock("Cenas", `<div class="ob-list"><button type="button" class="is-sel">Cena</button></div>`, tools("scene"))}${dock("Fontes", srcs.length ? `<div class="ob-list">${srcs.map((s) => `<button type="button" class="${v.sel === s.id ? "is-sel" : ""}" data-ob-sel="${s.id}">${OI(`src-${OBS_TYPES.find((t) => t[0] === s.type)?.[2] || "default"}`)}<span>${safe(s.name)}</span><i data-ob-eye="${s.id}">${OI(s.visible ? "visible" : "invisible")}</i><i>${OI("unlocked")}</i></button>`).join("")}</div>` : `<div class="ob-empty">${OI("no_sources")}<p>Você não tem nenhuma fonte. Clique no botão + abaixo, ou clique com o botão direito aqui para adicionar uma.</p></div>`, tools("src"))}${dock("Mixer de áudio", `${meter("Áudio do desktop", "0.0")}${meter("Mic/Aux", "0.0")}`)}${dock("Transições de cena", `<label class="ob-tr"><select><option>Desvanecer</option><option>Corte</option></select></label><label class="ob-tr">Duração<input value="300 ms" /></label>`)}${dock("Controles", `<div class="ob-ctrls"><button type="button" data-ob="stream">Iniciar transmissão</button><button type="button" data-ob="rec" class="${v.rec ? "is-rec" : ""}">${v.rec ? "Parar gravação" : "Iniciar gravação"}</button><button type="button" data-ob="vcam">Iniciar câmera virtual</button><button type="button" data-ob="studio">Modo de estúdio</button><button type="button" data-ob="settings">Configurações</button><button type="button" data-ob="exit">Sair</button></div>`)}</div><footer class="ob-status"><span class="ob-saved">${v.saved ? `Gravação salva em '${safe(v.saved)}'` : ""}</span><span>${OI("streaming-inactive")}00:00:00</span><span class="${v.rec ? "is-rec" : ""}">${OI(v.rec ? "recording-active" : "recording-inactive")}${hms(recSec)}</span><span>CPU: ${(v.rec ? 4.2 : 1.8).toFixed(1)}%</span><span>60.00 / 60.00 FPS</span></footer>${v.add ? `<div class="ob-addmenu" role="menu">${OBS_TYPES.map(([id, label, icon]) => `<button type="button" data-ob-add="${id}">${OI(`src-${icon}`)}${label}</button>`).join("")}<hr /><button type="button" disabled>Obsoletas</button></div>` : ""}</section>`;
      if (!d.wizard && !record.obAsked) { record.obAsked = true; wizard(record, d); }
      if (v.rec && !record.obTimer) record.obTimer = global.setInterval(() => { if (!record.element?.isConnected || !record.ob.rec) { global.clearInterval(record.obTimer); record.obTimer = null; return; } if (!record.content.querySelector(".pg-modal, .pg-menu.is-open")) P.rerender(record); }, 1000);
    },
    click(record, event, d) {
      const m = P.menuClick(record, event);
      if (m.handled) return;
      const v = record.ob;
      const eye = event.target.closest("[data-ob-eye]")?.dataset.obEye;
      if (eye) { const s = d.sources.find((x) => x.id === eye); if (s) { s.visible = !s.visible; P.save(); } P.rerender(record); return; }
      const sel = event.target.closest("[data-ob-sel]")?.dataset.obSel;
      if (sel) { v.sel = sel; P.rerender(record); return; }
      const add = event.target.closest("[data-ob-add]")?.dataset.obAdd;
      if (add) { v.add = false; P.rerender(record); createSource(record, d, add); return; }
      const act = m.item || event.target.closest("[data-ob]")?.dataset.ob;
      if (!act) { if (v.add && !event.target.closest(".ob-addmenu")) { v.add = false; P.rerender(record); } return; }
      if (act === "src-add") { v.add = !v.add; P.rerender(record); return; }
      if (act === "src-del") { if (!v.sel) return; d.sources = d.sources.filter((s) => s.id !== v.sel); v.sel = null; P.save(); P.rerender(record); return; }
      if (act === "src-props") { const s = d.sources.find((x) => x.id === v.sel); if (s) props(record, d, s, false); return; }
      if (act === "src-up" || act === "src-down") { const i = d.sources.findIndex((x) => x.id === v.sel); const j = i + (act === "src-up" ? -1 : 1); if (i >= 0 && j >= 0 && j < d.sources.length) { [d.sources[i], d.sources[j]] = [d.sources[j], d.sources[i]]; P.save(); P.rerender(record); } return; }
      if (act === "rec") {
        if (!v.rec) { v.rec = true; v.recStart = Date.now(); v.saved = null; emit("progs:obs-rec-start", { sources: d.sources.filter((s) => s.visible).map((s) => s.type) }); }
        else {
          const secs = Math.max(1, Math.round((Date.now() - v.recStart) / 1000)), n = new Date(), name = `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())} ${pad(n.getHours())}-${pad(n.getMinutes())}-${pad(n.getSeconds())}.mp4`;
          v.rec = false; global.clearInterval(record.obTimer); record.obTimer = null;
          FS().create({ parentId: FS().roots.videos, kind: "file", name, sizeBytes: secs * 1200000, mime: "video/mp4" });
          v.saved = `C:/Users/${user()}/Videos/${name}`; d.recordings += 1; P.save();
          O.shell?.refreshDesktop?.();
          emit("progs:obs-rec-stop", { name, seconds: secs, withScreen: d.sources.some((s) => s.type === "display" && s.visible) });
        }
        P.rerender(record); return;
      }
      if (act === "settings") { settings(record); return; }
      if (act === "wizard") { wizard(record, d); return; }
      if (act === "exit") { if (v.rec) { O.ui.notify("OBS Studio", "Pare a gravação antes de sair.", "warning"); return; } O.shell.closeApp("obs"); return; }
      if (act === "about") { O.ui.notify("Sobre o OBS Studio", "OBS Studio 33.0.1 · Open Broadcaster Software · GPLv2", "info", 5200); return; }
      O.ui.notify("OBS Studio", { stream: "Para transmitir, configure o serviço (YouTube, Twitch) em Configurações › Transmissão. Nesta trilha, vamos gravar.", vcam: "A câmera virtual envia a cena do OBS para o Zoom ou o Meet como se fosse uma webcam.", studio: "O Modo de estúdio mostra a próxima cena antes de ir ao ar.", "scene-add": "Nesta trilha, use a cena que já existe.", "scene-del": "A cena padrão não pode ser removida.", "scene-props": "Use os filtros da cena em Propriedades.", "scene-up": "Só existe uma cena.", "scene-down": "Só existe uma cena.", x: "Opção do OBS Studio. Nesta trilha: Fontes › + › Captura de tela e Iniciar gravação." }[act] || "OBS Studio", "info", 5200);
    },
  });
  function wizard(record, d) {
    let page = 0;
    const layer = P.modal(record, "", "is-dark");
    const draw = () => {
      layer.innerHTML = `<section class="ob-dlg is-wizard"><header>Assistente de configuração automática</header>${page === 0 ? `<h3>Informações de uso</h3><p>Especifique para que você deseja usar o programa</p><label><input type="radio" name="ow" />Otimizar para transmissão, gravação é secundária</label><label><input type="radio" name="ow" checked />Otimizar apenas para gravação, não vou transmitir</label><label><input type="radio" name="ow" />Vou usar apenas a câmera virtual</label>` : page === 1 ? `<h3>Configurações de vídeo</h3><p>Especifique as configurações de vídeo desejadas</p><label class="ob-row">Resolução base (tela)<select><option>Usar a resolução atual (1366x768)</option></select></label><label class="ob-row">FPS<select><option>60 ou 30, mas prefira 60 quando possível</option></select></label>` : `<h3>Resultados finais</h3><p>O programa determinou que estas são as configurações ideais.</p><table><tr><td>Resolução base (tela)</td><td>1366x768</td></tr><tr><td>Resolução de saída (redimensionada)</td><td>1366x768</td></tr><tr><td>FPS</td><td>60</td></tr><tr><td>Qualidade da gravação</td><td>Alta qualidade, tamanho de arquivo médio</td></tr><tr><td>Formato de gravação</td><td>MP4 Híbrido</td></tr><tr><td>Codificador</td><td>Hardware (QSV, H.264)</td></tr></table>`}<footer><button type="button" data-ow="back" ${page ? "" : "disabled"}>&lt; Voltar</button><button type="button" data-ow="next" class="is-primary">${page === 2 ? "Aplicar configurações" : "Avançar &gt;"}</button><button type="button" data-ow="cancel">Cancelar</button></footer></section>`;
    };
    draw();
    layer.addEventListener("click", (e) => {
      const a = e.target.closest("[data-ow]")?.dataset.ow;
      if (!a) return;
      if (a === "back") page = Math.max(0, page - 1);
      if (a === "next" && page < 2) page += 1;
      else if (a === "next" || a === "cancel") { d.wizard = true; P.save(); P.closeModal(record); emit("progs:obs-wizard", { applied: a === "next" }); return; }
      draw();
    });
  }
  function createSource(record, d, type) {
    const label = OBS_TYPES.find((t) => t[0] === type)[1];
    let n = 1; let name = label; while (d.sources.some((s) => s.name === name)) { n += 1; name = `${label} ${n}`; }
    const layer = P.modal(record, `<form class="ob-dlg" data-ob-create><header>Criar/selecionar fonte</header><label class="ob-radio"><input type="radio" name="mode" checked />Criar nova</label><input class="ob-name" name="name" value="${safe(name)}" /><label class="ob-radio"><input type="radio" name="mode" disabled />Adicionar existente</label><div class="ob-exist"></div><label><input type="checkbox" checked name="visible" />Tornar a fonte visível</label><footer><button type="submit" class="is-primary">OK</button><button type="button" data-ob-c="cancel">Cancelar</button></footer></form>`, "is-dark");
    layer.querySelector(".ob-name").select();
    layer.addEventListener("click", (e) => { if (e.target.closest("[data-ob-c=cancel]")) P.closeModal(record); });
    layer.addEventListener("submit", (e) => {
      e.preventDefault(); e.stopPropagation();
      const fd = new FormData(e.target);
      const src = { id: `src-${Date.now()}`, type, name: String(fd.get("name") || label).trim() || label, visible: Boolean(fd.get("visible")) };
      d.sources.unshift(src); P.save();
      record.ob.sel = src.id;
      P.closeModal(record);
      P.rerender(record);
      props(record, d, src, true);
    });
  }
  function props(record, d, src, isNew) {
    const display = src.type === "display";
    const fields = display ? `<label class="ob-row">Método de captura<select><option>Automático</option><option>DXGI Desktop Duplication</option><option>Windows 10 (1903 e superior)</option></select></label><label class="ob-row">Tela<select><option>Tela 1: 1366x768 @ 0,0 (Primário)</option></select></label><label><input type="checkbox" checked />Capturar cursor</label><label><input type="checkbox" />Forçar renderização SDR</label>` : src.type === "text" ? `<label class="ob-row">Texto<textarea data-ob-text>${safe(src.name)}</textarea></label>` : src.type === "camera" ? `<label class="ob-row">Dispositivo<select><option>Webcam integrada HD</option></select></label><label class="ob-row">Resolução/FPS<select><option>Padrão do dispositivo</option></select></label>` : `<p class="ob-muted">Configurações desta fonte.</p>`;
    const layer = P.modal(record, `<section class="ob-dlg is-props"><header>Propriedades de '${safe(src.name)}'</header><div class="ob-prop-prev">${display ? `<div class="ob-screen" style="background-image:url(bg.png)"><div class="ob-faketask"><i></i><i></i><i></i></div></div>` : src.type === "camera" ? `<div class="ob-cam is-big"><span></span></div>` : ""}</div>${fields}<footer><button type="button" data-ob-p="defaults">Padrões</button><span></span><button type="button" class="is-primary" data-ob-p="ok">OK</button><button type="button" data-ob-p="cancel">Cancelar</button></footer></section>`, "is-dark");
    layer.addEventListener("click", (e) => {
      const a = e.target.closest("[data-ob-p]")?.dataset.obP;
      if (!a || a === "defaults") return;
      const t = layer.querySelector("[data-ob-text]");
      if (t && a === "ok") { src.name = t.value.trim() || src.name; P.save(); }
      P.closeModal(record);
      if (isNew) emit("progs:obs-source", { type: src.type, name: src.name });
      P.rerender(record);
    });
  }
  function settings(record) {
    const layer = P.modal(record, `<section class="ob-dlg is-settings"><header>Configurações</header><div class="ob-set"><nav>${["Geral", "Transmissão", "Saída", "Áudio", "Vídeo", "Teclas de atalho", "Acessibilidade", "Avançado"].map((t, i) => `<button type="button" class="${i === 2 ? "is-on" : ""}">${t}</button>`).join("")}</nav><div><h3>Gravação</h3><label class="ob-row">Caminho da gravação<input value="C:/Users/${safe(user())}/Videos" readonly /></label><label class="ob-row">Qualidade da gravação<select><option>Alta qualidade, tamanho de arquivo médio</option></select></label><label class="ob-row">Formato da gravação<select><option>MP4 Híbrido [BETA] (.mp4)</option><option>Matroska (.mkv)</option></select></label><label class="ob-row">Codificador de vídeo<select><option>Hardware (QSV, H.264)</option><option>Software (x264)</option></select></label></div></div><footer><button type="button" class="is-primary" data-ob-s>OK</button><button type="button" data-ob-s>Cancelar</button></footer></section>`, "is-dark");
    layer.addEventListener("click", (e) => { if (e.target.closest("[data-ob-s]")) P.closeModal(record); });
  }

  // =====================================================================================
  // Steam
  // =====================================================================================
  const ACCOUNT = { user: "aluno_oslab", pass: "Jogos2026" };
  const GAMES = [
    { id: "arena", name: "Arena Pixel", price: 0, tags: ["Ação", "Multijogador", "Gratuito para jogar"], age: "10", size: 3.2, c1: "#ff6b3d", c2: "#6a1b9a", dev: "Pixel Forge", desc: "Batalhas rápidas de 3 contra 3 em arenas coloridas. Escolha seu herói e jogue com amigos." },
    { id: "neon", name: "Corrida Neon", price: 0, tags: ["Corrida", "Arcade", "Gratuito para jogar"], age: "L", size: 2.1, c1: "#00e5ff", c2: "#2a0a5e", dev: "Velozes Studio", desc: "Corridas futuristas em pistas de luz. Personalize seu carro e dispute rankings." },
    { id: "blocos", name: "Blocos & Castelos", price: 0, tags: ["Construção", "Criativo", "Gratuito para jogar"], age: "L", size: 1.4, c1: "#7cb342", c2: "#1b5e20", dev: "Cubo Games", desc: "Construa castelos bloco por bloco e defenda seu reino com a turma." },
    { id: "galaxia", name: "Galáxia Tática", price: 59.99, tags: ["Estratégia", "Ficção científica"], age: "12", size: 18.5, c1: "#3949ab", c2: "#0d1335", dev: "Órbita Interactive", desc: "Comande frotas espaciais em batalhas por turnos." },
    { id: "fazenda", name: "Fazenda Feliz", price: 24.99, discount: 50, tags: ["Simulação", "Relaxante"], age: "L", size: 0.9, c1: "#ffca28", c2: "#e65100", dev: "Campo Verde", desc: "Plante, colha e cuide dos animais da sua fazenda." },
  ];
  // QR code de enfeite (21 x 21, com os três quadrados de posição)
  const QR = Array.from({ length: 441 }, (_, i) => {
    const x = i % 21, y = Math.floor(i / 21);
    const finder = (fx, fy) => { const dx = x - fx, dy = y - fy; if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null; return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4); };
    const f = finder(0, 0) ?? finder(14, 0) ?? finder(0, 14);
    const sep = (x === 7 && (y < 8 || y > 12)) || (y === 7 && (x < 8 || x > 12)) || (x === 13 && y < 8) || (y === 13 && x < 8);
    const on = f ?? (!sep && ((Math.imul(x * 73 + 11, y * 151 + 7) >>> 3) % 100) < 46);
    return `<i class="${on ? "is-on" : ""}"></i>`;
  }).join("");
  const brl = (n) => n ? `R$ ${n.toFixed(2).replace(".", ",")}` : "Gratuito para jogar";
  const capsule = (g, cls = "") => `<div class="st-cap ${cls}" style="--c1:${g.c1};--c2:${g.c2}"><span>${safe(g.name)}</span></div>`;
  P.register("steam", {
    initial: () => ({ logged: false, library: {}, updated: false }),
    render(record, d) {
      const v = record.st || (record.st = { view: d.logged ? "store" : "login", game: null });
      record.title.textContent = "Steam";
      if (!d.updated) {
        record.content.innerHTML = `<section class="st-update"><img src="assets/progs/icons/steam.png" alt="" /><p>Atualizando o Steam...</p><div class="st-ubar"><i style="width:${record.stUp || 0}%"></i></div><small>${(record.stUp || 0) < 60 ? "Baixando atualização (142 de 296 MB)" : "Extraindo pacote..."}</small></section>`;
        if (!record.stTimer) record.stTimer = global.setInterval(() => { record.stUp = (record.stUp || 0) + 7; if (record.stUp >= 100) { global.clearInterval(record.stTimer); d.updated = true; P.save(); } if (record.element?.isConnected) P.rerender(record); }, 180);
        return;
      }
      if (!d.logged) {
        record.content.innerHTML = `<section class="st-login"><div class="st-login-box"><div class="st-login-logo"><img src="assets/progs/icons/steam.png" alt="" /><b>STEAM</b><sup>®</sup></div><div class="st-login-cols"><form data-st-login><label>INICIAR SESSÃO COM O NOME DA CONTA<input name="u" autocomplete="off" value="${safe(v.u || "")}" /></label><label>SENHA<input name="p" type="password" autocomplete="off" /></label><label class="st-remember"><input type="checkbox" checked />Lembrar de mim</label>${v.err ? `<p class="st-err">${safe(v.err)}</p>` : ""}<button type="submit" class="st-signin">Iniciar sessão</button><button type="button" class="st-help" data-st="help">Ajuda, não consigo iniciar a sessão</button></form><div class="st-qr"><span>OU INICIE A SESSÃO COM UM QR CODE</span><div class="st-qr-code">${QR}</div><small>Use o app móvel do Steam para iniciar a sessão via QR code</small></div></div><footer>Não tem uma conta Steam? <button type="button" data-st="create">Crie uma conta gratuita</button></footer></div></section>`;
        return;
      }
      const lib = Object.keys(d.library).map((id) => GAMES.find((g) => g.id === id)).filter(Boolean);
      const top = `<header class="st-top"><nav class="st-menu"><button type="button">Steam</button><button type="button">Exibir</button><button type="button">Amigos</button><button type="button">Jogos</button><button type="button">Ajuda</button></nav><div class="st-acct"><button type="button" aria-label="Notificações">${ic("alert")}</button><span class="st-av">${safe(ACCOUNT.user[0].toUpperCase())}</span><span>${ACCOUNT.user}</span><b>R$ 0,00</b></div></header><div class="st-nav"><button type="button" aria-label="Voltar">‹</button><button type="button" aria-label="Avançar">›</button><button type="button" data-st-v="store" class="${v.view === "store" || v.view === "game" ? "is-on" : ""}">LOJA</button><button type="button" data-st-v="library" class="${v.view === "library" ? "is-on" : ""}">BIBLIOTECA</button><button type="button" data-st="community">COMUNIDADE</button><button type="button" data-st="profile">${ACCOUNT.user.toUpperCase()}</button></div>`;
      let main = "";
      if (v.view === "store") {
        const feat = GAMES[0];
        main = `<div class="st-store"><div class="st-sub"><button type="button">Sua loja</button><button type="button">Novidades e tendências</button><button type="button">Categorias</button><button type="button">Hardware</button><button type="button">Notícias</button><label class="st-search"><input placeholder="pesquisar" data-st-q aria-label="Pesquisar na loja" />${ic("search")}</label></div><h3>EM DESTAQUE E RECOMENDADOS</h3><button type="button" class="st-feature" data-st-game="${feat.id}">${capsule(feat, "is-big")}<div><h2>${safe(feat.name)}</h2><p>${safe(feat.desc)}</p><span class="st-tags">${feat.tags.map((t) => `<i>${t}</i>`).join("")}</span><strong>${brl(feat.price)}</strong></div></button><h3>GRATUITOS PARA JOGAR</h3><div class="st-row">${GAMES.filter((g) => !g.price).map((g) => `<button type="button" class="st-card" data-st-game="${g.id}">${capsule(g)}<span>${safe(g.name)}</span><small>${brl(g.price)}</small></button>`).join("")}</div><h3>OFERTAS ESPECIAIS</h3><div class="st-row">${GAMES.filter((g) => g.price).map((g) => `<button type="button" class="st-card" data-st-game="${g.id}">${capsule(g)}<span>${safe(g.name)}</span><small>${g.discount ? `<em>-${g.discount}%</em> <s>${brl(g.price)}</s> ${brl(g.price * (1 - g.discount / 100))}` : brl(g.price)}</small></button>`).join("")}</div></div>`;
      }
      if (v.view === "game") {
        const g = GAMES.find((x) => x.id === v.game);
        const owned = d.library[g.id];
        main = `<div class="st-game"><p class="st-crumb">Todos os jogos › ${safe(g.tags[0])} › ${safe(g.name)}</p><h1>${safe(g.name)}</h1><div class="st-game-grid">${capsule(g, "is-hero")}<aside>${capsule(g, "is-small")}<p>${safe(g.desc)}</p><dl><div><dt>ANÁLISES RECENTES:</dt><dd class="st-pos">Muito positivas</dd></div><div><dt>DATA DE LANÇAMENTO:</dt><dd>12/03/2026</dd></div><div><dt>DESENVOLVEDOR:</dt><dd>${safe(g.dev)}</dd></div></dl><span class="st-tags">${g.tags.map((t) => `<i>${t}</i>`).join("")}</span></aside></div><div class="st-buy"><div><h3>${g.price ? `Comprar ${safe(g.name)}` : `Jogar ${safe(g.name)}`}</h3><span class="st-age is-${g.age === "L" ? "l" : g.age}">${g.age === "L" ? "L" : g.age}</span><small>Classificação indicativa: ${g.age === "L" ? "Livre para todos os públicos" : `não recomendado para menores de ${g.age} anos`}</small></div><div class="st-buy-btn"><span>${g.price ? brl(g.discount ? g.price * (1 - g.discount / 100) : g.price) : "Gratuito para jogar"}</span><button type="button" class="st-green" data-st-get="${g.id}">${g.price ? "Adicionar ao carrinho" : owned ? "Jogar agora" : "Jogar"}</button></div></div></div>`;
      }
      if (v.view === "library") {
        const g = GAMES.find((x) => x.id === v.game) || lib[0];
        const st = g && d.library[g.id];
        main = `<div class="st-lib"><aside><label class="st-search is-lib"><input placeholder="Pesquisar" aria-label="Pesquisar na biblioteca" />${ic("search")}</label><p class="st-lib-h">TODOS (${lib.length})</p>${lib.length ? lib.map((x) => `<button type="button" class="${g?.id === x.id ? "is-on" : ""} ${d.library[x.id].installed ? "is-inst" : ""}" data-st-lib="${x.id}"><i style="--c1:${x.c1};--c2:${x.c2}"></i>${safe(x.name)}${d.library[x.id].progress != null && !d.library[x.id].installed ? ` - ${d.library[x.id].progress}%` : ""}</button>`).join("") : `<p class="st-muted">Sua biblioteca está vazia. Pegue um jogo gratuito na Loja.</p>`}</aside><main>${g ? `${capsule(g, "is-libhero")}<div class="st-lib-bar">${st.installed ? `<button type="button" class="st-green is-play" data-st-play="${g.id}">▶ JOGAR</button>` : st.progress != null ? `<button type="button" class="st-blue" disabled>BAIXANDO ${st.progress}%</button>` : `<button type="button" class="st-blue" data-st-install="${g.id}">⬇ INSTALAR</button>`}<div class="st-lib-info"><span>TEMPO DE JOGO</span><b>${st.played ? "0,1 hora" : "0 minutos"}</b></div></div><p class="st-muted">${safe(g.desc)}</p>` : ""}</main></div>${lib.some((x) => d.library[x.id].progress != null && !d.library[x.id].installed) ? `<div class="st-dlbar">${ic("arrow_download")}Baixando ${safe(lib.find((x) => d.library[x.id].progress != null && !d.library[x.id].installed).name)}…<div><i style="width:${lib.find((x) => d.library[x.id].progress != null && !d.library[x.id].installed) ? d.library[lib.find((x) => d.library[x.id].progress != null && !d.library[x.id].installed).id].progress : 0}%"></i></div></div>` : ""}`;
      }
      record.content.innerHTML = `<section class="st-app">${top}<div class="st-body">${main}</div><footer class="st-foot"><button type="button" data-st="addgame">+ ADICIONAR UM JOGO</button><span>${ic("arrow_download")}FILA PARA BAIXAR</span><button type="button" data-st="friends">AMIGOS E CONVERSAS</button></footer></section>`;
    },
    submit(record, event, d) {
      if (!event.target.matches("[data-st-login]")) return;
      const v = record.st, fd = new FormData(event.target);
      v.u = String(fd.get("u") || "").trim();
      const ok = v.u.toLowerCase() === ACCOUNT.user && String(fd.get("p")) === ACCOUNT.pass;
      emit("progs:steam-login", { ok });
      if (!ok) { v.err = "Confira o nome da conta e a senha e tente novamente."; P.rerender(record); return; }
      v.err = null; d.logged = true; P.save(); v.view = "store";
      P.rerender(record);
    },
    click(record, event, d) {
      const v = record.st;
      const nav = event.target.closest("[data-st-v]")?.dataset.stV;
      if (nav) { v.view = nav; if (nav === "store") v.game = null; P.rerender(record); return; }
      const game = event.target.closest("[data-st-game]")?.dataset.stGame;
      if (game) { v.view = "game"; v.game = game; emit("progs:steam-game", { id: game }); P.rerender(record); return; }
      const libSel = event.target.closest("[data-st-lib]")?.dataset.stLib;
      if (libSel) { v.game = libSel; P.rerender(record); return; }
      const get = event.target.closest("[data-st-get]")?.dataset.stGet;
      if (get) {
        const g = GAMES.find((x) => x.id === get);
        if (g.price) { emit("progs:steam-buy", { id: g.id }); O.ui.notify("Compra", `${g.name} custa ${brl(g.discount ? g.price * (1 - g.discount / 100) : g.price)}. Só compre com a autorização de um responsável.`, "warning", 6000); return; }
        if (d.library[g.id]?.installed) { play(record, d, g); return; }
        installDialog(record, d, g); return;
      }
      const inst = event.target.closest("[data-st-install]")?.dataset.stInstall;
      if (inst) { installDialog(record, d, GAMES.find((x) => x.id === inst)); return; }
      const pl = event.target.closest("[data-st-play]")?.dataset.stPlay;
      if (pl) { play(record, d, GAMES.find((x) => x.id === pl)); return; }
      const act = event.target.closest("[data-st]")?.dataset.st;
      if (act === "help" || act === "create") { O.ui.notify("Steam", "Use a conta de demonstração que o robô mostra.", "info"); return; }
      if (act) O.ui.notify("Steam", "Recurso do Steam. Nesta trilha: Loja › jogo gratuito › Jogar › Instalar.", "info");
    },
  });
  function installDialog(record, d, g) {
    const layer = P.modal(record, `<section class="st-dlg"><header>Instalar - ${safe(g.name)}</header><div class="st-dlg-body">${capsule(g, "is-small")}<div><p>Espaço em disco necessário: <b>${g.size.toFixed(1).replace(".", ",")} GB</b></p><p>Espaço em disco disponível: <b>${((O.systemState?.getStorage?.().freeBytes || 148e9) / 1073741824).toFixed(1).replace(".", ",")} GB</b></p><label>Escolha o local de instalação<select><option>C:\\Program Files (x86)\\Steam</option></select></label><label><input type="checkbox" checked data-st-desk />Criar atalho na área de trabalho</label><label><input type="checkbox" checked />Criar atalho no menu Iniciar</label></div></div><footer><button type="button" class="st-blue" data-st-i="yes">Instalar</button><button type="button" data-st-i="no">Cancelar</button></footer></section>`);
    layer.addEventListener("click", (e) => {
      const a = e.target.closest("[data-st-i]")?.dataset.stI;
      if (!a) return;
      P.closeModal(record);
      if (a !== "yes") return;
      d.library[g.id] = { progress: 0, installed: false }; P.save();
      emit("progs:steam-install-start", { id: g.id });
      record.st.view = "library"; record.st.game = g.id;
      const t = global.setInterval(() => {
        const s = d.library[g.id];
        if (!s) return global.clearInterval(t);
        s.progress = Math.min(100, s.progress + 6);
        if (s.progress >= 100) { global.clearInterval(t); s.installed = true; delete s.progress; O.ui.notify("Steam", `${g.name} está pronto para jogar.`, "success"); emit("progs:steam-installed", { id: g.id }); }
        P.save();
        if (record.element?.isConnected && !record.content.querySelector(".pg-modal")) P.rerender(record);
      }, 300);
      P.rerender(record);
    });
  }
  function play(record, d, g) {
    d.library[g.id].played = true; P.save();
    const layer = P.modal(record, `<section class="st-play" style="--c1:${g.c1};--c2:${g.c2}"><h1>${safe(g.name)}</h1><p>Carregando...</p><div class="st-ubar"><i></i></div><button type="button" data-st-q>Sair do jogo</button></section>`, "is-full");
    emit("progs:steam-play", { id: g.id });
    later(() => { const p = layer.querySelector("p"); if (p) p.textContent = "Jogo iniciado (simulação). Bom jogo!"; }, 1600);
    layer.addEventListener("click", (e) => { if (e.target.closest("[data-st-q]")) P.closeModal(record); });
  }

  O.progDemo = { ...(O.progDemo || {}), ISO, DEVICE, BLOAT, MEETING_ID, MEETING_PASS, ACCOUNT, GAMES };
})(window);
