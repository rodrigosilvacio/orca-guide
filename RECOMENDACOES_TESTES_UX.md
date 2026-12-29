# Recomendações de testes, UX e melhorias

## Escopo da avaliação

Avaliação baseada em:

- `ORCA_SPEC.md`
- `API_REFERENCE.md`
- implementação em `orca-guide/`
- teste existente em `orca-guide/test.mjs`
- execução de `npm test`
- testes adicionais de navegação, responsividade, persistência e acessibilidade básica

## Resultado geral

A aplicação está funcional nos fluxos principais e apresenta alinhamento geral com a especificação:

- build de produção concluído;
- teste Playwright existente concluído;
- 16 módulos da API disponíveis;
- âncoras internas funcionando;
- navegação por hash funcionando;
- ausência de overflow horizontal nos principais cenários mobile avaliados;
- busca, favoritos, histórico, progresso, tema e cópia de código funcionando em condições normais.

O principal problema encontrado está na robustez da persistência local. Também existem melhorias importantes de acessibilidade e experiência no menu mobile, alternância de tema e modal de busca.

## Issues prioritários

### ISSUE-001 — Dados corrompidos no `localStorage` deixam a aplicação em branco

- **Prioridade:** Alta
- **Categoria:** Robustez / Persistência
- **Arquivo:** `orca-guide/main.tsx:68-70`

#### Evidência

A função `useSaved` executa `JSON.parse` diretamente:

```ts
JSON.parse(localStorage.getItem("og-" + key) ?? "null") ?? initial
```

Se qualquer valor persistido estiver inválido, o React falha durante a inicialização e a página deixa de renderizar.

#### Reprodução

1. Abrir o guia.
2. Executar no console:

   ```js
   localStorage.setItem("og-done", "not-json");
   ```

3. Recarregar a página.

Resultado atual: tela vazia e erro de parsing no console.

#### Recomendação

Criar um carregamento seguro:

- envolver o parse em `try/catch` restrito;
- remover a chave inválida;
- registrar aviso controlado, se necessário;
- retornar o valor inicial;
- considerar validar o tipo carregado, não apenas o JSON.

O mesmo tratamento deve ser aplicado às chaves:

- `og-light`
- `og-os`
- `og-done`
- `og-stars`
- `og-history`

### ISSUE-002 — Falha de escrita no `localStorage` não é tratada

- **Prioridade:** Média
- **Categoria:** Robustez / Persistência
- **Arquivo:** `orca-guide/main.tsx:72-77`

O setter grava diretamente no `localStorage`. Em modo privado, ambientes restritos ou quando a quota estiver cheia, a operação pode lançar exceção.

#### Recomendação

- tratar falhas de escrita;
- manter o estado visual mesmo quando a persistência não estiver disponível;
- informar o usuário apenas quando a persistência realmente falhar;
- não bloquear a navegação por causa de uma preferência local.

### ISSUE-003 — Estado do menu mobile não é exposto para tecnologias assistivas

- **Prioridade:** Média
- **Categoria:** Acessibilidade / UX
- **Arquivos:** `orca-guide/main.tsx:332-336`, `orca-guide/style.css:549-590`

O botão continua com `aria-label="Menu"` tanto aberto quanto fechado e não possui `aria-expanded`.

#### Recomendação

Adicionar:

```tsx
aria-expanded={menu}
aria-controls="mobile-navigation"
aria-label={menu ? "Fechar menu" : "Abrir menu"}
```

Também é recomendável adicionar um `id` e um rótulo acessível ao bloco de navegação lateral.

### ISSUE-004 — Alternância de tema não informa o estado atual

- **Prioridade:** Média
- **Categoria:** Acessibilidade / UX
- **Arquivo:** `orca-guide/main.tsx:324`

O botão possui nome acessível, mas não informa se o tema claro está ativo nem qual será o resultado da ação.

#### Recomendação

Usar uma destas alternativas:

- `aria-pressed={light}`;
- label dinâmico, como `Ativar tema claro` / `Ativar tema escuro`;
- texto visível adicional em telas menores.

### ISSUE-005 — Modal de busca sem nome acessível explícito

- **Prioridade:** Média
- **Categoria:** Acessibilidade
- **Arquivo:** `orca-guide/main.tsx:519+`

