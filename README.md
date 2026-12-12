# João Henrique Silva — Portfólio

Portfólio pessoal de **João Henrique Silva**, profissional de QA com foco em automação e dados (Sistemas de Informação — IFBA).
Front-end animado em React + Three.js e back-end enxuto em FastAPI, publicados juntos na Vercel.

![Hero](docs/screenshots/hero.jpg)

| Sobre | Projetos |
| --- | --- |
| ![Sobre](docs/screenshots/sobre.jpg) | ![Projetos](docs/screenshots/projetos.jpg) |
| **Experiência** | **Contato** |
| ![Experiência](docs/screenshots/experiencia.jpg) | ![Contato](docs/screenshots/contato.jpg) |

<p>
  <img src="docs/screenshots/mobile-hero.jpg" alt="Hero no celular" width="220" />
  <img src="docs/screenshots/mobile-projetos.jpg" alt="Projetos no celular" width="220" />
</p>

> As capturas de tela acima são do visual anterior (tema escuro) e precisam ser refeitas.

## Destaques

Identidade visual "linha de inspeção": papel de prancheta, nanquim, amarelo de segurança e sombras duras — uma referência direta a QA e automação industrial.

- **Linha de inspeção 3D** no hero (React Three Fiber, câmera ortográfica): caixas com o nome de cada skill passam pelo portal **Inspector**; as aprovadas ganham selo ✓ e são empilhadas por um braço robótico (IK de dois elos), os bugs são empurrados para a lixeira. Toda a cena é função pura do tempo (`components/inspection/simulation.ts`), então um quadro parado é só "a linha no instante t". Texturas desenhadas em canvas, sem arquivos de imagem.
- **Painel interativo**: contadores ao vivo e o botão "Injetar um bug" — o visitante tenta passar um bug pela linha e vê o Inspector barrar.
- **Caça aos bugs**: 6 besouros escondidos pela página, contador na navbar e mensagem ao achar todos.
- **Projetos como relatórios de inspeção**, com carimbo de status que "cai" sobre o card; **visualização de clustering** do SENTINELA em SVG.
- **Timeline amarrada ao scroll** (GSAP ScrollTrigger): a linha cresce com a rolagem e cada item vira um checkbox marcado quando ela o alcança.
- **Back-end FastAPI** com validação Pydantic, rate limit por IP, CORS restrito, logs estruturados em JSON, mensagens de erro em português e testes automatizados.
- **Responsivo e acessível**: no celular a cena 3D fica abaixo do texto com enquadramento próprio; navegação por teclado, foco visível, skip link, descrição textual da animação e `prefers-reduced-motion` (a linha congela num quadro). A cena só carrega com o navegador ocioso, pausa fora da tela e fica de fora sem WebGL ou com economia de dados.
- **Easter egg**: digite `qa` em qualquer lugar da página.

### Lighthouse (build de produção, local)

| | Performance | Acessibilidade | Boas práticas | SEO |
| --- | --- | --- | --- | --- |
| Mobile | 95–96 | 100 | 100 | 100 |
| Desktop | 100 | 100 | 100 | 100 |

## Stack

| Camada | Tecnologias |
| --- | --- |
| Front-end | React 18, TypeScript (strict), Vite, Tailwind CSS (tokens próprios), Framer Motion, GSAP + ScrollTrigger, Lenis, React Three Fiber + drei (cena isométrica), lucide-react, react-router-dom |
| Back-end | Python 3.12, FastAPI, Pydantic v2, pydantic-settings, SMTP (Gmail), pytest |
| Deploy | Vercel (front estático + Python Function em `api/`); Dockerfile opcional |
| Qualidade | ESLint (typescript-eslint strict), Prettier, pytest |

## Estrutura

```
portfolio/
├── api/index.py              # entrada da Vercel Python Function → importa backend/app
├── backend/
│   ├── app/
│   │   ├── main.py           # app FastAPI, CORS, handlers de erro, log de requisições
│   │   ├── core/             # config (env), rate_limit, logging JSON
│   │   ├── routers/          # health.py, contact.py  (fase 2: chat.py)
│   │   ├── schemas/          # modelos Pydantic
│   │   └── services/         # email.py  (fase 2: llm.py, rag.py, embeddings.py)
│   ├── tests/                # pytest
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/       # layout/, sections/, ui/, inspection/ (cena 3D), bughunt/
│   │   ├── data/             # TODO o conteúdo do site (tipado)
│   │   ├── hooks/            # useLenis, useTypewriter, useInView, …
│   │   ├── lib/              # motion, api, gsap, idle
│   │   └── styles/           # tokens.css, globals.css
│   ├── public/               # fontes, favicon, og-image.png
│   └── scripts/og-image.html # template da imagem Open Graph
├── requirements.txt          # -r backend/requirements.txt (exigido pela Vercel)
└── vercel.json
```

