# Análise da matéria

Foram inventariados recursivamente os 13 PDF de `materia/`. As referências usam a posição da página no PDF, contando a capa como página 1. Foram lidas 265 páginas. A extração de texto foi complementada por renderização e OCR local em páginas com imagens de conteúdo.

| Documento | Páginas | Conteúdo encontrado |
| --- | ---: | --- |
| `aula01a_apres.pdf` | 11 | Apresentação e docente (1–2), programa e objetivos (3–4), avaliação e assiduidade (5–7), planeamento e apoio (8–9), ferramentas e bibliografia (10–11). O programa anuncia temas que não têm desenvolvimento nestes slides. |
| `aula01.pdf` | 14 | Internet e Web (3), cliente e servidor (4), mensagens HTTP (5), métodos e estados (6), URL e DNS (7), HTML5 e semântica (8–10), formulários e validação nativa (11–12), ferramentas (13), anúncio da aula de CSS (14). |
| `aula01b_HTML.pdf` | 17 | Estrutura HTML, elementos, atributos e DOM (3–7), títulos e parágrafos (8–9), listas (10), imagens e hiperligações (11–12), tabelas (13–14), formulários e tipos de campo (15–17). |
| `Enunciado_Modulo01_HTML.pdf` | 6 | Instruções do módulo (1), página pessoal (2), perfil semântico e âncoras (3), página de notícias (4), formulário de contacto (5), website com várias páginas (6). Exercícios com níveis L1 a L3. |
| `aula02_css.pdf` | 50 | CSS em linha, interno e externo e anatomia de uma regra (3–6), modelo de caixa e fontes (7–9), tabelas (10–13), seletores e especificidade (14–18), Flexbox e eixos (19–25), propriedades dos itens e distribuição de espaço (26–33), alinhamento (34–45), Grid (46–48), media queries *mobile-first* (49), propriedades personalizadas (50). |
| `aula03_IntJS.pdf` | 42 | Introdução, scripts e consola (3–4), declarações e nomes de variáveis (5–10), tipos, operadores e conversões (11–20), funções, parâmetros e `return` (21–26), incremento e condições (27–32), arrays (33–36) e ciclos (37–42). |
| `aula03b_DOM.pdf` | 35 | JavaScript em linha, interno e externo (3–6), árvore DOM (7–8), seleção de elementos (9–14), criação e alteração de nós (15–21), inserção, substituição e clonagem (22–27), tipos de eventos (28–31), registo de eventos e exercício de contador (32–35). |
| `aula04_React_Intro.pdf` | 16 | React e preparação com Node.js e Vite (3–5), ficheiros de entrada e montagem (6–8), componentes e JSX (9–13), passagem de dados por props (14–16). |
| `aula05_React.pdf` | 11 | Estado com `useState` e contador (3–4), eventos de clique (5–6), passagem de estado e funções aos componentes filhos (7–11). |
| `aula06_React_cont.pdf` | 14 | Lista de notas e `key` (3–5), estado do formulário, submissão e input controlado (6–8), filtragem (9), dados de teste e `json-server` (10–12), montagem e obtenção de dados com `useEffect` e Axios (13–14). |
| `aula07_NodeIntrod.pdf` | 25 | Node.js, V8, ciclo de eventos e usos (3–5), projeto npm e servidor HTTP nativo (6–11), introdução, instalação e servidor Express (12–16), APIs, REST e HTTP como interface (17–21), rotas parametrizadas, erros e remoção (22–25). |
| `aula08_Node_cont.pdf` | 19 | Preparação do projeto (3), ligação entre frontend e backend (4), política da mesma origem e CORS (5–7), SQLite e dados iniciais (8–11), rotas com a base de dados para listar, consultar, criar, eliminar e atualizar notas (12–19). |
| `Ficha1_PW26.pdf` | 5 | Escolha múltipla (1–2), verdadeiro/falso com justificação (2–3), perguntas abertas (3–4), explicação de código (4–5) e exercícios práticos (5). |

## Análise da Ficha 1

- As questões 1 a 13 pedem uma escolha entre quatro opções sobre HTML, CSS, JS, DOM, React, armazenamento de palavras-passe, Node.js e HTTP (pp. 1–2). O nível vai de reconhecimento direto de propriedades e métodos até à distinção entre conceitos próximos.
- As questões 14 a 23 pedem que se justifique uma afirmação sobre HTML, Flexbox, referências em JavaScript, DOM, React, Node.js e a ordem de rotas e middleware (pp. 2–3). As questões 24 a 30 passam para explicações abertas sobre CSS, DOM, assincronia, formulários React e Express/REST (pp. 3–4).
- As questões 31 a 34 pedem a leitura de uma transição CSS, de `map`, de uma mutação seguida de reatribuição e de uma rota parametrizada Express (pp. 4–5). As questões 35 e 36 pedem escrever um seletor de filhos diretos e implementar uma rota POST com validação (p. 5). Estes formatos distinguem aplicação prática de memorização.
- O banco inclui as perguntas 31 a 34 em **Explicar Código**, com os excertos da Ficha 1 na formatação fornecida no pedido. A categoria acrescenta 13 exercícios de interpretação inspirados nas aulas, com referências às páginas que cobrem cada conceito. As categorias Verdadeiro/Falso com Justificação e Perguntas Abertas Adaptadas apresentam quatro textos de resposta, dos quais um é tecnicamente correto e completo.

## Limitações de leitura

Todos os documentos contêm camadas de texto. Algumas páginas têm apenas título e rodapé em texto selecionável, com diagramas, resultados ou código em imagem. A leitura dessas páginas complementou-se com OCR local, que pode trocar caracteres e operadores. A base usa os conceitos e excertos identificáveis e evita depender de pontuação ou detalhes que ficaram ambíguos. `aula06_React_cont.pdf` tem 14 páginas no ficheiro apesar de os rodapés indicarem uma apresentação de 15. A página 15 não consta do PDF recebido.

As perguntas foram derivadas dos PDF locais. As regras do simulador, a implementação em React/Vite e o armazenamento no navegador são decisões da aplicação.
