(function createW10Trail(global) {
  "use strict";
  // Trilha "Windows 10 na prática": 15 missões. Unidades 1 a 3: uso básico e Configurações no Windows 10;
  // unidade 4: o que muda do Windows 10 para o Windows 11 (blocos, barra, Central de Ações, menu de contexto, Painel de Controle).
  // Os nomes aparecem sempre inteiros (Central de Ações, Painel de Controle, Visão de Tarefas...), como na tela.
  const O = global.OSLab, listeners = new Set();
  const KEY = "oslab.w10.missions.v1";
  const q = (text, options, correct, explanations) => ({ text, options, correct, explanations });
  const fold = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const isExplorer = (id) => id === "explorer" || id === "computer";
  const desktopId = () => O.fileSystem?.roots?.desktop;
  const P = (name) => `assets/w10lab/prints/${name}.jpg`;
  const G = (name) => `assets/learning/icons/${name}.svg`;

  // cada passo: [id, texto, quando conta (tipo do evento, detalhe, checklist) => boolean, print]
  const rows = [
    { title: "Bloquear e entrar", icon: G("lock_closed"),
      description: "No Windows 10, a Tela de bloqueio mostra a hora e a data. Os programas continuam abertos, mas só entra quem sabe a senha.",
      goal: "Bloqueie o computador pelo Menu Iniciar, levante a Tela de bloqueio e entre de novo com a sua senha.",
      example: "No Windows de verdade, a tecla Windows + L bloqueia na hora. No simulador, use o Menu Iniciar.",
      w11: "No Windows 11 a Tela de bloqueio é parecida, mas a hora fica centralizada no alto da tela.",
      steps: [
        ["lock", "Clique no botão Iniciar (logotipo do Windows) e na foto da conta Aluno, na barra da esquerda. Escolha Bloquear.", (t) => t === "computer:locked", "m1-lock"],
        ["lift", "Na Tela de bloqueio, clique em qualquer lugar (ou arraste a tela para cima) para mostrar a tela de entrada.", (t, d, c) => t === "w10:lock-dismissed" && c.lock, "m1-lift"],
        ["signin", "Digite a sua senha (a mesma que você usou para entrar no OSLab) e pressione Enter.", (t, d, c) => t === "w10:signed-in" && c.lock, "m1-signin"],
      ],
      quiz: q("O que acontece quando você bloqueia o Windows 10?", ["O computador desliga para economizar energia.", "Os programas continuam abertos, mas só entra quem sabe a senha.", "Os arquivos abertos são apagados."], 1, ["Bloquear não desliga: é Iniciar › Energia › Desligar que desliga.", "Correto! Bloqueie sempre que sair de perto do computador.", "Nada é apagado: tudo continua do jeito que estava."]) },

    { title: "Menu Iniciar com lista de letras", icon: G("apps"),
      description: "O Menu Iniciar do Windows 10 tem a barra da esquerda (conta, Documentos, Imagens, Configurações, Energia), a lista de aplicativos em ordem alfabética e os blocos à direita.",
      goal: "Use o índice de letras para pular até o S, abra a pasta Sistema do Windows e abra o Gerenciador de Tarefas.",
      example: "Clicar em uma letra da lista mostra todas as letras: é o jeito rápido de achar um programa em uma lista grande.",
      w11: "No Windows 11, o Iniciar abre com os ícones Fixados; a lista com letras fica no botão Todos os aplicativos.",
      steps: [
        ["open", "Clique no botão Iniciar (logotipo do Windows, no canto inferior esquerdo).", (t) => t === "start:opened", "m2-open"],
        ["letters", "Na lista de aplicativos, clique em uma letra (por exemplo, a letra A) para abrir o índice de letras.", (t) => t === "w10:start-letters", "m2-letters"],
        ["jump", "No índice, clique na letra S para pular para os aplicativos que começam com S.", (t, d) => t === "w10:start-jump" && d.letter === "S", "m2-jump"],
        ["folder", "Clique na pasta Sistema do Windows para abrir.", (t, d) => t === "w10:start-folder" && d.key === "system" && d.open, "m2-folder"],
        ["app", "Dentro da pasta, clique em Gerenciador de Tarefas.", (t, d) => t === "app:opened" && d.appId === "taskmanager", "m2-app"],
      ],
      quiz: q("Qual é a diferença do Menu Iniciar do Windows 10 para o do Windows 11?", ["No Windows 10 há a lista com letras e os blocos; no Windows 11, os ícones Fixados e o botão Todos os aplicativos.", "São iguais.", "O Windows 10 não tem Menu Iniciar."], 0, ["Correto! E no Windows 11 o botão Iniciar fica no centro da barra.", "Não são: o Windows 11 tirou os blocos e centralizou o Iniciar.", "Tem sim: é o botão com o logotipo do Windows."]) },

    { title: "Pesquisar pela barra de tarefas", icon: G("folder_search"),
      description: "No Windows 10, a caixa Digite aqui para pesquisar fica sempre na barra de tarefas, ao lado do botão Iniciar. Você digita e o Windows mostra a Melhor correspondência.",
      goal: "Pesquise o Painel de Controle e abra pelo botão Abrir. Depois pesquise o Bloco de Notas e abra com a tecla Enter.",
      example: "Não precisa digitar o nome inteiro: painel já encontra o Painel de Controle.",
      w11: "No Windows 11, a pesquisa é um botão de lupa (ou uma caixa menor) e também aparece no alto do Menu Iniciar.",
      steps: [
        ["type", "Clique na caixa Digite aqui para pesquisar (ao lado do botão Iniciar) e digite painel.", (t, d) => t === "w10:search" && fold(d.query).startsWith("painel"), "m3-type"],
        ["open", "No lado direito do painel de pesquisa, clique em Abrir (embaixo de Painel de Controle).", (t, d) => t === "w10:search-open" && d.appId === "controlpanel", "m3-open"],
        ["enter", "Clique de novo na caixa de pesquisa, digite bloco e pressione Enter.", (t, d) => t === "w10:search-open" && d.appId === "texteditor" && d.via === "enter", "m3-enter"],
      ],
      quiz: q("Onde fica a pesquisa no Windows 10?", ["Só dentro do Explorador de Arquivos.", "Na caixa Digite aqui para pesquisar, na barra de tarefas, ao lado do botão Iniciar.", "Dentro do relógio."], 1, ["O Explorador de Arquivos tem a pesquisa dele, mas a principal fica na barra de tarefas.", "Correto! Pesquisar é o jeito mais rápido de abrir qualquer programa ou configuração.", "O relógio abre o calendário."]) },

    { title: "Pastas na Área de Trabalho", icon: G("folder_add"),
      description: "Criar, renomear, excluir e restaurar pastas é o básico do dia a dia. Tudo começa no botão direito do mouse (no touchpad, toque com dois dedos).",
      goal: "Crie a pasta Trabalhos na Área de Trabalho, exclua e depois restaure pela Lixeira.",
      example: "Excluir manda para a Lixeira; de lá dá para restaurar para o mesmo lugar.",
      w11: "No Windows 11, o botão direito mostra um menu menor: Novo continua lá, mas Excluir e Renomear viram ícones no alto do menu.",
      steps: [
        ["create", "Clique com o botão direito em uma área vazia da Área de Trabalho e escolha Novo › Pasta.", (t, d) => t === "file:created" && d.kind === "folder" && d.parentFolderId === desktopId(), "m4-create"],
        ["rename", "Digite o nome Trabalhos e pressione Enter.", (t, d) => (t === "file:renamed" || t === "file:created") && fold(d.name) === "trabalhos" && d.parentFolderId === desktopId(), null],
        ["delete", "Clique com o botão direito na pasta Trabalhos e escolha Excluir.", (t, d) => t === "file:deleted" && fold(d.name) === "trabalhos", "m4-delete"],
        ["restore", "Abra a Lixeira (ícone na Área de Trabalho), clique na pasta Trabalhos e depois em Restaurar os itens selecionados, na barra de cima da janela.", (t, d) => t === "recycle:restored" && fold(d.item?.name) === "trabalhos", "m4-restore"],
      ],
      quiz: q("Você excluiu uma pasta sem querer. Onde ela está?", ["Sumiu para sempre.", "Na Lixeira: dá para restaurar para o lugar de onde saiu.", "Na pasta Downloads."], 1, ["Ainda não: ela só some de vez se você esvaziar a Lixeira.", "Correto! Abra a Lixeira, selecione a pasta e clique em Restaurar os itens selecionados.", "Excluir não manda para Downloads."]) },

    { title: "Wi-Fi e volume pela área de notificação", icon: G("wifi_1"),
      description: "No canto direito da barra fica a área de notificação: rede, volume, bateria e relógio. No Windows 10, cada ícone abre o seu próprio painel.",
      goal: "Conecte-se à rede REDE_OSLAB, baixe o volume para 30 ou menos e deixe o som sem áudio.",
      example: "A chave de segurança do Wi-Fi REDE_OSLAB é oslab2026.",
      w11: "No Windows 11, rede, volume e bateria viraram um botão só, que abre as Configurações rápidas.",
      steps: [
        ["wifi", "Clique no ícone de rede (ondas do Wi-Fi), escolha REDE_OSLAB e clique em Conectar. Se pedir a chave de segurança, digite oslab2026 e clique em Avançar.", (t, d) => t === "wifi:connected" && d.ssid === "REDE_OSLAB", "m5-wifi"],
        ["volume", "Clique no ícone do alto-falante e arraste a barra até 30 ou menos.", (t, d) => t === "volume:changed" && d.volume <= 30, "m5-volume"],
        ["mute", "No mesmo painel, clique no desenho do alto-falante (à esquerda da barra) para deixar sem áudio.", (t, d) => t === "volume:changed" && d.muted, "m5-mute"],
      ],
      quiz: q("No Windows 11, onde ficam o Wi-Fi e o volume?", ["Juntos em um painel só: as Configurações rápidas.", "Só no Painel de Controle.", "No Menu Iniciar."], 0, ["Correto! No Windows 10 cada ícone abre um painel separado.", "Dá para configurar lá, mas o atalho rápido fica na barra de tarefas.", "No Iniciar ficam os aplicativos."]) },

    { title: "Configurações: Sistema › Sobre", icon: G("settings"),
      description: "Para saber a edição do Windows, o processador e a memória RAM, o técnico abre Configurações › Sistema › Sobre. No Windows 10, Configurações abre em uma página inicial com blocos.",
      goal: "Abra as Configurações pelo Menu Iniciar, entre em Sistema e abra a página Sobre.",
      example: "Na página Sobre ficam a Edição do Windows, a Versão, o Processador e a RAM instalada.",
      w11: "No Windows 11, Configurações abre com um menu fixo à esquerda; Sobre fica no fim de Sistema, igual.",
      steps: [
        ["open", "Clique no botão Iniciar e na engrenagem Configurações, na barra da esquerda.", (t, d) => t === "w10:settings-page" && d.page === "home", "m6-open"],
        ["system", "Na página inicial das Configurações, clique no bloco Sistema.", (t, d) => t === "w10:settings-page" && d.page === "w10-display", "m6-system"],
        ["about", "Na lista da esquerda, desça até o fim e clique em Sobre.", (t, d) => t === "w10:settings-page" && d.page === "w10-about", "m6-about"],
      ],
      quiz: q("De acordo com a página Sobre, qual é a edição do Windows e quanta RAM este computador tem?", ["Windows 10 Home e 4,00 GB.", "Windows 10 Pro e 8,00 GB.", "Windows 11 Pro e 16,00 GB."], 1, ["Confira de novo: Edição fica em Especificações do Windows.", "Correto! Edição Windows 10 Pro e RAM instalada de 8,00 GB.", "Este computador está com o Windows 10."]) },

    { title: "Visão de Tarefas", icon: G("window"),
      description: "A Visão de Tarefas mostra todas as janelas abertas em miniatura. É o jeito mais fácil de trocar de janela quando há muitas abertas.",
      goal: "Abra o Explorador de Arquivos e o Bloco de Notas, abra a Visão de Tarefas e escolha o Explorador de Arquivos.",
      example: "No Windows de verdade, Windows + Tab também abre a Visão de Tarefas.",
      w11: "No Windows 11, o botão Visão de Tarefas tem outro desenho e as áreas de trabalho aparecem na parte de baixo.",
      steps: [
        ["explorer", "Abra o Explorador de Arquivos (ícone da pasta amarela na barra de tarefas).", (t, d) => t === "app:opened" && isExplorer(d.appId), "m7-explorer"],
        ["notepad", "Abra o Bloco de Notas (pesquise bloco na caixa de pesquisa).", (t, d) => t === "app:opened" && d.appId === "texteditor", null],
        ["taskview", "Clique no botão Visão de Tarefas, ao lado do círculo da Cortana.", (t) => t === "w10:taskview", "m7-taskview"],
        ["pick", "Clique na miniatura do Explorador de Arquivos para trazer a janela para a frente.", (t, d) => t === "w10:taskview-pick" && isExplorer(d.appId), "m7-pick"],
      ],
      quiz: q("Para que serve a Visão de Tarefas?", ["Para ver todas as janelas abertas e trocar de janela.", "Para ver a previsão do tempo.", "Para desligar o computador."], 0, ["Correto! Ela também cria outras áreas de trabalho.", "A previsão do tempo fica nos Widgets do Windows 11 ou na Web.", "Desligar fica em Iniciar › Energia."]) },

    { title: "Ajustar janelas lado a lado", icon: G("copy"),
      description: "Arraste uma janela pela barra de título até a borda da tela: ela ocupa metade da tela. É ótimo para comparar duas janelas lado a lado.",
      goal: "Coloque o Bloco de Notas na metade esquerda, o Explorador de Arquivos na metade direita e depois maximize o Bloco de Notas arrastando até o topo.",
      example: "Segure a barra de título e leve o ponteiro do mouse até encostar na borda. Solte quando aparecer o contorno transparente.",
      w11: "No Windows 11 dá para arrastar do mesmo jeito e ainda aparecem os Layouts de Ajuste ao parar o mouse no botão Maximizar.",
      steps: [
        ["left", "Abra o Bloco de Notas. Segure a barra de título (a parte de cima da janela) e arraste até o ponteiro encostar na borda esquerda da tela.", (t, d) => t === "w10:snap" && d.side === "left" && d.appId === "texteditor", "m8-left"],
        ["right", "Abra o Explorador de Arquivos e arraste a barra de título até a borda direita da tela.", (t, d) => t === "w10:snap" && d.side === "right" && isExplorer(d.appId), "m8-right"],
        ["top", "Arraste o Bloco de Notas pela barra de título até o topo da tela para maximizar.", (t, d) => t === "w10:snap" && d.side === "top" && d.appId === "texteditor", "m8-top"],
      ],
      quiz: q("O que acontece quando você arrasta uma janela até a borda esquerda da tela?", ["A janela fecha.", "A janela ocupa a metade esquerda da tela.", "A janela vai para a Lixeira."], 1, ["Fechar é no X do canto da janela.", "Correto! Arrastar até o topo maximiza a janela.", "Janelas não vão para a Lixeira: arquivos vão."]) },

    { title: "Fixar na barra de tarefas", icon: G("top_speed"),
      description: "Fixar um programa deixa o ícone sempre na barra de tarefas, mesmo fechado. Desafixar tira só o atalho: o programa continua instalado.",
      goal: "Fixe o Bloco de Notas na barra de tarefas e desafixe a Microsoft Store.",
      example: "O botão direito em um ícone da barra abre a lista de atalhos (Jump List).",
      w11: "No Windows 11 é igual, mas os ícones ficam centralizados na barra de tarefas.",
      steps: [
        ["open", "Abra o Bloco de Notas (pesquise bloco na caixa de pesquisa).", (t, d) => t === "app:opened" && d.appId === "texteditor", null],
        ["pin", "Clique com o botão direito no ícone do Bloco de Notas na barra de tarefas e escolha Fixar na barra de tarefas.", (t, d) => t === "w10:taskbar-pin" && d.appId === "texteditor" && d.pinned, "m9-pin"],
        ["unpin", "Clique com o botão direito no ícone da Microsoft Store (a sacola) na barra de tarefas e escolha Desafixar da barra de tarefas.", (t, d) => t === "w10:taskbar-pin" && d.appId === "msstore" && !d.pinned, "m9-unpin"],
      ],
      quiz: q("Você desafixou a Microsoft Store da barra de tarefas. O que aconteceu com ela?", ["Foi desinstalada.", "Continua instalada: só o atalho saiu da barra.", "Foi para a Lixeira."], 1, ["Desafixar não desinstala: para isso existe Programas e Recursos.", "Correto! Ela ainda abre pelo Menu Iniciar ou pela pesquisa.", "Programas não vão para a Lixeira."]) },

    { title: "Blocos do Menu Iniciar", icon: G("data_histogram"),
      description: "Os blocos (Live Tiles) só existem no Windows 10: você fixa, muda o tamanho (Pequeno, Médio, Largo, Grande) e desafixa.",
      goal: "Fixe o Prompt de Comando em Iniciar, deixe o bloco Largo e desafixe a Microsoft Store do Iniciar.",
      example: "O botão direito em um bloco mostra Desafixar de Iniciar, Redimensionar e Mais.",
      w11: "No Windows 11 os blocos saíram: ficaram os ícones Fixados, todos do mesmo tamanho.",
      steps: [
        ["pin", "Abra o Iniciar e a pasta Sistema do Windows. Clique com o botão direito em Prompt de Comando e escolha Fixar em Iniciar.", (t, d) => t === "w10:tile-pin" && d.appId === "terminal", "m10-pin"],
        ["resize", "Clique com o botão direito no novo bloco Prompt de Comando, aponte para Redimensionar e escolha Largo.", (t, d) => t === "w10:tile-resize" && d.appId === "terminal" && d.size === "wide", "m10-resize"],
        ["unpin", "Clique com o botão direito no bloco Microsoft Store e escolha Desafixar de Iniciar.", (t, d) => t === "w10:tile-unpin" && d.appId === "msstore", "m10-unpin"],
      ],
      quiz: q("O que mudou nos blocos do Iniciar no Windows 11?", ["Ficaram maiores.", "Saíram: o Windows 11 tem ícones Fixados, sem tamanhos.", "Viraram janelas."], 1, ["Não: eles deixaram de existir.", "Correto! Por isso o Iniciar do Windows 11 parece uma grade de ícones.", "Não viraram janelas: o Windows 11 tem ícones Fixados."]) },

    { title: "Pesquisa e botões da barra", icon: G("list_bar"),
      description: "A caixa de pesquisa ocupa bastante espaço. No Windows 10 você escolhe: caixa, só o ícone ou oculto. Também dá para esconder os botões da Cortana e da Visão de Tarefas.",
      goal: "Troque a caixa de pesquisa pelo ícone, esconda o botão da Cortana e depois volte a mostrar a caixa de pesquisa.",
      example: "Clique com o botão direito em uma parte vazia da barra de tarefas, longe dos ícones.",
      w11: "No Windows 11 a Cortana saiu da barra de tarefas e essas opções ficam em Configurações › Personalização › Barra de tarefas.",
      steps: [
        ["icon", "Clique com o botão direito em uma área vazia da barra de tarefas, aponte para Pesquisar e escolha Mostrar ícone de pesquisa.", (t, d) => t === "w10:search-mode" && d.mode === "icon", "m11-icon"],
        ["cortana", "Clique com o botão direito em uma área vazia da barra e clique em Mostrar o botão Cortana para desmarcar.", (t, d) => t === "w10:taskbar-toggle" && d.key === "cortana" && !d.on, "m11-cortana"],
        ["box", "Clique com o botão direito na barra, aponte para Pesquisar e escolha Mostrar caixa de pesquisa.", (t, d, c) => t === "w10:search-mode" && d.mode === "box" && c.icon, "m11-box"],
      ],
      quiz: q("O que aconteceu com a Cortana no Windows 11?", ["Saiu da barra de tarefas; no lugar entraram os Widgets.", "Ficou maior.", "Só aparece à noite."], 0, ["Correto! A barra do Windows 11 tem Iniciar, Pesquisar, Visão de Tarefas e Widgets.", "Ela saiu da barra de tarefas.", "Não existe isso."]) },

    { title: "Central de Ações e calendário", icon: G("panel_right"),
      description: "No Windows 10, a Central de Ações (o balão no canto direito) junta as notificações e os botões rápidos: Modo avião, Luz noturna, Bluetooth... O relógio abre o calendário.",
      goal: "Abra a Central de Ações, expanda os botões rápidos, ligue a Luz noturna e abra o calendário pelo relógio.",
      example: "A Luz noturna deixa a tela mais amarelada para descansar a vista à noite.",
      w11: "No Windows 11, os botões rápidos ficam nas Configurações rápidas e o relógio abre as notificações junto com o calendário.",
      steps: [
        ["open", "Clique no balão da Central de Ações, no canto direito da barra de tarefas (depois do relógio).", (t) => t === "w10:action-center", "m12-open"],
        ["expand", "Clique em Expandir para ver todos os botões rápidos.", (t, d) => t === "w10:action-center-expand" && d.expanded, "m12-expand"],
        ["night", "Clique em Luz noturna para ligar.", (t, d) => t === "w10:quick-action" && d.key === "night" && d.on, "m12-night"],
        ["calendar", "Clique no relógio da barra de tarefas para abrir o calendário.", (t) => t === "w10:calendar", "m12-calendar"],
      ],
      quiz: q("No Windows 11, onde ficam os botões rápidos como Wi-Fi e Modo avião?", ["Nas Configurações rápidas (botão de rede, som e bateria).", "No Menu Iniciar.", "No Painel de Controle."], 0, ["Correto! A Central de Ações foi dividida em duas: Configurações rápidas e notificações.", "O Iniciar mostra os aplicativos.", "O Painel de Controle não tem botões rápidos."]) },

    { title: "Menu de contexto completo", icon: G("more_horizontal"),
      description: "No Windows 10, o botão direito mostra o menu completo de uma vez: Exibir, Classificar por, Atualizar, Novo e outros.",
      goal: "Use o botão direito na Área de Trabalho para deixar os ícones pequenos, classificar por nome e voltar para ícones médios.",
      example: "Passe o mouse em Exibir ou Classificar por para abrir o submenu.",
      w11: "No Windows 11, o menu é menor e as opções antigas ficam em Mostrar mais opções (ou Shift + F10).",
      steps: [
        ["small", "Clique com o botão direito em uma área vazia da Área de Trabalho, aponte para Exibir e escolha Ícones pequenos.", (t, d) => t === "desktop:context-action" && d.action === "view-small", "m13-small"],
        ["name", "Clique com o botão direito de novo, aponte para Classificar por e escolha Nome.", (t, d) => t === "desktop:context-action" && d.action === "sort-name", "m13-name"],
        ["medium", "Volte ao normal: botão direito › Exibir › Ícones médios.", (t, d, c) => t === "desktop:context-action" && d.action === "view-medium" && c.small, "m13-medium"],
      ],
      quiz: q("No Windows 11, onde ficam as opções antigas do botão direito?", ["Em Mostrar mais opções (ou Shift + F10).", "Não existem mais.", "No Painel de Controle."], 0, ["Correto! O menu completo do Windows 10 continua lá, um clique a mais.", "Elas existem: ficam em Mostrar mais opções.", "Não: é no próprio menu do botão direito."]) },

    { title: "Painel de Controle", icon: "assets/win10/icons/control-panel-48.png",
      description: "O Painel de Controle é a tela clássica de configurações. O técnico ainda usa muito, por exemplo para desinstalar programas em Programas e Recursos.",
      goal: "Abra o Painel de Controle, mude Exibir por para Ícones grandes, abra Programas e Recursos e volte para a exibição por Categoria.",
      example: "Exibir por fica no canto superior direito do Painel de Controle.",
      w11: "No Windows 11 o Painel de Controle ainda existe, mas cada vez mais opções vão para as Configurações.",
      steps: [
        ["open", "Pesquise painel na caixa de pesquisa e abra o Painel de Controle.", (t, d) => t === "app:opened" && d.appId === "controlpanel", null],
        ["large", "No canto superior direito, clique em Exibir por: Categoria e escolha Ícones grandes.", (t, d) => t === "control-panel:viewby" && d.viewBy === "grandes", "m14-large"],
        ["features", "Clique em Programas e Recursos.", (t, d) => t === "control-panel:view" && d.view === "features", "m14-features"],
        ["category", "Clique em Início do Painel de Controle, depois em Exibir por: Ícones grandes e escolha Categoria.", (t, d, c) => t === "control-panel:viewby" && d.viewBy === "categoria" && c.features, "m14-category"],
      ],
      quiz: q("O que aconteceu com o Painel de Controle no Windows 11?", ["Foi apagado.", "Ainda existe, mas cada vez mais opções vão para as Configurações.", "Só abre com internet."], 1, ["Ele continua: pesquise Painel de Controle.", "Correto! Programas e Recursos, por exemplo, ainda abre por ele.", "Não precisa de internet."]) },

    { title: "Desafio final", icon: G("trophy"),
      description: "Agora junte o que aprendeu: pesquisa, Configurações, ajustar janelas e Central de Ações.",
      goal: "Pesquise e abra Configurações, abra Sistema › Sobre, ajuste a janela na metade esquerda e ligue e desligue o Modo avião pela Central de Ações.",
      example: "Se travar, use as dicas: cada passo já apareceu em uma missão anterior.",
      w11: "No Windows 11 o caminho até Sobre é o mesmo: Configurações › Sistema › Sobre.",
      steps: [
        ["settings", "Pesquise configurações na caixa de pesquisa e abra.", (t, d) => t === "w10:search-open" && d.appId === "settings", null],
        ["about", "Abra Sistema › Sobre.", (t, d) => t === "w10:settings-page" && d.page === "w10-about", null],
        ["snap", "Arraste a janela das Configurações pela barra de título até a borda esquerda da tela.", (t, d) => t === "w10:snap" && d.side === "left" && d.appId === "settings", null],
        ["airon", "Abra a Central de Ações (Expandir, se precisar) e ligue o Modo avião.", (t, d) => t === "w10:quick-action" && d.key === "airplane" && d.on, null],
        ["airoff", "Desligue o Modo avião para a internet voltar.", (t, d, c) => t === "w10:quick-action" && d.key === "airplane" && !d.on && c.airon, null],
      ],
      quiz: q("Um cliente com Windows 10 quer saber quanta memória RAM o computador tem. Qual caminho você ensina?", ["Iniciar › Configurações › Sistema › Sobre.", "Iniciar › Microsoft Store.", "Botão direito na Lixeira."], 0, ["Correto! Em Sobre aparece a RAM instalada.", "A Microsoft Store instala aplicativos.", "A Lixeira guarda arquivos excluídos."]) },
  ];

  const catalog = rows.map((row, i) => ({
    id: `w10-${i + 1}`, order: i + 1, title: row.title, description: row.description, goal: row.goal, example: row.example, w11: row.w11, icon: row.icon,
    category: ["Primeiros passos", "Dia a dia e Configurações", "Janelas e barra de tarefas", "Windows 10 × Windows 11"][Math.min(3, Math.floor(i / 3))],
    difficulty: i < 6 ? "Básico" : i < 12 ? "Intermediário" : "Avançado",
    steps: row.steps.map(([objectiveId, text, , print]) => ({ objectiveId, text, print: print ? P(print) : null })),
    objectives: row.steps.map(([id, label]) => ({ id, label })),
    checks: Object.fromEntries(row.steps.map(([id, , fn]) => [id, fn])),
    hints: [row.description, `Exemplo: ${row.example}`, row.steps.map(([, t]) => t).join(" ")], quiz: row.quiz, success: row.quiz.explanations[row.quiz.correct],
  }));
  const TOTAL = catalog.length;

  const clone = (v) => JSON.parse(JSON.stringify(v));
  const blank = () => ({ version: 1, completed: {}, active: null, totalScore: 0 });
  function load() { try { const v = JSON.parse(global.localStorage.getItem(KEY)); return v?.version === 1 && v.completed ? { ...blank(), ...v } : blank(); } catch (_) { return blank(); } }
  let progress = load();
  if (progress.active && !catalog.some((m) => m.id === progress.active.id)) progress.active = null;
  function save() { try { global.localStorage.setItem(KEY, JSON.stringify(progress)); } catch (_) { /* sem armazenamento */ } }
  function publish(reason) { save(); listeners.forEach((fn) => fn(clone(progress), reason)); O.assistantRobot?.render?.(); }
  const missionOf = (a = progress.active) => catalog.find((m) => m.id === a?.id);
  function getMissions() {
    return catalog.map((m, i) => ({ ...m, status: progress.active?.id === m.id && progress.active.phase !== "completed" ? "active" : progress.completed[m.id] ? "completed" : !i || progress.completed[catalog[i - 1].id] ? "available" : "locked" }));
  }

  // ---------------- preparar cada missão (também no Reiniciar missão) ----------------
  const closeApps = (...ids) => ids.forEach((id) => O.shell?.closeApp?.(id));
  function removeTrabalhos() {
    const fs = O.fileSystem;
    if (!fs) return;
    [...fs.list(desktopId()), ...fs.recycleItems()].filter((item) => fold(item.name) === "trabalhos").forEach((item) => fs.permanentlyDelete(item.id));
    O.shell?.refreshDesktop?.();
  }
  function prepare(order) {
    const w = O.win10;
    O.shell?.closeFlyouts?.();
    w?.toggleTaskView?.(false);
    // cada missão começa com a Área de Trabalho à vista (janelas minimizadas, como em Mostrar área de trabalho)
    (O.windowManager?.getWindows?.() || []).forEach((r) => O.windowManager.minimize(r.windowId));
    if (order === 4) removeTrabalhos();
    if (order === 5) { O.network?.setAirplaneMode?.(false); O.network?.setWifi?.(true); O.network?.disconnectWifi?.(); O.shell?.setVolume?.(70, false); }
    if (order === 6 || order === 15) closeApps("settings");
    if (order === 7 || order === 8) closeApps("explorer", "computer", "texteditor");
    if (order === 9) { w?.resetShell?.(["taskbar"]); closeApps("texteditor"); }
    if (order === 10) w?.resetShell?.(["tiles"]);
    if (order === 11) w?.resetShell?.(["taskbar"]);
    if (order === 12 || order === 15) { w?.resetShell?.(["actions"]); O.network?.setAirplaneMode?.(false); }
    if (order === 14) { try { global.localStorage.setItem("oslab.cpl.viewby.v1", "categoria"); } catch (_) { /* sem armazenamento */ } closeApps("controlpanel"); }
    if (order === 3) closeApps("controlpanel", "texteditor");
    if (order === 2) closeApps("taskmanager");
  }
  function start(id) {
    const mission = getMissions().find((m) => m.id === id);
    if (!mission || mission.status === "locked") return { ok: false, reason: "locked" };
    if (!O.win10?.isActive?.()) return { ok: false, reason: "win11" };
    if (progress.active?.id === id && progress.active.phase !== "completed" && progress.active.suspended) { O.activityCoordinator?.claim?.("w10-lab"); progress.active.suspended = false; }
    else {
      if (progress.active && !progress.active.suspended) stop();
      O.activityCoordinator?.claim?.("w10-lab");
      progress.active = { id, phase: "practice", suspended: false, checklist: {}, hintsUsed: 0, lastHint: null, feedback: null, notice: null, startedAt: Date.now() };
      prepare(mission.order);
    }
    publish("started"); O.assistantRobot?.expand?.(); return { ok: true };
  }
  function stop() { const a = progress.active; if (!a || a.suspended) return; a.suspended = true; O.activityCoordinator?.release?.("w10-lab"); publish("suspended"); }
  /** condições que precisam continuar valendo no fim */
  function guard(m) {
    const c = progress.active?.checklist || {};
    if (m.order === 9 && c.pin && !O.win10?.isTaskbarPinned?.("texteditor")) return "O Bloco de Notas saiu da barra de tarefas. Fixe de novo: botão direito no ícone › Fixar na barra de tarefas.";
    if (m.order === 15 && O.network?.getSnapshot?.().airplaneMode) return "O Modo avião ainda está ligado: desligue na Central de Ações para a internet voltar.";
    return null;
  }
  const ready = () => { const a = progress.active, m = missionOf(); return Boolean(a && m && m.objectives.every((o) => a.checklist[o.id]) && !guard(m)); };
  function evaluate() {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase === "completed") return;
    const g = guard(m); if (g) a.notice = g;
    const solved = ready();
    if (solved && a.phase !== "question") { a.phase = "question"; a.feedback = null; a.notice = null; O.assistantRobot?.expand?.(); }
    else if (!solved && a.phase === "question") a.phase = "practice";
    publish("objective");
  }
  /** avisos quando o aluno faz algo parecido, mas não o que a missão pede */
  function hint(m, type, d) {
    const o = m.order;
    if (o === 2 && type === "w10:start-jump" && d.letter !== "S") return `Você pulou para a letra ${d.letter}. A missão pede a letra S: clique em uma letra da lista e depois em S.`;
    if (o === 4 && type === "file:renamed" && d.parentFolderId === desktopId() && fold(d.name) !== "trabalhos") return `A pasta ficou com o nome ${d.name}. Clique com o botão direito nela, escolha Renomear e digite Trabalhos.`;
    if (o === 8 && type === "w10:snap" && d.side === "left" && d.appId !== "texteditor") return "Essa janela foi para a esquerda, mas a missão pede o Bloco de Notas na metade esquerda.";
    if (o === 9 && type === "w10:taskbar-pin" && d.appId === "texteditor" && !d.pinned) return "Você desafixou o Bloco de Notas. A missão pede para fixar: botão direito no ícone › Fixar na barra de tarefas.";
    if (o === 10 && type === "w10:tile-resize" && d.appId === "terminal" && d.size !== "wide") return `O bloco ficou ${({ small: "Pequeno", medium: "Médio", large: "Grande" })[d.size]}. A missão pede o tamanho Largo.`;
    if (o === 10 && type === "w10:tile-unpin" && d.appId === "terminal") return "Você desafixou o Prompt de Comando. Fixe de novo pela pasta Sistema do Windows e deixe o bloco Largo.";
    if (o === 11 && type === "w10:search-mode" && d.mode === "hidden") return "A pesquisa ficou Oculta. A missão pede primeiro Mostrar ícone de pesquisa.";
    if (o === 14 && type === "control-panel:viewby" && d.viewBy === "pequenos") return "Você escolheu Ícones pequenos. A missão pede Ícones grandes.";
    return null;
  }

  O.events.subscribe("oslab:event", ({ type, detail = {} }) => {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase !== "practice" || !m) return;
    let changed = false;
    m.objectives.forEach(({ id }) => { if (!a.checklist[id] && m.checks[id](type, detail, a.checklist)) { a.checklist[id] = true; a.notice = null; changed = true; } });
    const text = hint(m, type, detail);
    if (text) { a.notice = text; changed = true; O.assistantRobot?.expand?.(); }
    if (changed) evaluate();
  });

  function answer(index) {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase !== "question" || !ready() || !Number.isInteger(index) || index < 0 || index > 2) return { ok: false };
    const correct = index === m.quiz.correct;
    a.feedback = { index, correct, text: m.quiz.explanations[index] };
    if (correct) { a.phase = "completed"; progress.completed[a.id] = { score: 10, completedAt: Date.now() }; progress.totalScore = Object.keys(progress.completed).length * 10; }
    publish(correct ? "completed" : "answer-incorrect"); O.assistantRobot?.expand?.();
    return { ok: true, correct };
  }
  function finish(action = "return") {
    const a = progress.active, order = missionOf()?.order;
    if (!a || action === "next" && a.phase !== "completed") return { ok: false };
    const id = a.id; stop(); progress.active = null; publish("finished");
    if (action === "repeat") return start(id);
    if (action === "next" && order < TOTAL) return start(`w10-${order + 1}`);
    O.shell?.openApp?.("w10lab"); return { ok: true };
  }
  function useHint() {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase !== "practice") return;
    a.hintsUsed = Math.min(3, a.hintsUsed + 1); a.lastHint = m.hints[a.hintsUsed - 1];
    publish("hint"); O.assistantRobot?.expand?.();
  }
  function reset() { stop(); progress = blank(); publish("reset"); }
  O.activityCoordinator?.register?.("w10-lab", { isActive: () => Boolean(progress.active && !progress.active.suspended), stop });

  O.w10MissionCatalog = catalog;
  O.w10Lab = { TOTAL, getMissions, getProgress: () => clone(progress), start, stop, finish, restart: () => finish("repeat"), answer, useHint, reset, prepare, guard, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); } };
})(window);