O elemento `dialog` não possui `aria-labelledby` ou `aria-label`, e o input depende apenas do placeholder:

```tsx
<input placeholder="Buscar páginas, comandos e funções" />
```

#### Recomendação

- adicionar um título acessível ao diálogo;
- associar o input a um `<label>`;
- manter o placeholder apenas como exemplo, não como único nome do campo;
- anunciar a quantidade de resultados encontrados;
- anunciar o estado “nenhum resultado”.

### ISSUE-006 — Menu mobile não possui gerenciamento completo de foco

- **Prioridade:** Média
- **Categoria:** Acessibilidade / UX
- **Arquivo:** `orca-guide/main.tsx:332+`

Ao abrir o menu, o foco não é movido para a navegação. Também não há retorno explícito do foco ao botão ao fechar nem contenção de foco dentro do menu.

#### Recomendação

- mover o foco para o primeiro item ao abrir;
- retornar o foco ao botão ao fechar;
- permitir fechamento por `Escape`;
- considerar focus trap enquanto o menu estiver aberto;
- impedir interação acidental com conteúdo atrás do menu em dispositivos móveis.

## Recomendações de UX

### Navegação

- Indicar claramente quando um link leva para fora do guia.
- Considerar abrir links externos em nova aba, principalmente links para GitHub e releases.
- Preservar o contexto do usuário ao retornar de uma página externa.
- Adicionar uma opção para limpar histórico e favoritos.
- Exibir uma mensagem útil quando não houver histórico ou favoritos.
- Avaliar breadcrumbs mais informativos nos módulos da API.

### Busca

- Mostrar a quantidade de resultados.
- Destacar o termo pesquisado nos resultados.
- Permitir navegação pelos resultados com `ArrowUp` e `ArrowDown`.
- Permitir confirmar e fechar com `Enter` e `Escape`.
- Adicionar um botão explícito para limpar o campo.
- Exibir o módulo e a seção de cada resultado com maior contexto.
- Considerar filtros por categoria: guia, API, exemplos e troubleshooting.

### Progresso

- Explicar a diferença entre concluir uma seção e concluir uma etapa de instalação.
- Mostrar uma mensagem de confirmação ao marcar uma página como concluída.
- Exibir uma indicação quando todas as páginas forem concluídas.
- Adicionar uma forma de reiniciar o progresso.
- Confirmar antes de apagar todo o progresso, favoritos ou histórico.

### Código e cópia

- Informar visualmente quando a cópia falhar.
- Oferecer alternativa de seleção manual sem depender apenas de `prompt`.
- Adicionar linguagem do bloco de código no DOM quando aplicável.
- Avaliar botão “Copiar tudo” para exemplos compostos por vários blocos.
- Manter uma área clicável maior para os controles de cópia em telas pequenas.

### Instalação

- Indicar de forma mais evidente qual sistema operacional está selecionado.
- Informar que a preferência do sistema é salva localmente.
- Adicionar links diretos para LLVM, WASI SDK e releases do Orca.
- Explicar melhor a diferença entre `lib` e `bin` no fluxo de compilação.
- Incluir uma seção de pré-requisitos antes da primeira etapa.
- Adicionar exemplos de mensagens de erro comuns e sua solução.

## Acessibilidade

### Recomendações imediatas

- Adicionar `aria-expanded` ao menu mobile.
- Adicionar `aria-pressed` ou estado equivalente ao botão de tema.
- Nomear explicitamente o `dialog` de busca.
- Associar inputs a labels.
- Garantir foco visível em links, botões, tabs e itens de navegação.
- Verificar contraste dos estados hover, active e disabled nos temas claro e escuro.
- Usar `aria-current="page"` no item de navegação atual.
- Usar `aria-current="step"` ou equivalente para a etapa ativa quando aplicável.

### Auditoria adicional recomendada

Executar uma ferramenta automatizada, como axe ou Lighthouse, e complementar com:

- navegação completa apenas por teclado;
- teste com VoiceOver no macOS;
- teste com zoom de 200%;
- teste em viewport de 320 px;
- teste com redução de movimento;
- teste com alto contraste do sistema.

## Performance

