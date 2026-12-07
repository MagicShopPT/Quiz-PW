# Quiz PW · Programação Web

Aplicação de estudo para a unidade curricular de Programação Web do Instituto Superior Miguel Torga (ISMT). Contém **171 perguntas**, cada uma com quatro opções, uma resposta certa, uma explicação e referências às páginas dos materiais. A categoria Explicar Código inclui os quatro exercícios de interpretação da Ficha 1.

## Utilização local

Usa Node.js 20.19 ou superior na série 20, ou Node.js 22.12 ou superior. Corre estes comandos na pasta do projeto.

```sh
npm install
npm run dev
```

Abre o endereço mostrado pelo Vite, normalmente [http://localhost:5173](http://localhost:5173). No PowerShell, podes usar `npm.cmd` se a política de execução bloquear `npm.ps1`.

- **Estudo** apresenta uma pergunta de cada vez e corrige-a quando escolhes uma opção. Podes saltar perguntas e consultar a correção no fim.
- **Frequência** permite escolher 10, 20, 30 ou 50 perguntas conforme a disponibilidade. Se os filtros deixarem entre 1 e 9 perguntas, podes fazer uma frequência com todas as disponíveis. Podes definir um limite de 1 a 180 minutos, jogar sem limite, voltar atrás e alterar ou limpar respostas. A correção aparece depois de terminares ou de o tempo expirar.
- **Revisão** corrige imediatamente e tem três modalidades. **Rever perguntas erradas** mostra os erros pendentes e permite repetir erros anteriores com a opção **Incluir erros já corrigidos**. **Reforçar temas com dificuldades** usa todo o banco e começa pelos temas com menor taxa acumulada de acerto. **Revisão geral** baralha as perguntas de todo o banco. As três modalidades permitem escolher os temas, a dificuldade e o número de perguntas.

A taxa de acerto por tema divide as respostas certas pelo total de perguntas apresentadas nesse tema. No reforço, os temas com uma taxa inferior a 100% e pelo menos uma resposta dada têm prioridade. Sem respostas registadas, os temas escolhidos têm a mesma prioridade. Acertar numa pergunta retira-a da lista pendente e as tentativas anteriores continuam no histórico. Saltar uma pergunta mantém-na na lista pendente.

A classificação é calculada por `20 × respostas certas ÷ total de perguntas` e apresentada com até duas casas decimais. As respostas erradas e em branco valem zero. Os três modos permitem selecionar categorias, temas e dificuldade. A configuração mostra os totais disponíveis por categoria e por tema, de acordo com os filtros.

O histórico guarda as sessões concluídas e as perguntas por rever no `localStorage` do navegador. Recarregar a página durante uma sessão descarta essa sessão. Podes reabrir as correções ou apagar o progresso em **Histórico → Reiniciar resultados**. O progresso está associado ao navegador e ao endereço usado para abrir a aplicação.

## Matéria e banco de perguntas

O inventário recursivo encontrou **13 PDF e 265 páginas**. O resumo por documento, os intervalos de páginas e a análise da Ficha 1 estão em [Análise da matéria](ANALISE-MATERIA.md).

| Tema | Escolha Múltipla | V/F com Justificação | Abertas Adaptadas | Explicar Código | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Web e HTTP | 8 | 2 | 1 | 1 | 12 |
| HTML5 | 16 | 1 | 2 | 2 | 21 |
| CSS | 27 | 2 | 2 | 3 | 34 |
| JavaScript | 22 | 2 | 1 | 4 | 29 |
| DOM e eventos | 15 | 2 | 2 | 2 | 21 |
| React | 18 | 1 | 2 | 3 | 24 |
| Node.js, Express e dados | 24 | 2 | 2 | 2 | 30 |
| **Total** | **130** | **12** | **12** | **17** | **171** |

Em **Verdadeiro/Falso com Justificação**, cada opção combina a classificação da afirmação com uma justificação. Em **Perguntas Abertas Adaptadas**, as opções são respostas desenvolvidas. **Explicar Código** mostra o excerto com realce de sintaxe. **Misto** distribui as perguntas pelos quatro formatos e usa as restantes categorias quando uma se esgota. Quando o exercício da Ficha 1 e uma variante de escolha múltipla estão disponíveis, o modo Misto usa o exercício da ficha.

A referência p. 1 indica a primeira página física do PDF, incluindo a capa quando existe. As hiperligações para os PDF funcionam no servidor local de desenvolvimento com a pasta `materia/` presente. A compilação mantém as referências como texto e inclui apenas os ficheiros da aplicação.

Alguns diagramas e exemplos de código aparecem em imagens. A leitura combinou extração de texto e OCR local e evitou formular perguntas dependentes de caracteres que ficaram ambíguos. A apresentação `aula06_React_cont.pdf` tem 14 páginas apesar de o rodapé indicar 15. O material fornecido e o conteúdo dos exercícios da Ficha 1 são as fontes do banco. As regras de pontuação, a interface e a persistência local são escolhas do simulador.

## Manutenção e validação

Os ficheiros de perguntas estão em [`src/data/`](src/data/). As perguntas originais de escolha múltipla continuam nos ficheiros por tema. Os restantes formatos têm ficheiros próprios e declaram o campo `category`. Cada registo tem `id`, `topic`, `difficulty`, `type`, `prompt`, `options` (chaves A a D), `answer`, `explanation` e referências em `sources`. As perguntas de interpretação declaram `code` e `language`. Quando um exercício da ficha tem uma variante no banco anterior, `equivalentTo` indica o ID dessa variante. Mantém os identificadores e a correspondência das chaves com as opções para preservar o histórico. Se substituíres uma pergunta ou alterares o significado de uma opção, atribui um novo identificador.

O manifesto `src/data/sources.json` regista o número de páginas e o SHA-256 de cada PDF original. Ao acrescentar documentos, confirma a paginação física antes de atualizar o manifesto e citar páginas.

```sh
npm run validate
npm run validate -- --verify-pdfs
npm test
npm run build
npm run preview
```

`validate` confirma os identificadores, os enunciados, as quatro opções, a chave da resposta, os excertos e as referências. A opção `--verify-pdfs` compara os ficheiros locais com os originais analisados. Os testes cobrem filtros, classificação, temporizador, prioridade de revisão, distribuição no modo Misto e exclusão de variantes equivalentes. A compilação valida o banco antes de gerar `dist/`.

O projeto corre com React, Vite, JavaScript e CSS, sem backend, contas ou serviços pagos. A pasta dos PDF originais está em `.gitignore` e os originais ficaram intactos.
