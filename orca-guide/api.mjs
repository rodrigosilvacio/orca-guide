import fs from "node:fs";
const raw = fs.readFileSync("../API_REFERENCE.md", "utf8");
const titles = [
  "Álgebra",
  "Relógio",
  "Depuração",
  "Listas",
  "Memória",
  "Strings",
  "UTF-8",
  "Eventos",
  "Entrada",
  "Arquivos",
  "Diálogos",
  "Caminhos",
  "Canvas",
  "Superfície GLES",
  "Núcleo",
  "Componentes",
];
const notes = [
  "Represente pontos, dimensões e transformações com vetores e matrizes.",
  "Meça intervalos com duas leituras do mesmo relógio em segundos.",
  "Registre mensagens, filtre por nível ou interrompa a execução quando uma condição falhar.",
  "Insira, percorra e remova elementos de listas encadeadas.",
  "Reserve memória em arenas e libere em grupo os dados temporários.",
  "Monte, compare e divida textos com unidades de 8, 16 ou 32 bits.",
  "Converta sequências de bytes e pontos de código Unicode.",
  "Acompanhe a janela e o ciclo de vida da aplicação.",
  "Consulte teclas, posição do mouse e cliques no estado de entrada.",
  "Abra recursos, consulte permissões e transfira dados.",
  "Solicite ao usuário acesso a um arquivo fora do pacote.",
  "Separe nomes, extensões e diretórios.",
  "Desenhe formas, imagens e texto no contexto ativo.",
  "Ative uma superfície para comandos OpenGL ES e apresente o quadro.",
  "Organize caixas, sinais de interação, estilos e temas.",
  "Adicione botões, menus, seletores e campos de texto.",
];
const result = raw
  .split(/^### /m)
  .slice(1)
  .map((s, i) => {
    const group = [
      "Utilitários",
      "Aplicação",
      "Entrada e saída",
      "Gráficos",
      "Interface",
    ][i < 7 ? 0 : i < 9 ? 1 : i < 12 ? 2 : i < 14 ? 3 : 4];
    const items = [];
    for (const [, body] of s.matchAll(/```c\n([\s\S]*?)```/g)) {
      let entry = "";
      for (let line of body.split("\n")) {
        line = line.replace(/\/\/.*/, "").trimEnd();
        if (
          !line.trim() ||
          line.includes("oc_file_listdir(oc_allocator* allocator, oc_str8")
        )
          continue;
        entry += line + "\n";
        if (
          entry.split("(").length === entry.split(")").length &&
          entry.split("{").length === entry.split("}").length
        ) {
          items.push(entry.trim());
          entry = "";
        }
      }
      if (entry) items.push(entry.trim());
    }
    return { title: titles[i], group, note: notes[i], items };
  });
fs.writeFileSync("api.json", JSON.stringify(result, null, 2));
