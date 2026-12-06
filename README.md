# Quiz PW · Programação Web

Aplicação de estudo para a unidade curricular de Programação Web do Instituto Superior Miguel Torga (ISMT). Contém **130 perguntas** de escolha múltipla, com quatro opções, uma resposta certa, explicação e referência às páginas dos materiais. O banco inclui exercícios de treino inspirados na Ficha 1.

## Utilização local

Usa Node.js 20.19 ou superior na série 20, ou Node.js 22.12 ou superior. Corre estes comandos na pasta do projeto.

```sh
npm install
npm run dev
```

Abre o endereço mostrado pelo Vite, normalmente [http://localhost:5173](http://localhost:5173). No PowerShell, podes usar `npm.cmd` se a política de execução bloquear `npm.ps1`.

- **Estudo** apresenta uma pergunta de cada vez e corrige-a quando escolhes uma opção. Podes saltar perguntas e consultar a correção no fim.
- **Frequência** permite escolher 10, 20, 30 ou 50 perguntas e definir um limite de 1 a 180 minutos ou jogar sem limite. Podes voltar atrás, navegar diretamente por número, alterar ou limpar respostas. As respostas certas só aparecem depois de terminares ou de o tempo expirar.
- **Revisão** corrige imediatamente e tem três modalidades. **Rever perguntas erradas** mostra os erros pendentes e permite repetir erros anteriores com a opção **Incluir erros já corrigidos**. **Reforçar temas com dificuldades** usa todo o banco e começa pelos temas com menor taxa acumulada de acerto. **Revisão geral** baralha as perguntas de todo o banco. As três modalidades permitem escolher os temas, a dificuldade e o número de perguntas.

A taxa de acerto por tema divide as respostas certas pelo total de perguntas apresentadas nesse tema. No reforço, os temas com uma taxa inferior a 100% e pelo menos uma resposta dada têm prioridade. Sem respostas registadas, os temas escolhidos têm a mesma prioridade. Acertar numa pergunta retira-a da lista pendente e as tentativas anteriores continuam no histórico. Saltar uma pergunta mantém-na na lista pendente.

A classificação é calculada por `20 × respostas certas ÷ total de perguntas` e apresentada com até duas casas decimais. As respostas erradas e em branco valem zero. Os três modos permitem selecionar temas e dificuldade. Se os filtros deixarem menos perguntas do que a quantidade exigida no modo Frequência, ajusta a configuração antes de iniciar.

O histórico guarda as sessões concluídas e as perguntas por rever no `localStorage` do navegador. Recarregar a página durante uma sessão descarta essa sessão. Podes reabrir as correções ou apagar o progresso em **Histórico → Reiniciar resultados**. O progresso está associado ao navegador e ao endereço usado para abrir a aplicação.

## Matéria e banco de perguntas

O inventário recursivo encontrou **13 PDF e 265 páginas**. O resumo por documento, os intervalos de páginas e a análise da Ficha 1 estão em [Análise da matéria](ANALISE-MATERIA.md).

| Tema | Fácil | Média | Difícil | Total | Origens principais |
| --- | ---: | ---: | ---: | ---: | --- |
| Web e HTTP | 4 | 4 | 0 | 8 | `aula01.pdf` |
| HTML5 | 6 | 9 | 1 | 16 | `aula01.pdf`, `aula01b_HTML.pdf`, módulo HTML e Ficha 1 |
| CSS | 6 | 13 | 8 | 27 | `aula02_css.pdf` e Ficha 1 |
| JavaScript | 5 | 12 | 5 | 22 | `aula03_IntJS.pdf` e Ficha 1 |
| DOM e eventos | 5 | 7 | 3 | 15 | `aula03b_DOM.pdf` |
| React | 4 | 10 | 4 | 18 | Aulas 04, 05 e 06 e Ficha 1 |
| Node.js, Express e dados | 4 | 13 | 7 | 24 | Aulas 07 e 08, `aula01.pdf` e Ficha 1 |
| **Total** | **34** | **68** | **28** | **130** | |

A referência p. 1 indica a primeira página física do PDF, incluindo a capa quando existe. As hiperligações para os PDF funcionam no servidor local de desenvolvimento com a pasta `materia/` presente. A compilação mantém as referências como texto e inclui apenas os ficheiros da aplicação.

Alguns diagramas e exemplos de código aparecem em imagens. A leitura combinou extração de texto e OCR local e evitou formular perguntas dependentes de caracteres que ficaram ambíguos. A apresentação `aula06_React_cont.pdf` tem 14 páginas apesar de o rodapé indicar 15. O material fornecido e o conteúdo dos exercícios da Ficha 1 são as fontes do banco. As regras de pontuação, a interface e a persistência local são escolhas do simulador.

## Manutenção e validação

Os ficheiros de perguntas estão em [`src/data/`](src/data/), um JSON por tema. Cada registo tem `id`, `topic`, `difficulty`, `type`, `prompt`, `options` (chaves A a D), `answer` (uma das quatro chaves), `explanation` e uma ou mais entradas em `sources` com `pdf` e `page`. O campo opcional `code` contém um excerto para leitura e aparece como texto. Mantém os identificadores e a correspondência das chaves com as opções de perguntas existentes para preservar o histórico. Se substituíres uma pergunta ou alterares o significado de uma opção, atribui um novo identificador.

O manifesto `src/data/sources.json` regista o número de páginas e o SHA-256 de cada PDF original. Ao acrescentar documentos, confirma a paginação física antes de atualizar o manifesto e citar páginas.

```sh
npm run validate
npm run validate -- --verify-pdfs
npm test
npm run build
npm run preview
```

`validate` confirma os identificadores, os enunciados, as quatro opções, a chave da resposta e os limites das referências. A opção `--verify-pdfs` compara os ficheiros locais com os originais analisados. Os testes verificam filtros, baralhamento, correspondência com as respostas da base, classificação, prioridade de revisão e prazo do temporizador. A compilação valida o banco antes de gerar `dist/`.

O projeto corre com React, Vite, JavaScript e CSS, sem backend, contas ou serviços pagos. A pasta dos PDF originais está em `.gitignore` e os originais ficaram intactos.
