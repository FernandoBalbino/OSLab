(function createProgsCatalog(global) {
  "use strict";
  // Trilha "Programas do PC Novo": os 15 programas mais baixados, com o site oficial, o instalador e o programa.
  // Carregado antes de js/install/software-state.js, que junta estes programas e instaladores aos dele.
  const O = global.OSLab = global.OSLab || {};
  const I = (id) => `assets/progs/icons/${id}.png`;

  // [id, nome, editor (Controle de Conta), versão, MB do download, MB instalado, arquivo, site, estilo do instalador, cor]
  const list = [
    {
      id: "driverbooster", name: "Driver Booster", window: "Driver Booster 13", publisher: "IObit", signer: "IObit Information Technology", version: "13.5.0", sizeMb: 32, installMb: 118,
      file: "driver_booster_setup.exe", host: "www.iobit.com", hosts: ["iobit.com"], base: "/pt/driver-booster", installer: "modern", color: "#e60012",
      category: "Atualizar drivers", keywords: ["driver booster", "driverbooster", "iobit"],
      result: ["Driver Booster 13 | Atualizador de drivers grátis para Windows", "Escaneie e atualize drivers desatualizados com 1 clique. Mais de 18 milhões de drivers verificados e componentes de jogos."],
      offer: { label: "Instalar também o Advanced SystemCare (recomendado)", checked: true },
      site: {
        kicker: "ATUALIZADOR DE DRIVERS GRÁTIS", title: "Driver Booster 13 Grátis", text: "Atualize drivers desatualizados com apenas um clique para deixar o PC mais estável, com som, vídeo, rede e jogos funcionando melhor.",
        cta: "Baixar grátis", note: "Windows 11/10/8.1/7 · 32 MB",
        features: [["Escaneia em segundos", "Encontra drivers desatualizados, ausentes ou com defeito no computador."], ["Ponto de restauração", "Cria um ponto de restauração antes de instalar, para voltar se algo der errado."], ["Drivers verificados", "Cada driver passa pela certificação WHQL da Microsoft e por uma verificação de segurança."], ["Componentes de jogos", "Atualiza componentes como DirectX e Visual C++ usados pelos jogos."]],
        about: ["A IObit desenvolve utilitários para Windows desde 2004, como o Driver Booster, o Advanced SystemCare e o IObit Uninstaller.", "Driver é o programa que ensina o Windows a conversar com uma peça do computador. Quando ele está velho, a peça pode funcionar mal."],
        facts: [["2004", "ano de fundação"], ["18 mi+", "drivers verificados"], ["38", "idiomas"]],
        req: ["Windows 11, 10, 8.1 ou 7", "300 MB livres no disco", "Conexão com a internet para baixar os drivers"],
        faq: [["O Driver Booster grátis é seguro?", "Sim, quando baixado do site oficial iobit.com. Ele cria um ponto de restauração antes de atualizar."], ["Preciso da versão PRO?", "Não. A versão grátis escaneia e atualiza os drivers manualmente, com um clique em Atualizar Agora."], ["Por que o instalador oferece outro programa?", "É uma oferta opcional de outro produto da empresa. Leia cada tela e desmarque o que você não quer."]],
      },
    },
    {
      id: "avast", name: "Avast One", window: "Avast One", publisher: "Avast", signer: "Gen Digital Inc.", version: "26.10", sizeMb: 9, installMb: 640,
      file: "avast_one_free_setup_online.exe", host: "www.avast.com", hosts: ["avast.com", "www.avast.com.br"], base: "/pt-br/free-antivirus-download", installer: "modern", color: "#ff7800",
      category: "Antivírus", keywords: ["avast", "antivirus", "antivirus gratis", "avast one", "avast free"],
      result: ["Antivírus GRÁTIS para PC | Baixe o Avast One 2026", "Proteção em tempo real contra vírus, golpes e ransomware. Antivírus gratuito para Windows, com Smart Scan e Proteção Web."],
      offer: { label: "Sim, instalar o navegador Avast Secure Browser", checked: true },
      site: {
        kicker: "ANTIVÍRUS GRATUITO", title: "Antivírus grátis para PC", text: "O Avast One protege seu computador contra vírus, ransomware e sites de golpe, sem custo e em tempo real.",
        cta: "Baixar grátis", note: "Para Windows 11 e 10 · Instalador on-line de 9 MB",
        features: [["Proteção em tempo real", "Os escudos analisam cada arquivo que você baixa ou abre."], ["Smart Scan", "Uma verificação que procura vírus, programas desatualizados e problemas de segurança."], ["Proteção Web", "Bloqueia sites falsos e links de golpe antes que eles abram."], ["Quarentena", "Arquivos perigosos ficam isolados e não conseguem fazer estragos."]],
        about: ["A Avast foi fundada em 1988 em Praga, na República Tcheca, e hoje faz parte da Gen Digital.", "Em 2026 o Avast One virou um aplicativo modular: o antivírus é grátis e outros recursos podem ser adicionados depois."],
        facts: [["1988", "fundação, em Praga"], ["24 h", "proteção em tempo real"], ["Grátis", "antivírus completo"]],
        req: ["Windows 11 ou 10 (64 bits)", "2 GB de RAM", "2 GB livres no disco"],
        faq: [["Posso ter dois antivírus?", "Não é recomendado. Dois antivírus brigam entre si e deixam o PC lento. Escolha um."], ["O que é a quarentena?", "Uma área isolada onde o antivírus guarda arquivos perigosos para eles não fazerem estragos."], ["Precisa pagar?", "Não. O antivírus é gratuito. Recursos extras, como VPN, são pagos e opcionais."]],
      },
    },
    {
      id: "winrar", name: "WinRAR", window: "WinRAR", publisher: "win.rar GmbH", signer: "win.rar GmbH", version: "7.23", sizeMb: 4, installMb: 11,
      file: "winrar-x64-723br.exe", host: "www.win-rar.com", hosts: ["win-rar.com", "rarlab.com", "www.rarlab.com"], base: "/br", installer: "winrar", color: "#7b3fa0",
      category: "Compactar e extrair", keywords: ["winrar", "win rar", "rar", "descompactar", "extrair rar", "abrir rar", "compactador"],
      result: ["WinRAR — Baixe a versão 7.23 em português", "WinRAR é o compactador de arquivos mais popular do mundo: abre arquivos RAR e ZIP, compacta e protege com senha."],
      site: {
        kicker: "COMPACTADOR DE ARQUIVOS", title: "WinRAR 7.23", text: "Compacte, extraia e proteja seus arquivos. O WinRAR abre RAR, ZIP, 7Z, ISO e muitos outros formatos.",
        cta: "Baixar WinRAR", note: "Português · 64 bits · 3,9 MB · Avaliação grátis de 40 dias",
        features: [["Arquivos menores", "Compacta pastas inteiras em um único arquivo, que ocupa menos espaço e é fácil de enviar."], ["Abre quase tudo", "RAR, ZIP, 7Z, CAB, ARJ, TAR, GZ, ISO e outros formatos."], ["Senha e criptografia", "Proteja um arquivo compactado com senha AES de 256 bits."], ["Recuperação", "Registros de recuperação ajudam a consertar arquivos danificados."]],
        about: ["O formato RAR foi criado por Eugene Roshal em 1993, e o WinRAR, a versão para Windows, chegou em 1995.", "Hoje o WinRAR é distribuído pela win.rar GmbH, na Alemanha. Ele pode ser testado de graça por 40 dias."],
        facts: [["1995", "primeira versão"], ["500 mi+", "usuários no mundo"], ["40 dias", "de avaliação grátis"]],
        req: ["Windows 11, 10, 8.1 ou 7", "64 bits", "12 MB livres no disco"],
        faq: [["O que é um arquivo .rar?", "Um arquivo que guarda vários arquivos dentro, compactados. Para usar, é preciso extrair."], ["O WinRAR é grátis?", "Ele pode ser avaliado por 40 dias. Depois, a licença é paga, e ele continua funcionando com um aviso."], ["Extrair aqui ou extrair para a pasta?", "\"Extrair para a pasta\" cria uma pasta com o nome do arquivo e deixa tudo organizado."]],
      },
    },
    {
      id: "acrobat", name: "Adobe Acrobat Reader", window: "Adobe Acrobat Reader", publisher: "Adobe", signer: "Adobe Inc.", version: "2025.001", sizeMb: 2, installMb: 680,
      file: "Reader_br_install.exe", host: "get.adobe.com", hosts: ["adobe.com", "www.adobe.com"], base: "/br/reader", installer: "adobe", color: "#eb1000",
      category: "Ler PDF", keywords: ["acrobat", "adobe reader", "acrobat reader", "leitor de pdf", "leitor pdf", "abrir pdf", "adobe"],
      result: ["Adobe Acrobat Reader: Leitor de PDF grátis | Adobe", "Baixe o Adobe Acrobat Reader, o leitor de PDF gratuito para ver, imprimir, comentar e assinar documentos PDF."],
      offers: [["mcafee-scan", "Sim, instale o utilitário gratuito McAfee Security Scan Plus para verificar o status da segurança do meu PC."], ["mcafee-connect", "Sim, instale o McAfee Safe Connect para me manter seguro on-line com uma VPN."]],
      site: {
        kicker: "LEITOR DE PDF GRATUITO", title: "Adobe Acrobat Reader", text: "O único visualizador de PDF gratuito que permite ler, pesquisar, imprimir e comentar documentos PDF.",
        cta: "Baixar o Acrobat Reader", note: "Windows 11 · Português do Brasil · Versão 2025.001",
        features: [["Leia em qualquer lugar", "Abra PDFs no computador e navegue pelas páginas com miniaturas e zoom."], ["Comente e destaque", "Destaque frases importantes e adicione comentários como notas adesivas."], ["Preencha e assine", "Preencha formulários e adicione sua assinatura em PDFs."], ["Imprima com qualidade", "O documento sai igual em qualquer impressora e computador."]],
        about: ["A Adobe foi fundada em 1982 por John Warnock e Charles Geschke, na Califórnia.", "Em 1993 a Adobe criou o formato PDF (Portable Document Format), que mostra o documento do mesmo jeito em qualquer computador."],
        facts: [["1993", "criação do PDF"], ["Grátis", "para ler e comentar"], ["2 bi+", "aparelhos com o Reader"]],
        req: ["Windows 11 ou 10", "2 GB de RAM", "900 MB livres no disco"],
        faq: [["O que são as ofertas opcionais?", "São programas de parceiros que vêm marcados. Se você não quer, desmarque antes de clicar em Baixar."], ["O Reader edita PDF?", "Ele lê, comenta, destaca, preenche e assina. Editar o texto do PDF é recurso pago."], ["Por que o PDF abre no Edge?", "Depois de instalar, o Reader pergunta se quer ser o aplicativo padrão para PDF."]],
      },
    },
    {
      id: "vlc", name: "VLC media player", window: "VLC media player", publisher: "VideoLAN", signer: "VideoLAN", version: "3.0.24", sizeMb: 44, installMb: 190,
      file: "vlc-3.0.24-win64.exe", host: "www.videolan.org", hosts: ["videolan.org"], base: "/vlc", installer: "nsis", color: "#ff8800",
      category: "Assistir vídeos", keywords: ["vlc", "videolan", "player de video", "reprodutor de video", "media player"],
      result: ["Página oficial do VLC media player para Windows - VideoLAN", "Baixe o VLC media player para Windows: o reprodutor de mídia livre e gratuito que toca quase todos os formatos de vídeo e áudio."],
      site: {
        kicker: "VIDEOLAN", title: "VLC media player", text: "VLC é um reprodutor multimídia livre e de código aberto, que toca a maioria dos arquivos de vídeo e áudio, DVDs, CDs e transmissões.",
        cta: "Baixar o VLC", note: "Versão 3.0.24 · Windows 64 bits · 44 MB",
        features: [["Toca tudo", "Arquivos, discos, webcams, dispositivos e transmissões, sem instalar codecs."], ["Roda em todo lugar", "Windows, Linux, Mac OS X, Unix, iOS, Android..."], ["Grátis de verdade", "Sem spyware, sem propaganda e sem rastreamento do usuário."], ["Modo escuro", "Desde a versão 3.0.23, o VLC tem tema escuro no Windows."]],
        about: ["O VideoLAN começou em 1996 como um projeto de estudantes da École Centrale Paris, na França.", "Hoje o VLC é feito por voluntários do mundo todo e mantido pela VideoLAN, uma organização sem fins lucrativos."],
        facts: [["1996", "início do projeto"], ["Livre", "código aberto (GPL)"], ["0", "propagandas"]],
        req: ["Windows 11, 10, 8.1 ou 7", "64 bits", "200 MB livres no disco"],
        faq: [["O VLC é grátis mesmo?", "Sim. Ele é software livre: grátis, sem propaganda e com o código aberto."], ["Como coloco legenda?", "No menu Legenda › Adicionar arquivo de legenda, escolha o arquivo .srt."], ["Cuidado com sites falsos", "Baixe só em videolan.org. Sites que pedem para instalar outro programa antes não são oficiais."]],
      },
    },
    {
      id: "notepadpp", name: "Notepad++", window: "Notepad++", publisher: "Notepad++", signer: "Notepad++", version: "8.9.8.1", sizeMb: 7, installMb: 14,
      file: "npp.8.9.8.1.Installer.x64.exe", host: "notepad-plus-plus.org", hosts: ["www.notepad-plus-plus.org"], base: "", installer: "nsis", color: "#90e59a",
      category: "Editar código", keywords: ["notepad++", "notepad plus", "notepadplusplus", "notepad", "editor de codigo", "editor de texto"],
      result: ["Notepad++", "Notepad++ é um editor de código-fonte e substituto do Bloco de Notas, gratuito, que suporta várias linguagens."],
      site: {
        kicker: "EDITOR DE CÓDIGO-FONTE GRATUITO", title: "Notepad++", text: "Notepad++ é um editor de texto e de código-fonte gratuito, para Windows, que suporta várias linguagens com destaque de sintaxe.",
        cta: "Baixar Notepad++ 8.9.8.1", note: "Instalador 64 bits · 6,6 MB · GPL",
        features: [["Destaque de sintaxe", "HTML, CSS, JavaScript, Python, PHP e mais de 80 linguagens coloridas."], ["Várias abas", "Abra vários arquivos ao mesmo tempo, um em cada aba."], ["Localizar e substituir", "Pesquise palavras em um arquivo ou em uma pasta inteira."], ["Leve e rápido", "Feito em C++ com a biblioteca Scintilla: abre em menos de um segundo."]],
        about: ["O Notepad++ foi criado por Don Ho em 2003 e é distribuído como software livre sob a licença GPL.", "Ele é usado por estudantes e programadores do mundo todo para escrever páginas, scripts e configurações."],
        facts: [["2003", "primeira versão"], ["80+", "linguagens"], ["Livre", "licença GPL"]],
        req: ["Windows 11, 10, 8.1 ou 7", "15 MB livres no disco"],
        faq: [["Qual a diferença para o Bloco de Notas?", "O Notepad++ mostra números de linha, cores no código, abas e muito mais."], ["Como salvar uma página da web?", "Arquivo › Salvar como, digite o nome terminando em .html e escolha a pasta."], ["Como ver a página no navegador?", "Use o menu Executar › Abrir no Chrome."]],
      },
    },
    {
      id: "cpuz", name: "CPU-Z", window: "CPU-Z", publisher: "CPUID", signer: "CPUID", version: "3.01", sizeMb: 3, installMb: 9,
      file: "cpu-z_3.01-en.exe", host: "www.cpuid.com", hosts: ["cpuid.com"], base: "/softwares/cpu-z", installer: "inno", color: "#2a5d9f",
      category: "Ver as peças", keywords: ["cpu-z", "cpuz", "cpu z", "cpuid", "ver processador", "ver pecas do pc", "configuracao do pc"],
      result: ["CPU-Z | Software | CPUID", "CPU-Z é um programa gratuito que reúne informações dos principais componentes do sistema: processador, placa-mãe, memória e vídeo."],
      site: {
        kicker: "CPUID · SYSTEM INFORMATION", title: "CPU-Z", text: "CPU-Z é um programa gratuito que reúne informações sobre os principais dispositivos do seu computador: processador, placa-mãe, memória e placa de vídeo.",
        cta: "Baixar CPU-Z 3.01", note: "Versão 3.01 · 20 de agosto de 2026 · Windows x86/x64",
        features: [["Processador", "Nome, número de núcleos e threads, frequência, cache e instruções."], ["Placa-mãe", "Fabricante, modelo, chipset e versão da BIOS."], ["Memória", "Tipo (DDR4, DDR5), tamanho, frequência e tempos de cada módulo."], ["Validação V3", "Desde a versão 3.01, faz mais de 100 verificações de saúde do PC."]],
        about: ["A CPUID é uma empresa francesa que lançou o CPU-Z em 2001. Ela também faz o HWMonitor e o PerfMonitor.", "Técnicos usam o CPU-Z para descobrir as peças de um computador sem precisar abrir o gabinete."],
        facts: [["2001", "primeira versão"], ["3.01", "maior atualização"], ["Grátis", "freeware"]],
        req: ["Windows 7 ou mais novo, atualizado", "x86, x64 ou ARM64"],
        faq: [["O CPU-Z muda alguma coisa no PC?", "Não. Ele só lê as informações das peças e mostra na tela."], ["Qual aba mostra a memória RAM?", "A aba Memory mostra o tipo e o total; a aba SPD mostra cada pente."], ["SETUP ou ZIP?", "O SETUP instala com atalhos. O ZIP é a versão portátil, que roda sem instalar."]],
      },
    },
    {
      id: "crystaldiskinfo", name: "CrystalDiskInfo", window: "CrystalDiskInfo 9.9.2 x64", publisher: "Crystal Dew World", signer: "Noriyuki Miyazaki", version: "9.9.2", sizeMb: 6, installMb: 18,
      file: "CrystalDiskInfo9_9_2.exe", host: "crystalmark.info", hosts: ["www.crystalmark.info"], base: "/pt/software/crystaldiskinfo", installer: "inno", color: "#3a7bd5",
      category: "Saúde do disco", keywords: ["crystaldiskinfo", "crystal disk", "crystaldisk", "saude do disco", "saude do ssd", "saude do hd", "smart do hd"],
      result: ["CrystalDiskInfo – Crystal Dew World", "Utilitário de HDD/SSD que mostra o estado de saúde e a temperatura dos discos com base no S.M.A.R.T."],
      offer: { label: "Instalar o aplicativo do parceiro (recomendado)", checked: true },
      site: {
        kicker: "CRYSTAL DEW WORLD", title: "CrystalDiskInfo", text: "Um utilitário de HDD/SSD que mostra o estado de saúde e a temperatura dos discos, com base no S.M.A.R.T.",
        cta: "Baixar CrystalDiskInfo", note: "Versão 9.9.2 · 25/07/2026 · Instalador e ZIP",
        features: [["Estado de saúde", "Bom, Cuidado ou Ruim: entenda num relance se o disco está bem."], ["Temperatura", "Disco quente demais estraga mais rápido."], ["S.M.A.R.T.", "Lista os atributos do disco, como setores realocados e horas ligado."], ["Alertas", "Avisa quando o estado de saúde muda."]],
        about: ["O CrystalDiskInfo é feito por hiyohiyo, no Japão, e foi publicado pela primeira vez em 2008.", "É software livre (licença MIT). Em outubro de 2026 passou de 100 milhões de downloads."],
        facts: [["2008", "primeira versão"], ["100 mi", "downloads"], ["MIT", "código aberto"]],
        req: ["Windows XP ou mais novo", "x86, x64 ou ARM64"],
        faq: [["O que significa Cuidado?", "O disco começou a dar sinais de desgaste. Faça backup dos arquivos importantes logo."], ["Qual versão baixar?", "A versão ZIP não tem propaganda. O instalador traz um aplicativo de parceiro que você pode desmarcar."], ["O que são setores realocados?", "Partes do disco que estragaram e foram trocadas por reservas. Se o número cresce, o disco está falhando."]],
      },
    },
    {
      id: "ccleaner", name: "CCleaner", window: "CCleaner", publisher: "Piriform", signer: "Piriform Software Ltd", version: "7.12", sizeMb: 78, installMb: 240,
      file: "ccsetup712.exe", host: "www.ccleaner.com", hosts: ["ccleaner.com"], base: "/pt-br/ccleaner", installer: "modern", color: "#d33a2c",
      category: "Limpar o PC", keywords: ["ccleaner", "c cleaner", "limpar pc", "limpeza do pc", "limpar computador", "arquivos temporarios"],
      result: ["CCleaner | Limpe e acelere o seu PC — baixe grátis", "Remova arquivos inúteis, rastreadores e libere espaço com a Verificação de Saúde. CCleaner 7 com nova interface."],
      offer: { label: "Sim, instale também o Avast Free Antivirus", checked: true },
      site: {
        kicker: "LIMPEZA E OTIMIZAÇÃO", title: "CCleaner 7", text: "Limpe arquivos inúteis, apague rastreadores e libere espaço no disco com a nova Verificação de Saúde.",
        cta: "Baixar grátis", note: "Windows 11/10 · Versão 7.12 · Gratuita",
        features: [["Verificação de Saúde", "Analisa privacidade, espaço, velocidade e segurança em um só lugar."], ["Limpeza Personalizada", "Escolha o que limpar: cache do navegador, Lixeira, temporários."], ["Desinstalador", "Remove programas que você não usa mais."], ["Nova interface", "O CCleaner 7 tem visual novo, com temas claro e escuro."]],
        about: ["O CCleaner foi criado em 2004 pela Piriform, em Londres. Em 2017 passou para a Avast e hoje faz parte da Gen Digital.", "Ele é um dos programas de limpeza mais usados do mundo."],
        facts: [["2004", "primeira versão"], ["7", "nova interface (2025)"], ["Grátis", "limpeza básica"]],
        req: ["Windows 11 ou 10", "ARM64 e x64", "400 MB livres no disco"],
        faq: [["Limpar o registro é necessário?", "Não. Limpe arquivos inúteis e a Lixeira; mexer no registro raramente ajuda."], ["O CCleaner apaga meus documentos?", "Não. Ele apaga arquivos temporários, cache e o que está na Lixeira."], ["Por que o instalador oferece outro programa?", "É uma oferta de parceiro marcada por padrão. Desmarque se você não quer."]],
      },
    },
    {
      id: "anydesk", name: "AnyDesk", window: "AnyDesk", publisher: "AnyDesk Software GmbH", signer: "AnyDesk Software GmbH", version: "9.8.0", sizeMb: 7, installMb: 7,
      file: "AnyDesk.exe", host: "anydesk.com", hosts: ["www.anydesk.com"], base: "/pt", installer: "portable", color: "#ef443b", portable: true,
      category: "Acesso remoto", keywords: ["anydesk", "any desk", "acesso remoto", "suporte remoto"],
      result: ["AnyDesk: o software de acesso remoto mais rápido", "Acesse e controle computadores à distância. Baixe o AnyDesk grátis para uso pessoal: não precisa instalar."],
      site: {
        kicker: "ACESSO REMOTO", title: "Acesse qualquer computador, de qualquer lugar", text: "Com o AnyDesk, o técnico ajuda o cliente à distância: vê a tela, usa o mouse e resolve o problema sem sair de casa.",
        cta: "Baixar agora", note: "Grátis para uso pessoal · 7 MB · Não precisa instalar",
        features: [["Leve e rápido", "Só 7 MB: baixa num instante e roda sem instalar."], ["Endereço AnyDesk", "Cada computador tem um número. Informe o seu para receber ajuda."], ["Permissões", "Quem recebe a conexão decide se aceita e o que o outro pode fazer."], ["Seguro", "Conexão criptografada com TLS 1.2 e verificação de identidade."]],
        about: ["A AnyDesk Software foi fundada em 2014 em Stuttgart, na Alemanha.", "Atenção: golpistas fingem ser do banco ou do suporte e pedem para você instalar o AnyDesk. Nunca aceite conexão de quem você não conhece."],
        facts: [["2014", "fundação"], ["7 MB", "tamanho"], ["Grátis", "uso pessoal"]],
        req: ["Windows 11, 10, 8.1 ou 7", "Conexão com a internet"],
        faq: [["Preciso instalar?", "Não. O AnyDesk roda direto do arquivo baixado. Se quiser, instale pela opção dentro do programa."], ["O que é o endereço AnyDesk?", "É o número do seu computador. O técnico digita esse número para se conectar a você."], ["Alguém pediu para eu instalar o AnyDesk. É seguro?", "Só se for alguém que você conhece e confia. Bancos e lojas nunca pedem acesso remoto."]],
      },
    },
    {
      id: "rufus", name: "Rufus", window: "Rufus 4.15.2290", publisher: "Akeo Consulting", signer: "Akeo Consulting", version: "4.15", sizeMb: 2, installMb: 2,
      file: "rufus-4.15.exe", host: "rufus.ie", hosts: ["www.rufus.ie"], base: "/pt_BR", installer: "portable", color: "#2c7ad6", portable: true,
      category: "Pendrive bootável", keywords: ["rufus", "pendrive bootavel", "pen drive bootavel", "pendrive de boot", "pendrive do windows", "formatar pc"],
      result: ["Rufus - Criar pendrives bootáveis facilmente", "Rufus é um utilitário que ajuda a formatar e criar pendrives inicializáveis, como pendrives de instalação do Windows."],
      site: {
        kicker: "", title: "Rufus", text: "Rufus é um utilitário que ajuda a formatar e criar pendrives inicializáveis (bootáveis), como pendrives de instalação do Windows ou do Linux.",
        cta: "Baixar rufus-4.15.exe", note: "Padrão · Windows x64 · 1,9 MB · 2026.06.30",
        features: [["Pendrive de instalação", "Crie um pendrive para instalar o Windows 11 a partir de um arquivo ISO."], ["Rápido", "Grava o pendrive mais rápido que outras ferramentas."], ["Personaliza o Windows", "Pode criar a conta local e pular perguntas de privacidade na instalação."], ["Portátil", "Não precisa instalar: é só abrir o arquivo."]],
        about: ["O Rufus é feito por Pete Batard (Akeo Consulting) e é software livre, sob a licença GPL versão 3.", "Técnicos usam o Rufus para formatar e reinstalar o Windows em computadores."],
        facts: [["2011", "primeira versão"], ["1,9 MB", "tamanho"], ["GPLv3", "código aberto"]],
        req: ["Windows 8 ou mais novo", "Um pendrive de 8 GB ou mais"],
        faq: [["O Rufus apaga o pendrive?", "Sim! Tudo o que está no pendrive é apagado. Faça backup antes."], ["Preciso instalar o Rufus?", "Não. O Rufus é portátil: abra o arquivo baixado e use."], ["Onde consigo o ISO do Windows?", "No site oficial da Microsoft, na página de download do Windows 11."]],
      },
    },
    {
      id: "revo", name: "Revo Uninstaller", window: "Revo Uninstaller 2.7.0", publisher: "VS Revo Group", signer: "VS Revo Group Ltd.", version: "2.7.0", sizeMb: 9, installMb: 32,
      file: "revosetup.exe", host: "www.revouninstaller.com", hosts: ["revouninstaller.com"], base: "", installer: "inno", color: "#1b75bc",
      category: "Desinstalar de vez", keywords: ["revo", "revo uninstaller", "desinstalador", "desinstalar programa", "remover programa"],
      result: ["Revo Uninstaller - Desinstale programas e remova sobras", "Revo Uninstaller Free remove programas indesejados e procura as sobras no registro e nas pastas depois da desinstalação."],
      site: {
        kicker: "DESINSTALADOR", title: "Revo Uninstaller Free", text: "Desinstale programas indesejados e apague as sobras que ficam no registro e nas pastas depois da desinstalação comum.",
        cta: "Baixar grátis", note: "Versão 2.7.0 · Freeware · Windows 11/10/8/7",
        features: [["Procura sobras", "Depois de desinstalar, varre o registro e as pastas atrás do que ficou para trás."], ["3 modos de busca", "Seguro, Moderado e Avançado."], ["Ponto de restauração", "Cria um ponto de restauração antes de remover o programa."], ["8 ferramentas extras", "Limpador de lixo, gerenciador de inicialização e mais."]],
        about: ["O Revo Uninstaller é feito pela VS Revo Group, da Bulgária.", "PCs novos costumam vir com programas de teste e jogos pré-instalados. O Revo ajuda a removê-los por completo."],
        facts: [["Free", "versão gratuita"], ["3", "modos de busca"], ["8", "ferramentas extras"]],
        req: ["Windows 11, 10, 8.1 ou 7", "35 MB livres no disco"],
        faq: [["Qual a diferença para desinstalar pelo Windows?", "O Revo faz a desinstalação normal e depois procura e apaga as sobras."], ["Posso apagar tudo o que ele encontrar?", "No modo Moderado, os itens em negrito são seguros para apagar."], ["E se der problema?", "Use o ponto de restauração que o Revo cria antes de desinstalar."]],
      },
    },
    {
      id: "zoom", name: "Zoom Workplace", window: "Zoom Workplace", publisher: "Zoom", signer: "Zoom Communications, Inc.", version: "6.6.5", sizeMb: 86, installMb: 410,
      file: "ZoomInstallerFull.exe", host: "www.zoom.com", hosts: ["zoom.com", "zoom.us", "www.zoom.us"], base: "/pt", installer: "zoom", color: "#0b5cff",
      category: "Reuniões on-line", keywords: ["zoom", "zoom workplace", "reuniao online", "reuniao on-line", "videoconferencia", "aula online"],
      result: ["Baixe o Zoom Workplace | Central de downloads do Zoom", "Baixe o aplicativo Zoom Workplace para Windows: reuniões, chat, quadro branco e muito mais."],
      site: {
        kicker: "ZOOM WORKPLACE", title: "Encontre-se com qualquer pessoa, em qualquer lugar", text: "Entre em reuniões e aulas on-line com vídeo e áudio de qualidade. Só o anfitrião precisa de conta.",
        cta: "Baixar", note: "Aplicativo Zoom Workplace para Windows · Versão 6.6.5 · 64 bits",
        features: [["Reuniões", "Até 100 participantes e 40 minutos por reunião no plano grátis."], ["Chat", "Converse com todos durante a reunião, sem interromper quem fala."], ["Compartilhar tela", "Mostre a sua tela para os outros participantes."], ["Reações", "Levante a mão para falar, sem atrapalhar a aula."]],
        about: ["A Zoom foi fundada em 2011 por Eric Yuan em San José, na Califórnia, e hoje se chama Zoom Communications.", "Na pandemia de 2020 o Zoom virou sinônimo de aula e reunião on-line."],
        facts: [["2011", "fundação"], ["100", "participantes no grátis"], ["40 min", "por reunião no grátis"]],
        req: ["Windows 11 ou 10", "Webcam e microfone", "Internet de banda larga"],
        faq: [["Preciso de conta para entrar numa aula?", "Não. Basta o ID da reunião e a senha que o professor passou."], ["Como falo sem atrapalhar?", "Use Reagir › Levantar a mão e espere o professor chamar."], ["Onde fica o chat?", "No botão Chat da barra de baixo da reunião."]],
      },
    },
    {
      id: "obs", name: "OBS Studio", window: "OBS 33.0.1 - Perfil: Sem título - Cenas: Sem título", publisher: "OBS Project", signer: "OBS Project", version: "33.0.1", sizeMb: 150, installMb: 470,
      file: "OBS-Studio-33.0.1-Windows-x64-Installer.exe", host: "obsproject.com", hosts: ["www.obsproject.com"], base: "/pt-br", installer: "nsis", color: "#302e31",
      category: "Gravar a tela", keywords: ["obs", "obs studio", "gravar tela", "gravar a tela", "gravador de tela", "fazer live", "transmitir ao vivo"],
      result: ["Open Broadcaster Software | OBS", "OBS Studio: programa livre e de código aberto para gravação de vídeo e transmissão ao vivo. Baixe para Windows, Mac ou Linux."],
      site: {
        kicker: "OPEN BROADCASTER SOFTWARE", title: "OBS Studio", text: "Programa livre e de código aberto para gravação de vídeo e transmissão ao vivo. Baixe e comece a gravar de forma rápida e fácil no Windows, Mac ou Linux.",
        cta: "Windows", note: "Versão 33.0.1 · Lançado em 23 de outubro de 2026",
        features: [["Cenas e fontes", "Monte cenas com captura de tela, câmera, imagens, textos e janelas."], ["Mixer de áudio", "Controle o som do computador e do microfone separadamente."], ["Gravar e transmitir", "Grave em MP4 ou faça live no YouTube e na Twitch."], ["Plugins", "Mais recursos com plugins da comunidade."]],
        about: ["O OBS Studio começou em 2012, criado por Hugh \"Jim\" Bailey, e hoje é mantido por voluntários do OBS Project.", "É software livre (GPLv2), usado por streamers, professores e youtubers do mundo todo."],
        facts: [["2012", "início"], ["33", "versão atual"], ["Livre", "GPLv2"]],
        req: ["Windows 11 ou 10 (64 bits)", "Placa de vídeo com DirectX 11", "4 GB de RAM"],
        faq: [["Onde fica a gravação?", "Por padrão, na pasta Vídeos do usuário."], ["Por que a tela fica preta?", "Adicione uma fonte em Fontes › + › Captura de tela."], ["Posso gravar só o som?", "Sim, mas para vídeo de aula use a Captura de tela com o microfone."]],
      },
    },
    {
      id: "steam", name: "Steam", window: "Steam", publisher: "Valve", signer: "Valve Corp.", version: "2026", sizeMb: 2, installMb: 820,
      file: "SteamSetup.exe", host: "store.steampowered.com", hosts: ["steampowered.com", "www.steampowered.com", "steam.com"], base: "/about", installer: "nsis", color: "#1b2838",
      category: "Jogos", keywords: ["steam", "valve", "jogos para pc", "loja de jogos"],
      result: ["Steam, a plataforma definitiva de jogos", "O Steam é a melhor maneira de jogar e conversar sobre jogos. Baixe o Steam e junte-se a milhões de jogadores."],
      site: {
        kicker: "", title: "Steam, a plataforma definitiva de jogos", text: "O Steam é a melhor maneira de jogar e conversar sobre jogos. Instale, jogue e acompanhe seus amigos.",
        cta: "Baixar o Steam", note: "Windows 11/10 · Também para macOS e Linux",
        features: [["Biblioteca", "Todos os seus jogos num só lugar, sempre atualizados."], ["Jogos grátis", "Centenas de jogos gratuitos para jogar."], ["Steam Guard", "Proteção da conta com código no celular."], ["Amigos e chat", "Converse e jogue com seus amigos."]],
        about: ["A Valve foi fundada em 1996 por Gabe Newell e Mike Harrington. O Steam foi lançado em 2003.", "Antes de comprar, confira a classificação indicativa e peça autorização a um responsável."],
        facts: [["2003", "lançamento do Steam"], ["100 mil+", "jogos"], ["Grátis", "para instalar"]],
        req: ["Windows 11 ou 10 (64 bits)", "Internet de banda larga", "Espaço livre para os jogos"],
        faq: [["O Steam é grátis?", "Sim. O programa é grátis; alguns jogos são pagos e outros gratuitos."], ["Como proteger minha conta?", "Ative o Steam Guard e nunca passe sua senha ou código para ninguém."], ["Vendem itens de jogo por fora. É seguro?", "Não. Negociar fora do Steam é um golpe comum."]],
      },
    },
  ];

  const norm = (s) => String(s || "").toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  list.forEach((p, index) => {
    p.order = index + 1;
    p.icon = I(p.id);
    p.installerName = p.portable ? p.file : `${p.name} Setup`;
    p.patterns = p.keywords.map((k) => new RegExp(`(^|[^a-z0-9+])${escapeRe(norm(k))}($|[^a-z0-9+])`));
  });
  const byId = (id) => list.find((p) => p.id === id) || null;
  const byHost = (host) => { const h = String(host || "").toLowerCase(); return list.find((p) => p.host === h || p.hosts.includes(h)) || null; };
  const byFile = (name) => list.find((p) => p.file.toLowerCase() === String(name || "").toLowerCase()) || null;
  /** qual programa a pesquisa procura (nome do programa ou da empresa) */
  function matchQuery(query) {
    const q = norm(query);
    if (!q) return null;
    let best = null, score = 0;
    list.forEach((p) => p.patterns.forEach((re, i) => { if (re.test(q)) { const s = p.keywords[i].length + (i === 0 ? 50 : 0); if (s > score) { score = s; best = p; } } }));
    return best;
  }
  const isGeneric = (query) => /(programas?|apps?|aplicativos?).*(pc|computador|notebook|windows)|pc novo|computador novo|programas essenciais|programas basicos/.test(norm(query));

  // para o estado de software (Programas e Recursos, Menu Iniciar, atalhos e downloads do navegador)
  const programs = Object.fromEntries(list.map((p) => [p.id, Object.freeze({ id: p.id, name: p.name, icon: p.icon, version: p.version, publisher: p.publisher, size: `${p.installMb} MB`, prog: true })]));
  const installers = Object.fromEntries(list.map((p) => [p.id, Object.freeze({ id: p.id, productName: p.name, fileName: p.file, totalMb: p.sizeMb, programIds: [p.id], icon: p.icon, durationMs: Math.round(Math.min(16000, 5000 + p.sizeMb * 70)), prog: true, portable: Boolean(p.portable) })]));

  O.progsCatalog = { list, byId, byHost, byFile, matchQuery, isGeneric, norm, programs, installers, TRAIL_ICON: "assets/progs/trail-icon.svg" };

  // cada programa vira um aplicativo do OSLab (só abre depois de instalado; os portáteis abrem pelo arquivo baixado)
  if (O.apps?.register) list.forEach((p) => O.apps.register(p.id, { title: p.name, icon: p.icon, address: p.name, task: p.id, installedOnly: true }));
})(window);