O build gera um HTML independente com aproximadamente:

- 891 KB sem compressão;
- 516 KB gzip.

Esse tamanho pode ser aceitável para distribuição offline, mas deve ser acompanhado.

### Possibilidades de melhoria

- reduzir dependências incluídas no bundle;
- avaliar carregamento sob demanda para módulos da API;
- reduzir ou comprimir dados redundantes em `api.json`;
- verificar o impacto de `highlight.js`;
- considerar realce de sintaxe apenas quando o bloco estiver visível;
- medir tempo de primeira renderização em máquinas mais lentas;
- acompanhar o tamanho do `dist/index.html` no CI.

## Conteúdo e consistência com a especificação

Os seguintes pontos foram encontrados e estão coerentes com a especificação:

- suporte documentado para macOS e Windows;
- ausência de suporte oficial para Linux;
- C como linguagem oficialmente suportada;
- uso de Clang para WebAssembly;
- necessidade de `libclang_rt.builtins-wasm32`;
- fluxo de compilação, empacotamento e execução;
- modelo de permissões de arquivos;
- avisos sobre irregularidades conhecidas da documentação;
- 16 módulos de referência da API.

### Melhorias de conteúdo

- adicionar data ou revisão da especificação exibida no guia;
- indicar quando uma informação vem de uma revisão específica do repositório;
- diferenciar visualmente informação oficial, inferência e ressalva de documentação;
- adicionar links para os exemplos oficiais em cada seção relevante;
- indicar explicitamente quais exemplos foram apenas documentados e quais foram executados;
- incluir uma tabela resumida de compatibilidade de sistema, compilador e SDK.

## Cobertura de testes recomendada

O teste existente valida principalmente um caminho feliz. Recomenda-se acrescentar casos para:

### Persistência

- `localStorage` vazio;
- JSON inválido;
- tipo inválido, como string onde era esperada lista;
- quota excedida;
- armazenamento indisponível;
- persistência após reload;
- isolamento entre preferências.

### Navegação

- hash inválido;
- hash de seção;
- navegação anterior e próxima;
- links de API de todos os 16 módulos;
- links internos de troubleshooting;
- abertura e fechamento do menu mobile;
- retorno ao início.

### Busca

- busca vazia;
- busca sem resultados;
- busca com acentos;
- busca por símbolo da API;
- busca por texto de conteúdo;
- confirmação com `Enter`;
- fechamento com `Escape`;
- navegação por teclado entre resultados.

### Responsividade

- 320 px;
- 375 px;
- 768 px;
- 1024 px;
- 1366 px;
- orientação paisagem em celular;
- ausência de overflow horizontal;
- legibilidade dos blocos de código;
- interação com tabs e botões em telas pequenas.

### Acessibilidade

- nomes acessíveis de todos os controles;
- foco visível;
- ordem de tabulação;
- estado do menu;
- estado do tema;
- anúncio de resultados da busca;
- anúncio de conclusão de etapas;
- leitura correta de headings.

### Erros em runtime

- captura de `pageerror`;
- erros de clipboard;
- falhas de `localStorage`;
- navegação para conteúdo inexistente;
- carregamento via `file://`;
- carregamento após alteração de preferências.

## Critérios sugeridos para considerar a próxima versão pronta

- nenhuma preferência inválida pode deixar a aplicação em branco;
- menu mobile deve expor estado e possuir fluxo de foco previsível;
- tema deve expor seu estado para leitores de tela;
- modal de busca deve possuir nome e campo acessíveis;
- testes automatizados devem cobrir persistência corrompida;
- testes devem cobrir todos os módulos da API;
- build deve continuar concluindo sem erros;
- tamanho do bundle deve ser monitorado;
- auditoria manual de teclado e leitor de tela deve ser realizada.

## Validações realizadas

Comando principal:

```bash
cd orca-guide
npm test
```

Resultado: build e teste Playwright concluídos com sucesso.

Também foram executadas verificações adicionais para:

- estados inválidos de `localStorage`;
- atalhos de teclado;
- busca;
- navegação por hash;
- todos os módulos da API;
- links internos;
- responsividade mobile;
- overflow horizontal;
- controles sem nome acessível;
- erros de runtime.
