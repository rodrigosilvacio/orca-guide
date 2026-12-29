export const repo = "https://github.com/orca-app/orca";
const sample = `#include <orca.h>

static oc_canvas_renderer renderer;
static oc_canvas_context context;
static oc_surface surface;

ORCA_EXPORT void oc_on_init(void)
{
    oc_window_set_title(OC_STR8("Meu primeiro Orca"));
    oc_window_set_size((oc_vec2){400, 400});
    renderer = oc_canvas_renderer_create();
    surface = oc_canvas_surface_create(renderer);
    context = oc_canvas_context_create();
}

ORCA_EXPORT void oc_on_frame_refresh(void)
{
    oc_canvas_context_select(context);
    oc_set_color_rgba(0.03f, 0.08f, 0.15f, 1);
    oc_clear();
    oc_set_color_rgba(0.2f, 0.9f, 0.8f, 1);
    oc_circle_fill(200, 200, 80);
    oc_canvas_render(renderer, context, surface);
    oc_canvas_present(renderer, surface);
}`;
const build = `ORCA_DIR=$(orca sdk-path)
LIB="$ORCA_DIR/lib"
[ -f "$LIB/liborca_wasm.a" ] || LIB="$ORCA_DIR/bin"
clang --target=wasm32 -mbulk-memory -g -O2 \\
  -Wl,--no-entry -Wl,--export-dynamic \\
  --sysroot "$ORCA_DIR/orca-libc" \\
  -I "$ORCA_DIR/src" -I "$ORCA_DIR/src/ext" \\
  -L "$LIB" -lorca_wasm -o module.wasm src/main.c`;
