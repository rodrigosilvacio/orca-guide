# Orca Guide

Abra [dist/index.html](dist/index.html) no navegador. O manual funciona sem servidor. Os links externos exigem internet. Favoritos, histórico, progresso, sistema e tema ficam no armazenamento local do navegador. Links copiados da versão local apontam para o caminho neste computador.

## Manutenção

Use Node.js 22.12 ou superior. Execute `npm ci` e `npm run dev` para editar. As páginas estão em content.ts, os complementos em extras.tsx e a ilustração em Art.tsx.

Execute `npm run reference` para reimportar os blocos C de ../API_REFERENCE.md. A importação mantém a ordem das 16 seções, remove comentários e escolhe a assinatura de oc_file_listdir com oc_file. Revise a ordem, as descrições e as declarações após qualquer alteração da fonte.

Execute `npm run build` para gerar o HTML independente. `npm test` também executa um teste de navegação no Chrome instalado, via Playwright.

## Escopo

O conteúdo segue ORCA_SPEC.md e API_REFERENCE.md. As consultas adicionais a [Orca c14be79](https://github.com/orca-app/orca/tree/c14be79) abrangeram os scripts dos exemplos, a assinatura de oc_file_listdir, a inserção em listas e a impressão de strings. As declarações são uma referência de consulta, com descrições selecionadas. Os exemplos didáticos em C não foram compilados neste ambiente.

Guia gratuito, sem fins comerciais, desenvolvido por @rodrigosilvacio.
