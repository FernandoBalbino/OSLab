(function createControlPanel(global) {
  "use strict";
  // Painel de Controle no padrão do Windows 10 (igual no Windows 11): Exibir por Categoria, Ícones grandes ou pequenos,
  // páginas das 8 categorias, pesquisa, Central de Rede e Compartilhamento e Programas e Recursos (desinstalar).
  const O = global.OSLab = global.OSLab || {};
  const safe = (value) => O.ui.escapeHtml(value);
  const A = "assets/controlpanel/";
  const VIEW_KEY = "oslab.cpl.viewby.v1";
  const glyph = (name) => `<i class="cpl-g" style="-webkit-mask-image:url(assets/win10/glyphs/${name}.svg);mask-image:url(assets/win10/glyphs/${name}.svg)" aria-hidden="true"></i>`;
  const SHIELD = `<img class="cpl-shield" src="${A}shield-16.png" alt="" />`;
  const highlighted = (target) => (O.installLab?.getActiveVisualTarget?.() === target ? " is-hint-target" : "");

  // [arquivo do ícone, nome] — todos os itens, como em "Todos os Itens do Painel de Controle"
  const ITEMS = [
    ["backup", "Backup e Restauração (Windows 7)"], ["barra-tarefas", "Barra de Tarefas e Navegação"], ["facilidade-acesso", "Central de Facilidade de Acesso"],
    ["central-rede", "Central de Rede e Compartilhamento"], ["central-sincronizacao", "Central de Sincronização"], ["remoteapp", "Conexões de RemoteApp e Área de Trabalho"],
    ["contas-usuario", "Contas de Usuário"], ["bitlocker", "Criptografia de Unidade de Disco BitLocker"], ["data-hora", "Data e Hora"],
    ["dispositivos-impressoras", "Dispositivos e Impressoras"], ["espacos-armazenamento", "Espaços de Armazenamento"], ["ferramentas-administrativas", "Ferramentas Administrativas"],
    ["firewall", "Firewall do Windows Defender"], ["fontes", "Fontes"], ["credenciais", "Gerenciador de Credenciais"],
    ["gerenciador-dispositivos", "Gerenciador de Dispositivos"], ["gerenciamento-cores", "Gerenciamento de Cores"], ["historico-arquivos", "Histórico de Arquivos"],
    ["mouse", "Mouse"], ["opcoes-internet", "Opções da Internet"], ["energia", "Opções de Energia"],
    ["indexacao", "Opções de Indexação"], ["opcoes-explorador", "Opções do Explorador de Arquivos"], ["pastas-trabalho", "Pastas de Trabalho"],
    ["programas-recursos", "Programas e Recursos"], ["programas-padrao", "Programas Padrão"], ["reconhecimento-fala", "Reconhecimento de Fala"],
    ["recuperacao", "Recuperação"], ["regiao", "Região"], ["reproducao-automatica", "Reprodução Automática"],
    ["seguranca-manutencao", "Segurança e Manutenção"], ["sistema", "Sistema"], ["solucao-problemas", "Solução de problemas"],
    ["som", "Som"], ["teclado", "Teclado"], ["telefone-modem", "Telefone e Modem"],
  ];
  // Windows 7: os mesmos itens com os nomes da época, sem os que vieram depois (Histórico de Arquivos, Espaços de Armazenamento...)
  const w7 = () => Boolean(O.win7?.isActive?.());
  const W7_NAMES = { firewall: "Firewall do Windows", "seguranca-manutencao": "Central de Ações", "opcoes-explorador": "Opções de Pasta", "barra-tarefas": "Barra de Tarefas e Menu Iniciar", backup: "Backup e Restauração", "solucao-problemas": "Solução de Problemas" };
  const W7_HIDE = new Set(["historico-arquivos", "espacos-armazenamento", "pastas-trabalho"]);
  const itemName = (id) => (w7() && W7_NAMES[id]) || ITEMS.find(([key]) => key === id)?.[1] || id;
  const shownItems = () => ITEMS.filter(([id]) => !(w7() && W7_HIDE.has(id))).map(([id]) => [id, itemName(id)]);

  // categorias da página inicial: links com "!" na frente levam o escudo do Controle de Conta de Usuário
  const CATS = [
    { id: "sistema", title: "Sistema e Segurança", icon: "sistema-seguranca", links: ["Verificar o status do computador", "Salvar cópias de backup dos arquivos com Histórico de Arquivos", "Backup e Restauração (Windows 7)"] },
    { id: "rede", title: "Rede e Internet", icon: "rede-internet", links: ["Exibir o status e as tarefas da rede"] },
    { id: "hardware", title: "Hardware e Sons", icon: "hardware-sons", links: ["Exibir impressoras e dispositivos", "Adicionar um dispositivo"] },
    { id: "programas", title: "Programas", icon: "programas", links: ["Desinstalar um programa"] },
    { id: "contas", title: "Contas de Usuário", icon: "contas-usuario", links: ["!Alterar o tipo de conta"] },
    { id: "aparencia", title: "Aparência e Personalização", icon: "aparencia", links: [] },
    { id: "relogio", title: "Relógio e Região", icon: "relogio-regiao", links: ["Alterar formatos de data, hora ou número"] },
    { id: "acesso", title: "Facilidade de Acesso", icon: "facilidade-acesso", links: ["Permitir que o Windows sugira configurações", "Otimizar a exibição visual"] },
  ];
  // o que aparece dentro de cada categoria: [ícone, título, links]
  const PAGES = {
    sistema: [
      ["seguranca-manutencao", "Segurança e Manutenção", ["Verificar o status do computador e resolver problemas", "!Alterar configurações de Controle de Conta de Usuário", "Solucionar problemas comuns do computador"]],
      ["firewall", "Firewall do Windows Defender", ["Verificar status do firewall", "Permitir um aplicativo pelo Firewall do Windows"]],
      ["sistema", "Sistema", ["Exibir quantidade de RAM e velocidade do processador", "!Permitir acesso remoto", "Iniciar a Assistência Remota", "Ver o nome deste computador"]],
      ["energia", "Opções de Energia", ["Alterar as configurações da bateria", "Alterar a função dos botões de energia", "Alterar quando o computador é suspenso"]],
      ["historico-arquivos", "Histórico de Arquivos", ["Salvar cópias de backup dos arquivos com Histórico de Arquivos", "Restaurar seus arquivos com Histórico de Arquivos"]],
      ["backup", "Backup e Restauração (Windows 7)", ["Backup e Restauração (Windows 7)", "Restaurar arquivos do backup"]],
      ["bitlocker", "Criptografia de Unidade de Disco BitLocker", ["Gerenciar BitLocker"]],
      ["espacos-armazenamento", "Espaços de Armazenamento", ["Gerenciar Espaços de Armazenamento"]],
      ["pastas-trabalho", "Pastas de Trabalho", ["Gerenciar Pastas de Trabalho"]],
      ["ferramentas-administrativas", "Ferramentas Administrativas", ["Liberar espaço em disco", "Desfragmentar e otimizar as unidades", "!Criar e formatar partições do disco rígido", "!Exibir logs de eventos", "!Agendar tarefas"]],
    ],
    rede: [
      ["central-rede", "Central de Rede e Compartilhamento", ["Exibir o status e as tarefas da rede", "Exibir computadores e dispositivos de rede"]],
      ["opcoes-internet", "Opções da Internet", ["Alterar a home page", "Gerenciar complementos do navegador", "Excluir o histórico de navegação e os cookies"]],
    ],
    hardware: [
      ["dispositivos-impressoras", "Dispositivos e Impressoras", ["Adicionar um dispositivo", "Configurações avançadas de impressora", "Mouse", "!Gerenciador de Dispositivos"]],
      ["reproducao-automatica", "Reprodução Automática", ["Alterar as configurações padrão de mídia ou dispositivos", "Reproduzir CDs ou outras mídias automaticamente"]],
      ["som", "Som", ["Ajustar o volume do sistema", "Alterar os sons do sistema", "Gerenciar dispositivos de áudio"]],
      ["energia", "Opções de Energia", ["Alterar as configurações de economia de energia", "Alterar a função dos botões de energia", "Alterar quando o computador é suspenso"]],
    ],
    programas: [
      ["programas-recursos", "Programas e Recursos", ["Desinstalar um programa", "!Ativar ou desativar recursos do Windows", "Exibir atualizações instaladas", "Executar programas criados para versões anteriores do Windows", "Como instalar um programa"]],
      ["programas-padrao", "Programas Padrão", ["Alterar as configurações padrão de mídia ou dispositivos", "Fazer um tipo de arquivo sempre abrir em um programa específico", "Definir seus programas padrão"]],
    ],
    contas: [
      ["contas-usuario", "Contas de Usuário", ["!Alterar o tipo de conta", "!Remover contas de usuário"]],
      ["credenciais", "Gerenciador de Credenciais", ["Gerenciar credenciais da Web", "Gerenciar credenciais do Windows"]],
    ],
    aparencia: [
      ["barra-tarefas", "Barra de Tarefas e Navegação", ["Navegação"]],
      ["facilidade-acesso", "Central de Facilidade de Acesso", ["Acomodar pouca visão", "Usar o leitor de tela", "Ativar ou desativar o alto contraste"]],
      ["opcoes-explorador", "Opções do Explorador de Arquivos", ["Especificar um clique ou dois cliques para abrir", "Mostrar arquivos e pastas ocultos"]],
      ["fontes", "Fontes", ["Visualizar, excluir ou mostrar e ocultar fontes", "Alterar configurações de fonte"]],
    ],
    relogio: [
      ["data-hora", "Data e Hora", ["Definir a hora e a data", "Alterar o fuso horário", "Adicionar relógios para diferentes fusos horários"]],
      ["regiao", "Região", ["Alterar formatos de data, hora ou número"]],
    ],
    acesso: [
      ["facilidade-acesso", "Central de Facilidade de Acesso", ["Permitir que o Windows sugira configurações", "Otimizar a exibição visual", "Substituir sons por indicações visuais", "Alterar como o mouse funciona", "Alterar como o teclado funciona"]],
      ["reconhecimento-fala", "Reconhecimento de Fala", ["Iniciar o reconhecimento de fala", "Configurar um microfone"]],
    ],
  };
  const W7_CATS = {
    sistema: ["Sistema e Segurança", "Verificar o status do computador", "Fazer backup do computador", "Localizar e corrigir problemas"],
    rede: ["Rede e Internet", "Exibir o status e as tarefas da rede", "Escolher opções de grupo doméstico e de compartilhamento"],
    hardware: ["Hardware e Sons", "Exibir impressoras e dispositivos", "Adicionar um dispositivo"],
    programas: ["Programas", "Desinstalar um programa"],
    contas: ["Contas de Usuário e Segurança Familiar", "!Adicionar ou remover contas de usuário", "Configurar a Proteção para a Família para qualquer usuário"],
    aparencia: ["Aparência e Personalização", "Alterar o tema", "Alterar a tela de fundo da área de trabalho", "Ajustar a resolução da tela"],
    relogio: ["Relógio, Idioma e Região", "Alterar teclados ou outros métodos de entrada", "Alterar idioma de exibição"],
    acesso: ["Facilidade de Acesso", "Permitir que o Windows sugira configurações", "Otimizar a exibição visual"],
  };
  const catList = () => (w7() ? CATS.map((cat) => ({ ...cat, title: W7_CATS[cat.id][0], links: W7_CATS[cat.id].slice(1) })) : CATS);
  const catOf = (id) => catList().find((cat) => cat.id === id);
  const pageEntries = (id) => PAGES[id].filter(([icon]) => !(w7() && W7_HIDE.has(icon))).map(([icon, title, links]) => [icon, (w7() && W7_NAMES[icon]) || title, links]);
  const heading = () => `${w7() ? "Ajustar" : "Ajuste"} as configurações do computador`;

  // o que cada link ou item abre no OSLab (o resto mostra um aviso)
  const ACTIONS = {
    "Desinstalar um programa": "features", "Programas e Recursos": "features", "programas-recursos": "features",
    "Exibir o status e as tarefas da rede": "central-rede", "Central de Rede e Compartilhamento": "central-rede", "central-rede": "central-rede",
    "Sistema": "about", "sistema": "about", "Exibir quantidade de RAM e velocidade do processador": "about", "Ver o nome deste computador": "about",
    "Gerenciador de Dispositivos": "devicemanager", "gerenciador-dispositivos": "devicemanager",
    "Alterar o tipo de conta": "accounts", "Adicionar ou remover contas de usuário": "accounts", "Contas de Usuário": "accounts", "contas-usuario": "accounts", "Remover contas de usuário": "accounts",
    "Ajustar o volume do sistema": "sound", "Som": "sound", "som": "sound", "Gerenciar dispositivos de áudio": "sound",
  };

  const loadViewBy = () => { try { return ["categoria", "grandes", "pequenos"].includes(global.localStorage.getItem(VIEW_KEY)) ? global.localStorage.getItem(VIEW_KEY) : "categoria"; } catch (_) { return "categoria"; } };
  const VIEW_LABEL = { categoria: "Categoria", grandes: "Ícones grandes", pequenos: "Ícones pequenos" };

  function link(text, extra = "") {
    const shield = text.startsWith("!"); const label = shield ? text.slice(1) : text;
    return `<button type="button" class="cpl-link${extra}" data-cpl-link="${safe(label)}">${shield ? SHIELD : ""}${safe(label)}</button>`;
  }
  function crumbs(record) {
    const v = record.controlView;
    const parts = [["home", "Painel de Controle"]];
    if (v === "all") parts.push(["all", "Todos os Itens do Painel de Controle"]);
    if (catOf(v)) parts.push([v, catOf(v).title]);
    if (v === "features") parts.push(["programas", "Programas"], ["features", "Programas e Recursos"]);
    if (v === "central-rede") parts.push(["rede", "Rede e Internet"], ["central-rede", "Central de Rede e Compartilhamento"]);
    if (v === "search") parts.push(["search", "Resultados da pesquisa"]);
    if (v === "sistema7") parts.push(["sistema", catOf("sistema").title], ["sistema7", "Sistema"]);
    return parts;
  }
  function barMarkup(record) {
    const parts = crumbs(record), hist = record.cplHistory, can = (d) => (d < 0 ? hist.index > 0 : hist.index < hist.stack.length - 1);
    return `<div class="cpl-bar"><button type="button" data-cpl-nav="back" aria-label="Voltar" ${can(-1) ? "" : "disabled"}>${glyph("back")}</button><button type="button" data-cpl-nav="forward" aria-label="Avançar" ${can(1) ? "" : "disabled"}>${glyph("forward")}</button><button type="button" class="cpl-recent" aria-label="Locais recentes" disabled>${glyph("chevron-down-small")}</button><button type="button" data-cpl-nav="up" aria-label="Acima" ${parts.length > 1 ? "" : "disabled"}>${glyph("up")}</button><div class="cpl-address"><img src="${A}painel-16.png" alt="" /><span class="cpl-sep">${glyph("chevron-right")}</span>${parts.map(([view, label], i) => `<button type="button" data-cpl-go="${view}">${safe(label)}</button><span class="cpl-sep">${glyph("chevron-right")}</span>`).join("")}<span class="cpl-address-end">${glyph("chevron-down-small")}</span></div><button type="button" data-cpl-nav="refresh" aria-label="Atualizar" class="cpl-refresh">${glyph("refresh")}</button><label class="cpl-search"><input type="search" placeholder="Pesquisar no Painel de Controle" aria-label="Pesquisar no Painel de Controle" value="${safe(record.cplQuery || "")}" data-cpl-search /><span>${glyph("search")}</span></label></div>`;
  }
  function viewByMarkup(record) {
    const by = record.cplViewBy;
    return `<div class="cpl-viewby"><span>Exibir por:</span><button type="button" class="cpl-link" data-cpl-viewby-menu aria-haspopup="true" aria-expanded="${record.cplMenu ? "true" : "false"}">${VIEW_LABEL[by]}${glyph("chevron-down-small")}</button>${record.cplMenu ? `<div class="cpl-menu" role="menu">${Object.entries(VIEW_LABEL).map(([key, label]) => `<button type="button" role="menuitemradio" aria-checked="${key === by}" data-cpl-viewby="${key}"><b>${key === by ? "●" : ""}</b>${label}</button>`).join("")}</div>` : ""}</div>`;
  }
  function sideMarkup(active) {
    return `<nav class="cpl-side" aria-label="Painel de Controle"><button type="button" class="cpl-link" data-cpl-go="home">Início do Painel de Controle</button>${catList().map((cat) => (cat.id === active ? `<strong>${safe(cat.title)}</strong>` : `<button type="button" class="cpl-link" data-cpl-go="${cat.id}">${safe(cat.title)}</button>`)).join("")}</nav>`;
  }

  function homeMarkup(record) {
    const col = (cats) => cats.map((cat) => `<article class="cpl-cat${cat.id === "programas" ? highlighted("uninstall-button") : ""}"><img src="${A}cat/${cat.icon}.png" alt="" /><div><button type="button" class="cpl-title" data-cpl-go="${cat.id}">${safe(cat.title)}</button>${cat.links.map((text) => link(text)).join("")}</div></article>`).join("");
    return `<div class="cpl-page cpl-home"><header><h1>${heading()}</h1>${viewByMarkup(record)}</header><div class="cpl-cats"><div>${col(catList().slice(0, 4))}</div><div>${col(catList().slice(4))}</div></div></div>`;
  }
  function allMarkup(record) {
    const small = record.cplViewBy === "pequenos";
    const sorted = shownItems().sort((a, b) => a[1].localeCompare(b[1], "pt-BR"));
    return `<div class="cpl-page cpl-all"><header><h1>${heading()}</h1>${viewByMarkup(record)}</header><div class="cpl-grid ${small ? "is-small" : "is-large"}">${sorted.map(([id, name]) => `<button type="button" class="cpl-item${id === "programas-recursos" ? highlighted("uninstall-button") : ""}" data-cpl-item="${id}"><img src="${A}items/${id}-${small ? 16 : 32}.png" alt="" /><span>${safe(name)}</span></button>`).join("")}</div></div>`;
  }
  function categoryMarkup(record) {
    const cat = catOf(record.controlView);
    return `<div class="cpl-split">${sideMarkup(cat.id)}<div class="cpl-page cpl-cat-page">${pageEntries(cat.id).map(([icon, title, links]) => `<article class="cpl-entry${title === "Programas e Recursos" ? highlighted("uninstall-button") : ""}"><img src="${A}items/${icon}-32.png" alt="" /><div><button type="button" class="cpl-title" data-cpl-link="${safe(title)}" data-cpl-item="${icon}">${safe(title)}</button><p>${links.map((text) => link(text)).join('<span class="cpl-pipe">|</span>')}</p></div></article>`).join("")}</div></div>`;
  }
  function searchMarkup(record) {
    const q = String(record.cplQuery || "").trim(); const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const hits = ITEMS.filter(([, name]) => fold(name).includes(fold(q)));
    const linkHits = Object.values(PAGES).flat().flatMap(([icon, title, links]) => links.filter((text) => fold(text).includes(fold(q))).map((text) => [icon, title, text]));
    return `<div class="cpl-split">${sideMarkup("")}<div class="cpl-page cpl-cat-page">${hits.length || linkHits.length ? `${hits.map(([id, name]) => `<article class="cpl-entry"><img src="${A}items/${id}-32.png" alt="" /><div><button type="button" class="cpl-title" data-cpl-item="${id}">${safe(name)}</button></div></article>`).join("")}${linkHits.slice(0, 12).map(([icon, title, text]) => `<article class="cpl-entry"><img src="${A}items/${icon}-32.png" alt="" /><div><button type="button" class="cpl-title" data-cpl-link="${safe(title)}" data-cpl-item="${icon}">${safe(title)}</button><p>${link(text)}</p></div></article>`).join("")}` : `<p class="cpl-empty">Não foi possível encontrar nenhum item correspondente à sua pesquisa.</p>`}</div></div>`;
  }
  function networkMarkup() {
    const net = O.network?.getSnapshot?.() || {};
    const ssid = net.airplaneMode ? "" : net.connectedSsid;
    const wired = net.connectionType === "ethernet" && net.ethernetCableConnected;
    const name = wired ? "Rede" : ssid;
    const side = `<nav class="cpl-side"><button type="button" class="cpl-link" data-cpl-go="home">Início do Painel de Controle</button><button type="button" class="cpl-link" data-cpl-link="Alterar as configurações do adaptador">Alterar as configurações do adaptador</button><button type="button" class="cpl-link" data-cpl-link="Alterar as configurações de compartilhamento avançadas">Alterar as configurações de compartilhamento avançadas</button><div class="cpl-side-foot"><small>Consulte também</small><button type="button" class="cpl-link" data-cpl-link="Opções da Internet">Opções da Internet</button><button type="button" class="cpl-link" data-cpl-link="Firewall do Windows Defender">Firewall do Windows Defender</button></div></nav>`;
    const active = name ? `<div class="cpl-net-active"><div><img src="${A}items/central-rede-32.png" alt="" /><span><strong>${safe(name)}</strong><small>Rede privada</small></span></div><dl><dt>Tipo de acesso:</dt><dd>Internet</dd><dt>Conexões:</dt><dd>${wired ? "Ethernet" : `<button type="button" class="cpl-link" data-cpl-link="Status do Wi-Fi">Wi-Fi (${safe(ssid)})</button>`}</dd></dl></div>` : `<p class="cpl-net-none">Você não está conectado a nenhuma rede.</p>`;
    return `<div class="cpl-split">${side}<div class="cpl-page cpl-net"><h1>Exibir informações básicas de rede e configurar conexões</h1><h2>Exibir redes ativas</h2>${active}<h2>Alterar as configurações de rede</h2><article class="cpl-net-task"><img src="${A}items/central-rede-32.png" alt="" /><div>${link("Configurar uma nova conexão ou rede")}<p>Configurar uma conexão de banda larga, discada ou VPN; ou configurar um roteador ou ponto de acesso.</p></div></article><article class="cpl-net-task"><img src="${A}items/solucao-problemas-32.png" alt="" /><div>${link("Solucionar problemas")}<p>Diagnosticar e reparar problemas de rede ou obter informações de solução de problemas.</p></div></article></div></div>`;
  }
  function featuresRows(record) {
    const defaults = [
      { id: "oslab-browser", name: "Navegador OSLAB", publisher: "OSLAB Educação", installDate: "21/07/2026", size: "64 MB", version: "11.4" },
      { id: "windows-tools", name: "Ferramentas do Windows", publisher: "Sistema OSLAB", installDate: "21/07/2026", size: "118 MB", version: "1.0" },
    ];
    return [...O.software.getInstalledPrograms(), ...defaults];
  }
  function featuresMarkup(record) {
    const rows = featuresRows(record);
    const selected = O.software.getProgram(record.controlSelected);
    const canRemove = Boolean(selected?.installed);
    const total = rows.reduce((sum, program) => sum + (parseFloat(String(program.size).replace(",", ".")) || 0), 0);
    const side = `<nav class="cpl-side"><button type="button" class="cpl-link" data-cpl-go="home">Início do Painel de Controle</button><button type="button" class="cpl-link" data-cpl-link="Exibir atualizações instaladas">Exibir atualizações instaladas</button><button type="button" class="cpl-link" data-cpl-link="Ativar ou desativar recursos do Windows">${SHIELD}Ativar ou desativar recursos do Windows</button></nav>`;
    const table = `<table><thead><tr><th>Nome</th><th>Editor</th><th>Instalado em</th><th>Tamanho</th><th>Versão</th></tr></thead><tbody>${rows.map((program) => `<tr class="${record.controlSelected === program.id ? "is-selected" : ""}" data-program-row="${safe(program.id)}" tabindex="0"><td><span class="program-name">${program.icon ? `<img src="${program.icon}" alt="" />` : `<img src="${A}items/programas-recursos-16.png" alt="" />`}${safe(program.name)}</span></td><td>${safe(program.publisher)}</td><td>${safe(program.installDate || "21/07/2026")}</td><td>${safe(program.size)}</td><td>${safe(program.version)}</td></tr>`).join("")}</tbody></table>`;
    const details = selected && record.controlSelected ? `<footer class="cpl-details"><img src="${selected.icon || `${A}items/programas-recursos-32.png`}" alt="" /><dl><dt>${safe(selected.publisher || "")}</dt><dd>Versão do produto: ${safe(selected.version || "")}</dd><dd>Tamanho: ${safe(selected.size || "")}</dd></dl></footer>` : `<footer class="cpl-details"><img src="${A}items/programas-recursos-32.png" alt="" /><dl><dt>Programas atualmente instalados</dt><dd>Tamanho total: ${total.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB</dd><dd>${rows.length} programas instalados</dd></dl></footer>`;
    return `<div class="cpl-split">${side}<div class="cpl-page cpl-features programs-features"><h1>Desinstalar ou alterar um programa</h1><p>Para desinstalar um programa, selecione-o na lista e clique em Desinstalar, Alterar ou Reparar.</p><div class="cpl-cmd programs-command${highlighted("uninstall-button")}"><button type="button" class="cpl-organize">Organizar ${glyph("chevron-down-small")}</button><button type="button" data-program-uninstall ${canRemove && !record.uninstalling ? "" : "disabled"}>${record.uninstalling ? "Desinstalando..." : "Desinstalar"}</button></div>${record.uninstalling ? `<div class="uninstall-progress"><i></i><span>Aguarde enquanto ${safe(O.software.getProgram(record.uninstalling)?.name || "o programa")} é desinstalado...</span></div>` : ""}<div class="cpl-table">${table}</div>${details}</div></div>`;
  }

  /** Windows 7: Sistema ("Exibir informações básicas sobre o computador"), aberto por Computador › Propriedades */
  function system7Markup() {
    const row = (key, value) => `<dt>${key}</dt><dd>${value}</dd>`;
    const side = `<nav class="cpl-side"><button type="button" class="cpl-link" data-cpl-go="home">Início do Painel de Controle</button>${link("!Gerenciador de Dispositivos")}${link("!Configurações remotas")}${link("!Proteção do sistema")}${link("!Configurações avançadas do sistema")}<small class="cpl-see">Consulte também</small>${link("Central de Ações")}${link("Windows Update")}${link("Informações e Ferramentas de Desempenho")}</nav>`;
    return `<div class="cpl-split">${side}<div class="cpl-page cpl-system7"><h1>Exibir informações básicas sobre o computador</h1><h2>Edição do Windows</h2><div class="cpl-sys-edition"><dl class="cpl-sys">${row("", "Windows 7 Ultimate")}${row("", "Copyright © 2009 Microsoft Corporation. Todos os direitos reservados.")}${row("", "Service Pack 1")}</dl><img src="assets/win7/flag.png" alt="Windows 7" /></div><h2>Sistema</h2><dl class="cpl-sys">${row("Classificação:", '<span class="cpl-wei">5,9</span> Índice de Experiência do Windows')}${row("Processador:", "Intel(R) Core(TM) i5-2400 CPU @ 3.10GHz&nbsp;&nbsp;3.10 GHz")}${row("Memória instalada (RAM):", "4,00 GB (utilizável: 3,90 GB)")}${row("Tipo de sistema:", "Sistema Operacional de 64 Bits")}${row("Caneta e Toque:", "Nenhuma Entrada à Caneta ou por Toque disponível para este vídeo")}</dl><h2>Configurações de nome do computador, domínio e grupo de trabalho</h2><dl class="cpl-sys">${row("Nome do computador:", "OSLAB-ALUNO")}${row("Nome completo do computador:", "OSLAB-ALUNO")}${row("Descrição do computador:", "")}${row("Grupo de trabalho:", "WORKGROUP")}</dl>${link("!Alterar configurações", " cpl-sys-change")}<h2>Ativação do Windows</h2><dl class="cpl-sys">${row("", "O Windows está ativado")}${row("Identificação do Produto:", "00426-OEM-8992662-00006")}</dl></div></div>`;
  }

  function contentMarkup(record) {
    const v = record.controlView;
    if (v === "features") return featuresMarkup(record);
    if (v === "sistema7") return system7Markup();
    if (v === "central-rede") return networkMarkup(record);
    if (v === "search") return searchMarkup(record);
    if (catOf(v)) return categoryMarkup(record);
    if (v === "all") return allMarkup(record);
    return homeMarkup(record);
  }
  const ADDRESS = { sistema7: "Painel de Controle › Sistema e Segurança › Sistema", features: "Painel de Controle › Programas › Programas e Recursos", "central-rede": "Painel de Controle › Rede e Internet › Central de Rede e Compartilhamento", all: "Painel de Controle › Todos os Itens do Painel de Controle", search: "Painel de Controle › Resultados da pesquisa" };

  function render(record) {
    if (!record.cplHistory) {
      record.cplViewBy = loadViewBy();
      if (!record.controlView || record.controlView === "home") record.controlView = record.cplViewBy === "categoria" ? "home" : "all";
      if (record.controlView === "programs") record.controlView = "programas";
      record.cplHistory = { stack: [record.controlView], index: 0 };
    }
    record.address.textContent = ADDRESS[record.controlView] || (catOf(record.controlView) ? `Painel de Controle › ${catOf(record.controlView).title}` : "Painel de Controle");
    const focused = record.content.querySelector("[data-cpl-search]") === document.activeElement;
    record.content.innerHTML = `<section class="cpl">${barMarkup(record)}<div class="cpl-body">${contentMarkup(record)}</div></section>`;
    if (focused) { const input = record.content.querySelector("[data-cpl-search]"); input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
    wire(record);
  }

  function go(record, view, { push = true } = {}) {
    if (view === "programs") view = "programas";
    if (view === "home" && record.cplViewBy !== "categoria") view = "all";
    if (view !== "search") record.cplQuery = "";
    record.controlView = view; record.controlSelected = null; record.cplMenu = false;
    if (push) { const h = record.cplHistory; h.stack = h.stack.slice(0, h.index + 1); if (h.stack[h.index] !== view) { h.stack.push(view); h.index = h.stack.length - 1; } }
    render(record);
    O.events.emit("control-panel:view", { view, viewBy: record.cplViewBy }, "controlPanel");
    if (view === "features") O.events.emit("control-panel:programs-opened", {}, "controlPanel");
  }
  function act(record, key, label) {
    const action = ACTIONS[key] || ACTIONS[label];
    O.events.emit("control-panel:link", { text: label || key, action: action || null }, "controlPanel");
    if (action === "features" || action === "central-rede") return go(record, action);
    if (action === "about" && w7()) return go(record, "sistema7");
    if (action === "about") return O.shell.openSettings(O.win10?.isActive?.() ? "w10-about" : "system");
    if (action === "accounts") return O.shell.openSettings("other-users");
    if (action === "sound") return O.shell.openSettings("sound");
    if (action === "devicemanager") return O.shell.openApp("devicemanager");
    if (label === "Status do Wi-Fi" || label === "Alterar as configurações do adaptador") return O.shell.openSettings("network");
    O.ui.notify("Painel de Controle", `“${label || itemName(key)}” não faz parte do simulador. Use as opções que abrem janelas no OSLab.`, "info");
  }

  function wire(record) {
    if (record.cplWired) return;
    record.cplWired = true;
    record.content.addEventListener("click", async (event) => {
      const nav = event.target.closest("[data-cpl-nav]")?.dataset.cplNav;
      if (nav) {
        const h = record.cplHistory;
        if (nav === "back" && h.index > 0) { h.index -= 1; go(record, h.stack[h.index], { push: false }); }
        if (nav === "forward" && h.index < h.stack.length - 1) { h.index += 1; go(record, h.stack[h.index], { push: false }); }
        if (nav === "up") { const parts = crumbs(record); go(record, parts.length > 1 ? parts[parts.length - 2][0] : "home"); }
        if (nav === "refresh") render(record);
        return;
      }
      if (event.target.closest("[data-cpl-viewby-menu]")) { record.cplMenu = !record.cplMenu; render(record); return; }
      const by = event.target.closest("[data-cpl-viewby]")?.dataset.cplViewby;
      if (by) {
        record.cplViewBy = by; record.cplMenu = false;
        try { global.localStorage.setItem(VIEW_KEY, by); } catch (_) { /* sem armazenamento */ }
        O.events.emit("control-panel:viewby", { viewBy: by }, "controlPanel");
        go(record, by === "categoria" ? "home" : "all");
        return;
      }
      if (record.cplMenu && !event.target.closest(".cpl-menu")) { record.cplMenu = false; render(record); }
      const target = event.target.closest("[data-cpl-go]")?.dataset.cplGo;
      if (target) { go(record, target); return; }
      const linkNode = event.target.closest("[data-cpl-link], [data-cpl-item]");
      if (linkNode && !event.target.closest("[data-program-row]")) { act(record, linkNode.dataset.cplItem, linkNode.dataset.cplLink || itemName(linkNode.dataset.cplItem)); return; }
      const row = event.target.closest("[data-program-row]");
      if (row) {
        record.controlSelected = row.dataset.programRow;
        render(record);
        O.events.emit("control-panel:program-selected", { programId: record.controlSelected }, "controlPanel");
        return;
      }
      if (event.target.closest("[data-program-uninstall]") && record.controlSelected) {
        const program = O.software.getProgram(record.controlSelected);
        if (!program?.installed || !await O.ui.confirm({ title: `Desinstalar ${program.name}?`, message: "O programa e todos os seus atalhos serão removidos do computador simulado.", confirmLabel: "Desinstalar" })) return;
        record.uninstalling = program.id;
        render(record);
        global.setTimeout(() => {
          if (!record.element?.isConnected) return;
          O.software.uninstall(program.id);
          record.uninstalling = null;
          record.controlSelected = null;
          render(record);
          O.ui.notify("Programa desinstalado", `${program.name} foi removido do computador simulado.`, "success");
        }, 2400);
      }
    });
    record.content.addEventListener("input", (event) => {
      const input = event.target.closest("[data-cpl-search]");
      if (!input) return;
      record.cplQuery = input.value;
      if (input.value.trim()) { if (record.controlView !== "search") { record.cplReturn = record.controlView; } record.controlView = "search"; render(record); O.events.emit("control-panel:search", { q: input.value }, "controlPanel"); }
      else go(record, record.cplReturn || "home", { push: false });
    });
    record.content.addEventListener("keydown", (event) => {
      const row = event.target.closest("[data-program-row]");
      if (row && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); row.click(); }
      if (event.key === "Escape" && record.cplMenu) { record.cplMenu = false; render(record); }
    });
  }

  O.controlPanel = { render, go, ITEMS, CATS, PAGES };
})(window);