const win = `$sdk = orca sdk-path
$lib = "$sdk/bin"
if (!(Test-Path "$lib/liborca_wasm.a")) { $lib = "$sdk/lib" }
clang --target=wasm32 -mbulk-memory -g -O2 "-Wl,--no-entry" "-Wl,--export-dynamic" --sysroot "$sdk/orca-libc" -I "$sdk/src" -I "$sdk/src/ext" -L "$lib" -lorca_wasm -o module.wasm src/main.c`;
export type Section = [string, string, string?, string?, string?];
export type Page = [string, string, string, Section[]];
export const pages: Page[] = [
  [
    "visao",
    "Conheça o Orca",
    "Entenda como um programa em C chega à tela.",
    [
      [
        "O que é o Orca?",
        "O Orca de orca-app.dev é uma plataforma para criar aplicativos gráficos. Você escreve em C no editor de sua escolha e usa o terminal para compilar e executar o projeto. Existem outros produtos com o mesmo nome, inclusive uma ferramenta de agentes de IA com comandos diferentes.",
      ],
      [
        "Do código à janela",
        "O Clang transforma o código C em um módulo WebAssembly (Wasm), um formato portátil de instruções. O comando orca bundle reúne o módulo, fontes e imagens em um pacote .orca. O runtime abre a janela, carrega o módulo e entrega eventos ao seu programa.",
      ],
      [
        "Quando usar",
        "Experimente o Orca para desenhar formas, prototipar interfaces ou explorar gráficos 3D. Se precisar de Linux, de outra linguagem com suporte oficial ou de acesso irrestrito ao disco, avalie essas limitações antes de começar.",
      ],
    ],
  ],
  [
    "instalacao",
    "Instalação",
    "Escolha seu sistema e marque cada etapa concluída.",
    [
      [
        "Prepare o compilador",
        "No macOS 13 ou posterior, instale o LLVM pelo Homebrew. O Clang da Apple não inclui o destino WebAssembly. O comando export vale para a sessão atual.",
        'brew install llvm\nexport PATH="$(brew --prefix llvm)/bin:$PATH"\nclang --version',
        "clang --version",
        "No Windows 10 ou posterior, abra o Visual Studio Installer, escolha Modificar e instale o componente C++ Clang Compiler. Abra um novo PowerShell e confira se o Clang é 11 ou superior.",
      ],
      [
        "Confira a biblioteca Wasm",
        "O comando abaixo mostra onde o Clang procura libclang_rt.builtins-wasm32.a. Confirme que o arquivo existe. Se faltar, baixe o pacote de builtins para wasm32 do [WASI SDK](https://github.com/WebAssembly/wasi-sdk/releases) e coloque o arquivo extraído no caminho indicado.",
        "clang --target=wasm32 -print-libgcc-file-name",
      ],
      [
        "Baixe o SDK",
        "Abra as [versões do Orca](" +
          repo +
          "/releases/latest). Escolha orca-mac-arm64.tar.gz para Apple Silicon ou orca-mac-x64.tar.gz para Intel. Extraia em uma pasta própria. No terminal, a partir da pasta que contém Orca.app, inclua o diretório do executável no PATH.",
        'export PATH="$PWD/Orca.app/Contents/MacOS:$PATH"',
        "tar -xzf orca-windows.tar.gz",
        "Baixe orca-windows.tar.gz nas [versões do Orca](" +
          repo +
          "/releases/latest). Extraia o pacote, adicione a pasta que contém orca.exe ao Path do usuário em Variáveis de Ambiente e abra outro PowerShell.",
      ],
      [
        "Verifique a instalação",
        "O primeiro comando deve informar a versão e o segundo, a pasta do SDK. Se aparecer “Unknown command”, consulte a seção de ajuda antes de continuar.",
        "orca version\norca sdk-path",
      ],
    ],
  ],
  [
    "primeiro",
    "Primeira aplicação",
    "Desenhe um círculo turquesa no centro de uma janela de 400 × 400 pixels.",
    [
      [
        "Crie o projeto",
        "Em uma pasta de trabalho, crie as pastas abaixo. Salve uma imagem PNG como icon.png na raiz de MeuApp e coloque os recursos opcionais em data.",
        "mkdir -p MeuApp/src MeuApp/data\ncd MeuApp",
        "mkdir MeuApp\ncd MeuApp\nmkdir src, data",
      ],
      [
        "Escreva o código",
        "Salve o exemplo didático em src/main.c. O runtime chama oc_on_init uma vez e oc_on_frame_refresh a cada quadro. O primeiro par de números em oc_circle_fill é o centro e o último é o raio.",
        sample,
      ],
      [
        "Compile o módulo",
        "Execute na raiz de MeuApp. O resultado esperado é module.wasm. O exemplo oficial Clock procura a biblioteca em lib no macOS e em bin no Windows. Estes comandos verificam os dois caminhos.",
        build,
        win,
      ],
      [
        "Abra a janela",
        "Depois da compilação, empacote e execute. Para experimentar, troque o raio de 80 para 120, compile e empacote novamente.",
        "orca bundle --name MeuApp --icon icon.png --resource-dir data module.wasm\norca run MeuApp.orca",
      ],
    ],
  ],
  [
    "eventos",
    "Eventos e memória",
    "Organize o estado da aplicação ao longo dos quadros.",
    [
      [
        "Ciclo de vida",
        "O runtime controla o laço principal. Exporte apenas os manipuladores necessários com ORCA_EXPORT. Use oc_on_init para carregar recursos e oc_on_resize para ajustar o layout.",
        'ORCA_EXPORT void oc_on_resize(u32 width, u32 height)\n{\n    oc_log_info("Janela: %u x %u", width, height);\n}',
      ],
      [
        "Mouse e teclado",
        "Mantenha um oc_input_state entre quadros. Passe os eventos a oc_input_process_event, consulte oc_key_down e as funções oc_mouse_* durante a atualização e chame oc_input_next_frame uma vez ao final do quadro. Veja o [exemplo Breakout](" +
          repo +
          "/tree/main/samples/breakout).",
      ],
      [
        "Memória temporária",
        "Use uma arena para agrupar alocações com a mesma duração. Para cálculos locais, delimite o uso de memória temporária com oc_scratch_begin e oc_scratch_end. Se o resultado precisar sobreviver ao bloco, aloque-o antes ou use oc_scratch_begin_next_arena com a arena de destino.",
      ],
    ],
  ],
  [
    "graficos",
    "Gráficos 2D e 3D",
    "Escolha uma superfície de desenho para o seu projeto.",
    [
      [
        "Canvas 2D",
        "Na primeira aplicação, insira este trecho entre oc_clear e oc_canvas_render. A cor e a largura valem para os comandos seguintes. oc_stroke traça o contorno do caminho e oc_fill preenche seu interior.",
        "oc_set_color_rgba(1, 1, 1, 1);\noc_set_width(3);\noc_move_to(80, 310);\noc_line_to(320, 310);\noc_stroke();",
      ],
      [
        "Imagens e fontes",
        "Inclua os arquivos em data. Carregue imagens uma vez com oc_image_create_from_path e desenhe com oc_image_draw. Para texto, crie uma fonte com oc_font_create_from_path, selecione-a com oc_set_font e use oc_text_fill. Veja Clock na galeria.",
      ],
      [
        "OpenGL ES",
        "Para controlar shaders e geometria 3D, crie a superfície na inicialização. Ative-a antes de emitir comandos GLES e troque os buffers ao fim de cada quadro. O Orca oferece um subconjunto do OpenGL ES 3.1.",
        "oc_surface surface = oc_gles_surface_create();\noc_gles_surface_make_current(surface);\n// Insira aqui os comandos de desenho GLES.\noc_gles_surface_swap_buffers(surface);",
      ],
    ],
  ],
  [
    "ui",
    "Interfaces gráficas",
    "Construa uma interface a partir de caixas e componentes.",
    [
      [
        "Monte um quadro",
        "Com o contexto de UI inicializado e size definido como oc_vec2, descreva os componentes entre o início e o fim do quadro. O botão devolve um sinal de interação.",
        'oc_ui_frame_begin(size);\noc_ui_sig sinal = oc_ui_button("salvar", "Salvar");\nif (sinal.clicked) { oc_log_info("Clique em Salvar"); }\noc_ui_frame_end();\noc_ui_draw();',
      ],
      [
        "Estilos e rolagem",
        "Agrupe os controles com oc_ui_box_begin_str8 e oc_ui_box_end. Use regras de estilo para aplicar cores e margens a grupos. Para rolagem vertical, configure OC_UI_OVERFLOW_Y com OC_UI_OVERFLOW_SCROLL na caixa. Consulte o [exemplo de UI](" +
          repo +
          "/tree/main/samples/ui) para inicialização e fontes.",
      ],
    ],
  ],
  [
    "arquivos",
    "Arquivos e permissões",
    "Entenda quais arquivos a aplicação pode acessar.",
    [
      [
        "Recursos do pacote",
        "Se data foi incluída com --resource-dir, o caminho /logo.png aponta para data/logo.png. Ao chamar oc_file_open, escolha os direitos de leitura ou escrita necessários. Verifique o resultado antes de usar oc_file_read ou oc_file_write e finalize com oc_file_close.",
      ],
      [
        "Arquivos externos",
        "Use oc_file_open_with_dialog para que a pessoa escolha um arquivo ou pasta na janela do sistema. Trate o cancelamento antes de prosseguir. A autorização se limita ao item selecionado.",
      ],
      [
        "Listar uma pasta",
        "Há duas assinaturas na documentação. O [cabeçalho consultado](" +
          repo +
          "/blob/c14be79/src/platform/io.h) recebe um identificador oc_file. Confira a versão do seu SDK.",
        "oc_file_list oc_file_listdir(oc_allocator* allocator, oc_file directory);",
      ],
    ],
  ],
  [
    "distribuicao",
    "Compilação e distribuição",
    "Transforme o módulo Wasm em um pacote para execução.",
    [
      [
        "Pacote .orca",
        "Depois de [compilar o módulo](#primeiro), defina o nome, o ícone e o diretório de recursos. Confira a presença de fontes e imagens antes de distribuir.",
        "orca bundle --name MeuApp --icon icon.png --resource-dir data module.wasm\norca run MeuApp.orca",
      ],
      [
        "Executável independente",
        "Adicione --standalone para distribuir o aplicativo com o runtime. No macOS, procure MeuApp.app. No Windows, mantenha MeuApp.exe junto aos arquivos da pasta gerada.",
        "orca bundle --standalone --name MeuApp --icon icon.png --resource-dir data module.wasm",
      ],
    ],
  ],
  [
    "exemplos",
    "Galeria de exemplos",
    "Explore o código dos projetos oficiais. Execute os comandos a partir da raiz do repositório.",
    [
      [
        "Obtenha os exemplos",
        "Com Git e o SDK instalados, use uma pasta de trabalho vazia. Confira se a versão dos exemplos é compatível com o SDK.",
        "git clone " + repo + ".git\ncd orca",
      ],
      ...["Clock", "Triangle", "UI", "Fluid", "Breakout"].map(
        (name, i): Section => {
          const dir = name.toLowerCase();
          return [
            name,
            [
              "Aprenda a posicionar os ponteiros com matrizes e desenhar texto.",
              "Veja como criar uma superfície GLES e girar um triângulo.",
              "Explore botões, menus e campos de texto.",
              "Estude uma simulação com múltiplas etapas de renderização.",
              "Observe como os eventos de entrada alteram a cena em 2D.",
            ][i] +
              " [Ver código no GitHub](" +
              repo +
              "/tree/main/samples/" +
              dir +
              ").",
            "cd samples/" + dir + "\n./build.sh\norca run " + name + ".orca",
            "cd samples/" + dir + "\n.\\build.bat\norca run " + name + ".orca",
          ];
        },
      ),
    ],
  ],
  [
    "ajuda",
    "Solução de problemas",
    "Diagnostique erros de instalação, compilação e execução.",
    [
      [
        "Comando desconhecido",
        "Se orca version falha, confira qual executável está ativo. Se a ajuda listar account e agent-context, você está usando outro Orca. Abra um terminal separado e invoque o executável do SDK gráfico pelo caminho completo.",
        "type -a orca\norca --help",
        "Get-Command orca -All\norca --help",
      ],
      [
        "Erro do wasm-ld",
        "Se faltar libclang_rt.builtins-wasm32.a, retorne à [instalação](#instalacao). Se faltar orca_wasm, confira as pastas lib e bin no caminho retornado por orca sdk-path.",
      ],
      [
        "Como ver os logs?",
        "Use ⌘ + Shift + D no macOS ou Ctrl + Shift + D no Windows. Se abriu o programa no terminal, veja as mensagens ali também.",
        'oc_log_info("Iniciando");\noc_log_warning("Fonte ausente");\noc_log_error("Falha ao carregar");',
      ],
      [
        "Limites da referência",
        "Use os [cabeçalhos do SDK](" +
          repo +
          "/tree/main/src) para confirmar máscaras de bits, assinaturas e tipos. Há inconsistências em oc_ui_attribute, oc_file_copy_flags e nos tipos de listas de strings. A implementação de oc_typed_list_push_front insere no início. Para imprimir oc_str8, use o formato abaixo.",
        'printf("%.*s", oc_str8_ip(s));',
      ],
    ],
  ],
];