Todo texto exibido no site vem de `frontend/src/data/*.ts`. Para adicionar uma certificação, por exemplo, basta incluir um item em `data/education.ts`.

## Rodando localmente

Pré-requisitos: **Node 18+** e **Python 3.11+**.

### Back-end (porta 8000)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate   |   macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env               # preencha SMTP_USER e SMTP_PASSWORD
uvicorn app.main:app --reload --port 8000
```

- Saúde: <http://localhost:8000/api/health>
- Documentação interativa: <http://localhost:8000/api/docs> (desligada quando `ENVIRONMENT=production`)
- Testes: `pytest`

### Front-end (porta 5173)

```bash
cd frontend
npm install
npm run dev
```

O Vite faz proxy de `/api` para `http://localhost:8000`, então o formulário de contato funciona localmente com o back-end rodando.

Outros comandos: `npm run build`, `npm run preview`, `npm run lint`, `npm run typecheck`, `npm run format`.

## Variáveis de ambiente

### Back-end (`backend/.env` ou painel da Vercel)

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `SMTP_USER` | sim | Conta Gmail que envia as mensagens |
| `SMTP_PASSWORD` | sim | **Senha de app** do Gmail (não a senha da conta) |
| `CONTACT_TO` | não | Caixa que recebe as mensagens (padrão: `SMTP_USER`) |
| `ALLOWED_ORIGINS` | não | Origens do CORS, separadas por vírgula |
| `ENVIRONMENT` | não | `production` desliga `/api/docs` |
| `SMTP_HOST` / `SMTP_PORT` | não | Padrão `smtp.gmail.com` / `465` |
| `CONTACT_RATE_LIMIT` / `CONTACT_RATE_WINDOW_SECONDS` | não | Padrão: 5 envios a cada 600 s por IP |
| `PUBLIC_EMAIL` | não | E-mail exibido nas mensagens de erro |
| `LOG_LEVEL` | não | Padrão `INFO` |

**Senha de app do Gmail:** ative a verificação em duas etapas na conta Google, gere a senha em <https://myaccount.google.com/apppasswords> e use os 16 caracteres (sem espaços) em `SMTP_PASSWORD`.

### Front-end (opcional — `frontend/.env.local`)

| Variável | Descrição |
| --- | --- |
| `VITE_SITE_URL` | URL pública para canonical, Open Graph e sitemap. Na Vercel o domínio de produção é detectado automaticamente; defina só para domínio próprio. |
| `VITE_API_URL` | Base da API. Vazio = mesmo domínio (`/api`). |

## Deploy na Vercel

Front e back sobem como **um único projeto**: o build gera o site estático em `frontend/dist` e `api/index.py` vira uma Python Function que serve o FastAPI em `/api/*`.

1. Envie o repositório para o GitHub.
2. Na Vercel: **Add New → Project** e importe o repositório. Mantenha o **Root Directory na raiz** (não em `frontend/`); install, build e output já estão definidos no `vercel.json`.
3. Em **Settings → Environment Variables**, cadastre no mínimo:
   - `ENVIRONMENT=production`
   - `SMTP_USER`, `SMTP_PASSWORD` (e `CONTACT_TO`, se quiser outra caixa)
   - `ALLOWED_ORIGINS=https://seu-dominio.vercel.app`
4. Faça o deploy e confira `https://seu-dominio.vercel.app/api/health`.
5. Envie uma mensagem de teste pelo formulário.

A versão do Python da função é definida em `.python-version` (3.12).

> **Rate limit:** o limite é guardado em memória, então numa função serverless vale por instância. É um freio razoável contra abuso em um portfólio; para um limite global, troque por Redis/Vercel KV.

### Alternativa: back-end em container

```bash
cd backend
docker build -t portfolio-api .
docker run -p 8000:8000 --env-file .env portfolio-api
```

Nesse caso, publique o front separadamente e defina `VITE_API_URL` com a URL da API e `ALLOWED_ORIGINS` com o domínio do front.

## Pendências de conteúdo (`// TODO`)

- Link de detalhes do SENTINELA — `frontend/src/data/projects.ts`

## Currículo

O PDF em `frontend/public/curriculo.pdf` é gerado a partir de `frontend/scripts/curriculo.html`. Depois de editar o HTML, regere o PDF (o comando está no comentário do topo do arquivo) e confira se ele continua com uma página só.

## Próxima fase

**"Pergunte ao João":** chat com RAG sobre a carreira do João. A estrutura já está preparada: `routers/chat.py` (SSE) e `services/llm.py`, `embeddings.py` e `rag.py`, com base de conhecimento em `backend/app/data/knowledge/`, entram sem alterar o restante do app.
