(function createW7Trail(global) {
  "use strict";
  // Trilha "Windows 7 na prática": 15 missões de uso básico no Windows 7 do OSLab (logon, Menu Iniciar,
  // pastas, Aero Snap e Aero Peek, área de notificação e Painel de Controle). Os nomes aparecem sempre inteiros,
  // como na tela (Todos os Programas, Central de Rede e Compartilhamento, Painel de Controle...).
  const O = global.OSLab, listeners = new Set();
  const KEY = "oslab.w7.missions.v1";
  const q = (text, options, correct, explanations) => ({ text, options, correct, explanations });
  const fold = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const desktopId = () => O.fileSystem?.roots?.desktop;
  const documentsId = () => O.fileSystem?.roots?.documents;
  const P = (name) => `assets/w7lab/prints/${name}.jpg`;
  const G = (name) => `assets/learning/icons/${name}.svg`;
  const I = (name) => `assets/win7/icons/${name}-48.png`;

  // cada passo: [id, texto, quando conta (tipo do evento, detalhe, checklist) => boolean, print]
  const rows = [
    { title: "Bloquear e entrar", icon: G("lock_closed"),
      description: "Bloquear deixa os programas abertos, mas só entra quem sabe a senha. No Windows 7, o Bloquear fica na setinha ao lado do botão Desligar, no Menu Iniciar.",
      goal: "Bloqueie o computador pelo Menu Iniciar e entre de novo com a sua senha.",
      example: "No Windows de verdade, a tecla Windows + L também bloqueia. No simulador, use o Menu Iniciar.",
      now: "No Windows 10 e no 11, o Bloquear fica na foto da conta, no Menu Iniciar, e antes da senha aparece a Tela de bloqueio com a hora.",
      steps: [
        ["menu", "Clique no botão Iniciar (a bola com o logotipo do Windows) e depois na setinha ao lado do botão Desligar.", (t) => t === "w7:power-menu", "m1-menu"],
        ["lock", "No menu que abriu, clique em Bloquear.", (t) => t === "computer:locked", "m1-lock"],
        ["signin", "Digite a sua senha (a mesma que você usou para entrar no OSLab) e pressione Enter.", (t, d, c) => t === "w7:signed-in" && c.lock, "m1-signin"],
      ],
      quiz: q("O que acontece quando você bloqueia o Windows 7?", ["O computador desliga.", "Os programas continuam abertos, mas só entra quem sabe a senha.", "Os arquivos abertos são apagados."], 1, ["Bloquear não desliga: o botão Desligar é que desliga.", "Correto! Bloqueie sempre que sair de perto do computador.", "Nada é apagado: tudo continua do jeito que estava."]) },

    { title: "Todos os Programas", icon: G("apps"),
      description: "O Menu Iniciar do Windows 7 tem duas colunas: à esquerda, os programas usados há pouco e o botão Todos os Programas; à direita, as pastas (Documentos, Imagens, Computador) e o Painel de Controle.",
      goal: "Abra Todos os Programas, entre na pasta Acessórios e abra o Bloco de Notas.",
      example: "Os programas que vêm com o Windows (Bloco de Notas, Paint, Calculadora, Prompt de Comando) ficam na pasta Acessórios.",
      now: "No Windows 10 a lista de programas aparece direto, em ordem alfabética; no Windows 11 fica no botão Todos os aplicativos.",
      steps: [
        ["open", "Clique no botão Iniciar (a bola com o logotipo do Windows, no canto inferior esquerdo).", (t) => t === "start:opened", "m2-open"],
        ["all", "Clique em Todos os Programas, logo acima da caixa de pesquisa.", (t, d) => t === "w7:all-programs" && d.open, "m2-all"],
        ["folder", "Na lista, clique na pasta Acessórios para abrir.", (t, d) => t === "w7:start-folder" && d.key === "accessories" && d.open, "m2-folder"],
        ["app", "Dentro de Acessórios, clique em Bloco de Notas.", (t, d) => t === "app:opened" && d.appId === "texteditor", "m2-app"],
      ],
      quiz: q("Onde ficam o Bloco de Notas e o Prompt de Comando no Menu Iniciar do Windows 7?", ["Em Todos os Programas › Acessórios.", "Na Lixeira.", "Em Painel de Controle › Sistema."], 0, ["Correto! Acessórios guarda os programas que já vêm com o Windows.", "A Lixeira guarda arquivos excluídos.", "O Painel de Controle mostra configurações, não programas."]) },

    { title: "Pesquisar programas e arquivos", icon: G("folder_search"),
      description: "No Windows 7, a caixa Pesquisar programas e arquivos fica no pé do Menu Iniciar. Basta abrir o Iniciar e começar a digitar.",
      goal: "Pesquise o Painel de Controle e abra com um clique. Depois pesquise o Prompt de Comando e abra com a tecla Enter.",
      example: "Não precisa digitar o nome inteiro: painel já encontra o Painel de Controle.",
      now: "No Windows 10 a pesquisa fica na barra de tarefas (Digite aqui para pesquisar); no Windows 11, na lupa ao lado do botão Iniciar.",
      steps: [
        ["type", "Abra o Menu Iniciar e digite painel na caixa Pesquisar programas e arquivos.", (t, d) => t === "w7:search" && fold(d.query).startsWith("painel"), "m3-type"],
        ["open", "Nos resultados, em Programas, clique em Painel de Controle.", (t, d) => t === "w7:search-open" && d.appId === "controlpanel", "m3-open"],
        ["enter", "Abra o Menu Iniciar de novo, digite prompt e pressione Enter.", (t, d) => t === "w7:search-open" && d.appId === "terminal" && d.via === "enter", "m3-enter"],
      ],
      quiz: q("Onde fica a pesquisa no Windows 7?", ["Na caixa Pesquisar programas e arquivos, no pé do Menu Iniciar.", "Na Lixeira.", "Só dentro do Painel de Controle."], 0, ["Correto! Abra o Iniciar e comece a digitar.", "A Lixeira guarda arquivos excluídos.", "O Painel de Controle tem uma pesquisa só dele, mas a principal fica no Menu Iniciar."]) },

    { title: "Pastas na Área de Trabalho", icon: G("folder_add"),
      description: "Criar, renomear, excluir e restaurar pastas é o básico do dia a dia. Tudo começa no botão direito do mouse (no touchpad, toque com dois dedos).",
      goal: "Crie a pasta Trabalhos na Área de Trabalho, exclua e depois restaure pela Lixeira.",
      example: "Excluir manda para a Lixeira; de lá dá para restaurar para o mesmo lugar.",
      now: "No Windows 10 é igual. No Windows 11, o botão direito mostra um menu menor: Excluir e Renomear viram ícones no alto do menu.",
      steps: [
        ["create", "Clique com o botão direito em uma área vazia da Área de Trabalho, aponte para Novo e escolha Pasta.", (t, d) => t === "file:created" && d.kind === "folder" && d.parentFolderId === desktopId(), "m4-create"],
        ["rename", "Digite o nome Trabalhos e pressione Enter.", (t, d) => (t === "file:renamed" || t === "file:created") && fold(d.name) === "trabalhos" && d.parentFolderId === desktopId(), null],
        ["delete", "Clique com o botão direito na pasta Trabalhos e escolha Excluir.", (t, d) => t === "file:deleted" && fold(d.name) === "trabalhos", "m4-delete"],
        ["restore", "Abra a Lixeira (ícone na Área de Trabalho), clique na pasta Trabalhos e depois em Restaurar os itens selecionados.", (t, d) => t === "recycle:restored" && fold(d.item?.name) === "trabalhos", "m4-restore"],
      ],
      quiz: q("Você excluiu uma pasta sem querer. Onde ela está?", ["Sumiu para sempre.", "Na Lixeira: dá para restaurar para o lugar de onde saiu.", "Na pasta Downloads."], 1, ["Ainda não: ela só some de vez se você esvaziar a Lixeira.", "Correto! Abra a Lixeira, selecione a pasta e restaure.", "Excluir não manda para Downloads."]) },

    { title: "Windows Explorer e Bibliotecas", icon: I("libraries"),
      description: "O Windows Explorer é o programa das pastas. No Windows 7, a barra da esquerda mostra Bibliotecas (Documentos, Imagens, Músicas, Vídeos) e o Computador.",
      goal: "Abra o Windows Explorer, entre em Documentos e crie a pasta Provas.",
      example: "O botão Novo, na barra azul de cima da janela, cria uma pasta dentro da pasta aberta.",
      now: "No Windows 10 e 11 o programa se chama Explorador de Arquivos e abre no Acesso rápido (ou Início).",
      steps: [
        ["open", "Clique duas vezes em Windows Explorer, na Área de Trabalho (ou clique na pasta amarela da barra de tarefas).", (t, d) => t === "app:opened" && (d.appId === "explorer" || d.appId === "computer"), "m5-open"],
        ["create", "Na barra da esquerda da janela, clique em Documentos. Depois clique em Novo, na barra azul de cima, e escolha Pasta.", (t, d) => t === "file:created" && d.kind === "folder" && d.parentFolderId === documentsId(), "m5-create"],
        ["rename", "Digite o nome Provas e pressione Enter.", (t, d) => (t === "file:renamed" || t === "file:created") && d.kind !== "file" && fold(d.name) === "provas" && d.parentFolderId === documentsId(), null],
      ],
      quiz: q("No Windows 7, como se chama o programa que mostra as pastas e os arquivos?", ["Windows Explorer.", "Painel de Controle.", "Bloco de Notas."], 0, ["Correto! No Windows 10 e 11 ele virou Explorador de Arquivos.", "O Painel de Controle muda configurações.", "O Bloco de Notas escreve textos."]) },

    { title: "Exibir e Classificar os ícones", icon: G("more_horizontal"),
      description: "O botão direito na Área de Trabalho tem Exibir (tamanho dos ícones) e Classificar por (ordem dos ícones).",
      goal: "Deixe os ícones pequenos, classifique por nome e volte para ícones médios.",
      example: "Passe o mouse em Exibir ou Classificar por para abrir o submenu.",
      now: "No Windows 10 o menu é igual. No Windows 11 ele é menor, e as opções antigas ficam em Mostrar mais opções.",
      steps: [
        ["small", "Clique com o botão direito em uma área vazia da Área de Trabalho, aponte para Exibir e escolha Ícones pequenos.", (t, d) => t === "desktop:context-action" && d.action === "view-small", "m6-small"],
        ["name", "Clique com o botão direito de novo, aponte para Classificar por e escolha Nome.", (t, d) => t === "desktop:context-action" && d.action === "sort-name", "m6-name"],
        ["medium", "Volte ao normal: botão direito › Exibir › Ícones médios.", (t, d, c) => t === "desktop:context-action" && d.action === "view-medium" && c.small, "m6-medium"],
      ],
      quiz: q("Os ícones da Área de Trabalho estão enormes. O que você faz?", ["Botão direito na Área de Trabalho › Exibir › Ícones médios.", "Desliga o computador.", "Exclui os ícones."], 0, ["Correto! Exibir muda o tamanho dos ícones.", "Não precisa: é só uma configuração de exibição.", "Excluir apaga os atalhos; o certo é mudar em Exibir."]) },

    { title: "Fixar na barra de tarefas", icon: I("notepad"),
      description: "A barra de tarefas do Windows 7 (a superbarra) mostra só os ícones. Clicando com o botão direito em um ícone, abre a Lista de Atalhos, onde dá para fixar o programa.",
      goal: "Abra o Bloco de Notas, fixe na barra de tarefas pela Lista de Atalhos e feche a janela: o ícone continua na barra.",
      example: "Um programa fixado fica sempre na barra, mesmo fechado: é só clicar para abrir.",
      now: "No Windows 10 e 11 o menu do botão direito na barra também tem Fixar na barra de tarefas.",
      steps: [
        ["open", "Abra o Bloco de Notas (Iniciar › Todos os Programas › Acessórios, ou pesquise bloco).", (t, d) => t === "app:opened" && d.appId === "texteditor", null],
        ["pin", "Clique com o botão direito no ícone do Bloco de Notas na barra de tarefas e escolha Fixar este programa na barra de tarefas.", (t, d) => t === "w7:taskbar-pin" && d.appId === "texteditor" && d.pinned, "m7-pin"],
        ["close", "Feche a janela do Bloco de Notas no X vermelho, no canto superior direito.", (t, d, c) => t === "app:closed" && d.appId === "texteditor" && c.pin, "m7-close"],
      ],
      quiz: q("Para que serve fixar um programa na barra de tarefas?", ["Para ele ficar sempre na barra, mesmo fechado, e abrir com um clique.", "Para o programa nunca fechar.", "Para apagar o programa."], 0, ["Correto! É o atalho mais rápido para os programas que você mais usa.", "Ele fecha normalmente; só o ícone fica na barra.", "Fixar não apaga nada."]) },

    { title: "Aero Snap: lado a lado", icon: G("window"),
      description: "O Aero Snap encaixa as janelas: arraste pela barra de título até a borda esquerda ou direita para ocupar metade da tela, ou até o alto para maximizar.",
      goal: "Deixe o Bloco de Notas na metade esquerda, o Windows Explorer na metade direita e depois maximize o Bloco de Notas arrastando até o alto.",
      example: "No Windows de verdade, Windows + seta para a esquerda faz o mesmo que arrastar até a borda.",
      now: "No Windows 10 e 11 o encaixe continua; o Windows 11 ainda mostra os Layouts de Ajuste ao parar o mouse no botão Maximizar.",
      steps: [
        ["left", "Abra o Bloco de Notas, segure na barra de título (o alto da janela) e arraste até encostar o mouse na borda esquerda da tela. Solte quando aparecer o contorno.", (t, d) => t === "w7:snap" && d.side === "left" && d.appId === "texteditor", "m8-left"],
        ["right", "Abra o Windows Explorer e arraste a janela dele até a borda direita da tela.", (t, d) => t === "w7:snap" && d.side === "right" && (d.appId === "explorer" || d.appId === "computer"), "m8-right"],
        ["top", "Arraste o Bloco de Notas pela barra de título até o alto da tela para maximizar.", (t, d) => t === "w7:snap" && d.side === "top" && d.appId === "texteditor", "m8-top"],
      ],
      quiz: q("Como deixar duas janelas lado a lado no Windows 7?", ["Arrastar cada janela pela barra de título até a borda esquerda ou direita da tela.", "Fechar uma delas.", "Mudar a resolução da tela."], 0, ["Correto! É o Aero Snap.", "Fechando, você só vê uma janela.", "A resolução não encaixa janelas."]) },

    { title: "Aero Peek e Mostrar área de trabalho", icon: G("panel_right"),
      description: "No canto direito da barra de tarefas, depois do relógio, fica o botão Mostrar área de trabalho. Parando o mouse nele, as janelas ficam transparentes (Aero Peek); clicando, todas são minimizadas.",
      goal: "Abra o Computador, espie a Área de Trabalho com o Aero Peek, mostre a Área de Trabalho e traga as janelas de volta.",
      example: "Clicar de novo no botão Mostrar área de trabalho devolve as janelas como estavam.",
      now: "No Windows 10 e 11 o botão continua no canto direito da barra, só que mais fino.",
      steps: [
        ["open", "Clique duas vezes em Computador, na Área de Trabalho.", (t, d) => t === "app:opened" && d.appId === "computer", null],
        ["peek", "Pare o mouse sobre o botão Mostrar área de trabalho (o retângulo no canto direito da barra, depois do relógio) e espere as janelas ficarem transparentes.", (t) => t === "w7:peek", "m9-peek"],
        ["hide", "Clique nesse botão para minimizar todas as janelas.", (t, d, c) => t === "w7:show-desktop" && !d.restored && c.open, "m9-hide"],
        ["back", "Clique no mesmo botão de novo para as janelas voltarem.", (t, d, c) => t === "w7:show-desktop" && d.restored && c.hide, "m9-back"],
      ],
      quiz: q("Para que serve o botão no canto direito da barra de tarefas do Windows 7?", ["Mostrar a Área de Trabalho (e espiar com o Aero Peek).", "Desligar o computador.", "Abrir o Painel de Controle."], 0, ["Correto! Um clique minimiza tudo; outro clique devolve as janelas.", "Desligar fica no Menu Iniciar.", "O Painel de Controle fica no Menu Iniciar."]) },

    { title: "Wi-Fi pela área de notificação", icon: G("wifi_1"),
      description: "No canto direito da barra fica a área de notificação: rede, volume, Central de Ações e relógio. O ícone das barrinhas abre a lista de redes sem fio.",
      goal: "Conecte-se à rede REDE_OSLAB e abra a Central de Rede e Compartilhamento.",
      example: "A chave de segurança do Wi-Fi REDE_OSLAB é oslab2026.",
      now: "No Windows 10 o ícone de rede abre um painel parecido; no Windows 11, rede, volume e bateria ficam juntos nas Configurações rápidas.",
      steps: [
        ["flyout", "Clique no ícone de rede (as barrinhas), na área de notificação.", (t) => t === "w7:network-flyout", "m10-flyout"],
        ["wifi", "Clique em REDE_OSLAB e depois em Conectar. Quando pedir, digite a chave de segurança oslab2026 e clique em OK.", (t, d) => t === "wifi:connected" && d.ssid === "REDE_OSLAB", "m10-wifi"],
        ["center", "Abra o ícone de rede de novo e clique em Abrir a Central de Rede e Compartilhamento.", (t, d) => t === "control-panel:view" && d.view === "central-rede", "m10-center"],
      ],
      quiz: q("No Windows 7, onde você vê se está conectado e abre a Central de Rede e Compartilhamento?", ["No ícone de rede da área de notificação.", "Na Lixeira.", "No Bloco de Notas."], 0, ["Correto! O mesmo ícone mostra as redes e leva à Central de Rede e Compartilhamento.", "A Lixeira guarda arquivos excluídos.", "O Bloco de Notas escreve textos."]) },

    { title: "Volume e Mixer de Volume", icon: G("speaker_2"),
      description: "O ícone do alto-falante abre a barra de volume. O Mixer de Volume mostra o volume de cada programa separado.",
      goal: "Baixe o volume para 30 ou menos, deixe sem áudio e abra o Mixer de Volume.",
      example: "Clicar no desenho do alto-falante, embaixo da barra, liga e desliga o som.",
      now: "No Windows 10 a barra de volume fica deitada; no Windows 11, o volume fica nas Configurações rápidas.",
      steps: [
        ["volume", "Clique no ícone do alto-falante e arraste a barra para baixo até 30 ou menos.", (t, d) => t === "volume:changed" && d.volume <= 30, "m11-volume"],
        ["mute", "Clique no desenho do alto-falante, embaixo da barra, para deixar sem áudio.", (t, d) => t === "volume:changed" && d.muted, "m11-mute"],
        ["mixer", "Clique em Mixer, no pé do painel de volume.", (t) => t === "w7:mixer", "m11-mixer"],
      ],
      quiz: q("Um programa está muito alto e os outros estão bons. Onde você ajusta só ele no Windows 7?", ["No Mixer de Volume.", "No Bloco de Notas.", "Desligando o computador."], 0, ["Correto! O Mixer de Volume tem uma barra para cada programa.", "O Bloco de Notas não mexe no som.", "Não precisa desligar."]) },

    { title: "Relógio, calendário e Data e Hora", icon: G("timer"),
      description: "Clicando no relógio da barra de tarefas, o Windows 7 mostra o calendário e um relógio de ponteiros. Por ali também se acerta a data e a hora.",
      goal: "Abra o calendário, vá para o próximo mês e abra Alterar configurações de data e hora.",
      example: "As setinhas do calendário passam os meses para frente e para trás.",
      now: "No Windows 10 o calendário é parecido; no Windows 11, o relógio abre as notificações junto com o calendário.",
      steps: [
        ["calendar", "Clique no relógio, no canto direito da barra de tarefas.", (t) => t === "w7:calendar", "m12-calendar"],
        ["month", "Clique na setinha da direita, ao lado do nome do mês, para ir para o próximo mês.", (t, d) => t === "w7:calendar-month" && d.step === 1, "m12-month"],
        ["datetime", "Clique em Alterar configurações de data e hora..., no pé do calendário.", (t) => t === "w7:datetime", "m12-datetime"],
      ],
      quiz: q("O relógio do computador está errado. Onde você acerta no Windows 7?", ["Relógio › Alterar configurações de data e hora...", "Na Lixeira.", "Em Todos os Programas › Jogos."], 0, ["Correto! A janela Data e Hora tem o fuso horário e o botão para alterar.", "A Lixeira guarda arquivos excluídos.", "Jogos não acertam o relógio."]) },

    { title: "Painel de Controle", icon: I("control-panel"),
      description: "O Painel de Controle é a tela de configurações do Windows 7. O técnico usa muito, por exemplo para desinstalar programas em Programas e Recursos.",
      goal: "Abra o Painel de Controle, mude Exibir por para Ícones grandes, abra Programas e Recursos e volte para a exibição por Categoria.",
      example: "Exibir por fica no canto superior direito do Painel de Controle.",
      now: "No Windows 10 e 11 o Painel de Controle ainda existe, mas muitas opções foram para as Configurações.",
      steps: [
        ["open", "Clique no botão Iniciar e depois em Painel de Controle, na coluna da direita.", (t, d) => t === "app:opened" && d.appId === "controlpanel", "m13-open"],
        ["large", "No canto superior direito, clique em Exibir por: Categoria e escolha Ícones grandes.", (t, d) => t === "control-panel:viewby" && d.viewBy === "grandes", "m13-large"],
        ["features", "Clique em Programas e Recursos.", (t, d) => t === "control-panel:view" && d.view === "features", "m13-features"],
        ["category", "Clique em Início do Painel de Controle, depois em Exibir por: Ícones grandes e escolha Categoria.", (t, d, c) => t === "control-panel:viewby" && d.viewBy === "categoria" && c.features, "m13-category"],
      ],
      quiz: q("No Windows 7, onde você desinstala um programa?", ["Painel de Controle › Programas e Recursos.", "Na Lixeira.", "No relógio."], 0, ["Correto! Selecione o programa e clique em Desinstalar.", "Arrastar o atalho para a Lixeira não desinstala o programa.", "O relógio mostra data e hora."]) },

    { title: "Computador › Propriedades", icon: I("this-pc"),
      description: "Clicando com o botão direito em Computador e escolhendo Propriedades, o Windows 7 mostra a edição do Windows, o processador e a memória RAM. De lá se abre o Gerenciador de Dispositivos.",
      goal: "Abra as Propriedades do Computador e, de lá, o Gerenciador de Dispositivos.",
      example: "A tela Sistema mostra a memória instalada (RAM) e se o Windows é de 32 ou 64 bits.",
      now: "No Windows 10 e 11 o mesmo caminho abre Configurações › Sistema › Sobre.",
      steps: [
        ["menu", "Clique com o botão direito no ícone Computador, na Área de Trabalho.", (t) => t === "w7:computer-menu", "m14-menu"],
        ["properties", "No menu, clique em Propriedades.", (t, d) => t === "control-panel:view" && d.view === "sistema7", "m14-properties"],
        ["devices", "Na barra da esquerda da tela Sistema, clique em Gerenciador de Dispositivos.", (t, d, c) => t === "app:opened" && d.appId === "devicemanager" && c.properties, "m14-devices"],
      ],
      quiz: q("Um cliente quer saber quanta memória RAM o computador com Windows 7 tem. Qual caminho você ensina?", ["Botão direito em Computador › Propriedades.", "Botão direito na Lixeira.", "Iniciar › Todos os Programas › Jogos."], 0, ["Correto! A tela Sistema mostra a memória instalada (RAM).", "A Lixeira guarda arquivos excluídos.", "Jogos não mostram a RAM."]) },

    { title: "Desafio final", icon: G("trophy"),
      description: "Agora junte o que aprendeu: pesquisa, Aero Snap, Central de Ações e Mostrar área de trabalho.",
      goal: "Pesquise e abra o Bloco de Notas com Enter, encaixe na metade esquerda, abra a Central de Ações pela bandeirinha e, no fim, mostre a Área de Trabalho.",
      example: "Se travar, use as dicas: cada passo já apareceu em uma missão anterior.",
      now: "No Windows 10 a Central de Ações virou um balão no canto direito; no Windows 11, ela se dividiu em Configurações rápidas e notificações.",
      steps: [
        ["search", "Abra o Menu Iniciar, digite bloco e pressione Enter.", (t, d) => t === "w7:search-open" && d.appId === "texteditor" && d.via === "enter", null],
        ["snap", "Arraste o Bloco de Notas pela barra de título até a borda esquerda da tela.", (t, d) => t === "w7:snap" && d.side === "left" && d.appId === "texteditor", null],
        ["action", "Clique na bandeirinha da área de notificação (a Central de Ações) e depois em Abrir a Central de Ações.", (t) => t === "w7:action-center-open", "m15-action"],
        ["desktop", "Clique no botão Mostrar área de trabalho, no canto direito da barra de tarefas.", (t, d, c) => t === "w7:show-desktop" && !d.restored && c.action, null],
      ],
      quiz: q("No Windows 7, o que avisa sobre problemas como backup e antivírus?", ["A Central de Ações (a bandeirinha da área de notificação).", "O relógio.", "O Bloco de Notas."], 0, ["Correto! A bandeirinha mostra as mensagens importantes do Windows.", "O relógio mostra data e hora.", "O Bloco de Notas escreve textos."]) },
  ];

  const catalog = rows.map((row, i) => ({
    id: `w7-${i + 1}`, order: i + 1, title: row.title, description: row.description, goal: row.goal, example: row.example, now: row.now, icon: row.icon,
    category: ["Primeiros passos", "Pastas e arquivos", "Janelas e barra de tarefas", "Área de notificação", "Painel de Controle e desafio"][Math.floor(i / 3)],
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
  function removeFolder(parentId, name) {
    const fs = O.fileSystem;
    if (!fs || !parentId) return;
    [...fs.list(parentId), ...fs.recycleItems()].filter((item) => fold(item.name) === name).forEach((item) => fs.permanentlyDelete(item.id));
    O.shell?.refreshDesktop?.();
  }
  function prepare(order) {
    O.shell?.closeFlyouts?.();
    global.document?.querySelectorAll?.(".w7-dialog").forEach((node) => node.remove());
    // cada missão começa com a Área de Trabalho à vista (janelas minimizadas, como em Mostrar área de trabalho)
    (O.windowManager?.getWindows?.() || []).forEach((r) => O.windowManager.minimize(r.windowId));
    if (order === 2 || order === 15) closeApps("texteditor");
    if (order === 3) closeApps("controlpanel", "terminal");
    if (order === 4) removeFolder(desktopId(), "trabalhos");
    if (order === 5) { removeFolder(documentsId(), "provas"); closeApps("explorer", "computer"); }
    if (order === 7) { O.win7?.resetShell?.(["taskbar"]); closeApps("texteditor"); }
    if (order === 8) closeApps("explorer", "computer", "texteditor");
    if (order === 9) closeApps("computer");
    if (order === 10) { O.network?.setAirplaneMode?.(false); O.network?.setWifi?.(true); O.network?.disconnectWifi?.(); closeApps("controlpanel"); }
    if (order === 11) O.shell?.setVolume?.(70, false);
    if (order === 13) { try { global.localStorage.setItem("oslab.cpl.viewby.v1", "categoria"); } catch (_) { /* sem armazenamento */ } closeApps("controlpanel"); }
    if (order === 14) closeApps("controlpanel", "devicemanager");
  }
  function start(id) {
    const mission = getMissions().find((m) => m.id === id);
    if (!mission || mission.status === "locked") return { ok: false, reason: "locked" };
    if (!O.win7?.isActive?.()) return { ok: false, reason: "os" };
    if (progress.active?.id === id && progress.active.phase !== "completed" && progress.active.suspended) { O.activityCoordinator?.claim?.("w7-lab"); progress.active.suspended = false; }
    else {
      if (progress.active && !progress.active.suspended) stop();
      O.activityCoordinator?.claim?.("w7-lab");
      progress.active = { id, phase: "practice", suspended: false, checklist: {}, hintsUsed: 0, lastHint: null, feedback: null, notice: null, startedAt: Date.now() };
      prepare(mission.order);
    }
    publish("started"); O.assistantRobot?.expand?.(); return { ok: true };
  }
  function stop() { const a = progress.active; if (!a || a.suspended) return; a.suspended = true; O.activityCoordinator?.release?.("w7-lab"); publish("suspended"); }
  /** condições que precisam continuar valendo no fim */
  function guard(m) {
    const c = progress.active?.checklist || {};
    if (m.order === 7 && c.pin && !O.win7?.isTaskbarPinned?.("texteditor")) return "O Bloco de Notas saiu da barra de tarefas. Abra de novo e fixe: botão direito no ícone › Fixar este programa na barra de tarefas.";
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
    if (o === 2 && type === "w7:start-folder" && d.open && d.key !== "accessories") return "Essa não é a pasta Acessórios. Feche e procure Acessórios na lista de Todos os Programas.";
    if (o === 4 && type === "file:renamed" && d.parentFolderId === desktopId() && fold(d.name) !== "trabalhos") return `A pasta ficou com o nome ${d.name}. Clique com o botão direito nela, escolha Renomear e digite Trabalhos.`;
    if (o === 5 && type === "file:created" && d.kind === "folder" && d.parentFolderId !== documentsId()) return "A pasta foi criada fora de Documentos. Clique em Documentos, na barra da esquerda, e crie a pasta Provas lá.";
    if (o === 5 && type === "file:renamed" && d.parentFolderId === documentsId() && fold(d.name) !== "provas" && fold(d.name) !== "nova pasta") return `A pasta ficou com o nome ${d.name}. Clique com o botão direito nela, escolha Renomear e digite Provas.`;
    if (o === 7 && type === "w7:taskbar-pin" && d.appId === "texteditor" && !d.pinned) return "Você desafixou o Bloco de Notas. A missão pede para fixar: botão direito no ícone › Fixar este programa na barra de tarefas.";
    if (o === 8 && type === "w7:snap" && d.side === "left" && d.appId !== "texteditor") return "Essa janela foi para a esquerda, mas a missão pede o Bloco de Notas na metade esquerda.";
    if (o === 13 && type === "control-panel:viewby" && d.viewBy === "pequenos") return "Você escolheu Ícones pequenos. A missão pede Ícones grandes.";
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
    if (action === "next" && order < TOTAL) return start(`w7-${order + 1}`);
    O.shell?.openApp?.("w7lab"); return { ok: true };
  }
  function useHint() {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase !== "practice") return;
    a.hintsUsed = Math.min(3, a.hintsUsed + 1); a.lastHint = m.hints[a.hintsUsed - 1];
    publish("hint"); O.assistantRobot?.expand?.();
  }
  function reset() { stop(); progress = blank(); publish("reset"); }
  O.activityCoordinator?.register?.("w7-lab", { isActive: () => Boolean(progress.active && !progress.active.suspended), stop });

  O.w7MissionCatalog = catalog;
  O.w7Lab = { TOTAL, getMissions, getProgress: () => clone(progress), start, stop, finish, restart: () => finish("repeat"), answer, useHint, reset, prepare, guard, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); } };
})(window);
