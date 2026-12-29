import { useState } from "react";
export function Flow() {
  const [step, setStep] = useState(0);
  return (
    <div className="flow">
      <div className="tabs">
        {["Código C", "Módulo Wasm", "Pacote .orca", "Janela"].map((s, i) => (
          <button
            key={s}
            onClick={() => setStep(i)}
            className={step === i ? "active" : ""}
          >
            {i + 1}. {s}
          </button>
        ))}
      </div>
      <p>
        {
          [
            "Edite src/main.c e inclua orca.h para acessar as funções do SDK.",
            "Compile com Clang para wasm32. O módulo contém as instruções do programa.",
            "Use orca bundle para reunir o módulo e os arquivos da pasta data.",
            "Com orca run, o runtime cria a janela e chama oc_on_init.",
          ][step]
        }
      </p>
    </div>
  );
}
export function Quiz() {
  const [answer, setAnswer] = useState(-1);
  return (
    <section className="flow">
      <h2>Teste seu conhecimento</h2>
      <p>Qual função o Orca chama para redesenhar a janela a cada quadro?</p>
      <div className="tabs">
        {["oc_on_init", "oc_on_frame_refresh", "oc_on_resize"].map((v, i) => (
          <button
            key={v}
            onClick={() => setAnswer(i)}
            className={answer === i ? "active" : ""}
          >
            {v}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {
          [
            "Essa função prepara a janela uma única vez. Tente outra opção.",
            "Correto! É aqui que o exemplo desenha e apresenta o círculo.",
            "Essa função responde a mudanças de tamanho. Tente outra opção.",
          ][answer]
        }
      </p>
    </section>
  );
}
const notes: Record<string, string> = {
  oc_circle_fill:
    "Desenha um círculo preenchido com a cor atual. Informe o centro (x, y) e o raio.",
  oc_rectangle_fill:
    "Preenche um retângulo a partir da posição, largura e altura.",
  oc_set_color_rgba:
    "Define vermelho, verde, azul e opacidade para os próximos desenhos.",
  oc_clear: "Limpa a superfície usando a cor atual.",
  oc_move_to: "Muda o ponto inicial do traçado sem desenhar uma linha.",
  oc_line_to: "Adiciona um segmento do ponto atual até a posição indicada.",
  oc_fill: "Preenche o caminho com a cor ativa.",
  oc_stroke: "Desenha o contorno do caminho.",
  oc_canvas_context_select:
    "Ativa um contexto de desenho e devolve o contexto anterior.",
  oc_canvas_render:
    "Executa os comandos gravados no contexto sobre a superfície.",
  oc_canvas_present: "Apresenta o quadro renderizado na janela.",
  oc_window_set_title: "Altera o título exibido na janela.",
  oc_window_set_size:
    "Ajusta as dimensões da janela com um vetor de dois componentes.",
  oc_file_open:
    "Abre um recurso do pacote com os direitos indicados. Confira o resultado antes de usar o arquivo.",
  oc_file_open_with_dialog:
    "Solicita acesso aos arquivos escolhidos pelo usuário. Verifique o botão retornado para identificar cancelamentos.",
  oc_file_listdir:
    "Lista o conteúdo da pasta. A assinatura exibida segue src/platform/io.h da revisão c14be79.",
  oc_file_read: "Lê até size bytes no buffer e informa a quantidade lida.",
  oc_file_write: "Grava dados e informa a quantidade de bytes gravados.",
  oc_file_close: "Fecha um arquivo aberto.",
  oc_ui_button:
    "Cria um botão com identificador e rótulo. Consulte clicked no sinal retornado.",
  oc_ui_frame_begin:
    "Inicia a composição da interface para as dimensões recebidas.",
  oc_ui_frame_end: "Encerra a descrição dos componentes do quadro.",
  oc_ui_draw: "Desenha a interface do quadro atual.",
  oc_log_info: "Escreve uma mensagem informativa no console.",
  oc_typed_list_push_front: "Insere um elemento no início da lista tipada.",
  oc_clock_time: "Devolve o tempo em segundos para o relógio selecionado.",
  oc_key_down: "Indica se a tecla consultada está pressionada.",
  oc_input_next_frame:
    "Avança o estado de entrada após o processamento do quadro.",
  oc_gles_surface_make_current:
    "Ativa a superfície para os próximos comandos OpenGL ES.",
  oc_gles_surface_swap_buffers: "Apresenta o quadro desenhado com OpenGL ES.",
};
export function Note({ value }: { value: string }) {
  const name = value.match(/\b(oc_\w+)\(/)?.[1];
  return name && notes[name] ? (
    <p style={{ marginTop: 28 }}>{notes[name]}</p>
  ) : null;
}
