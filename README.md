# JogoPJO

Base de uma aventura 3D para navegador, com regiões exploráveis e progressão por capítulos. TypeScript + Babylon.js + Vite. O início planejado é o passeio escolar no museu.

## Rodar

Requer Node.js 22.12+ e npm.

```bash
npm install
npm run dev
```

Abra a URL exibida no terminal. Para validar e gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Organização

| Caminho | Responsabilidade |
| --- | --- |
| `src/app` | Inicialização e encerramento do jogo |
| `src/game/scenes` | Ambientes 3D independentes; museu inicial |
| `src/game/systems` | Sistemas compartilhados; gerenciador de cenas |
| `src/game/entities` | Futuros personagens e inimigos |
| `src/content` | Dados dos capítulos e futuros diálogos/missões |
| `src/ui` | Interface e estilos |
| `public/assets` | Modelos, texturas e áudio futuros |
| `docs` | Arquitetura e sequência de desenvolvimento |

## Estado atual

Implementado: menu inicial de praia em tela cheia, onda de abertura, botões de concha, instruções e seleção de capítulos em diálogos acessíveis. Iniciar carrega o museu em tela cheia sob demanda. Esc/Menu retorna à praia. Inclui gerenciamento de cena, geometria provisória, câmera orbital e tratamento de falha de WebGL. A animação respeita a preferência por movimento reduzido. Nenhum modelo ou áudio externo de personagens está incluído.

Ainda não implementado: personagem controlável, colisões, interações, diálogos, combate, missões, salvamento e demais ambientes. Os cinco capítulos em `src/content/chapters.ts` são apenas um catálogo de planejamento.

## Publicação

Projeto estático. Na Vercel, use a pasta do projeto como raiz, preset Vite, comando `npm run build` e diretório de saída `dist`. Não precisa de variáveis de ambiente ou banco nesta etapa. Nenhuma publicação foi feita.

## Próximo passo

Adicionar personagem provisório, câmera de acompanhamento e movimentação no museu. Depois: colisões, interação com exposição e primeiro diálogo.
