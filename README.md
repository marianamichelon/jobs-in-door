<p align="center">
  <img src="portal/logo.svg" alt="Jobs in Door" width="76" height="76" />
</p>

<h1 align="center">Jobs in Door</h1>

<p align="center">
  <strong>Agente diário de curadoria inteligente de vagas e projetos remotos com n8n, Google Gemini e Firebase.</strong>
</p>

---

## Visão Geral

O **Jobs in Door** automatiza a busca diária por vagas e projetos sob demanda, avalia a compatibilidade real de cada oportunidade contra o seu perfil (formações, experiências, stack e preferências) usando IA e apresenta tudo em um portal web limpo, organizado por data e sem repetições.

### Principais Funcionalidades
- **Coleta Multi-Fonte em Português (100% Gratuita):** busca em paralelo no **Google (via Gemini Search Grounding)**, **99Freelas**, **LinkedIn (Remoto)**, **Gupy (Automação/IA e Dados/SQL)**, **GitHub Vagas BR** e **Programathor**.
- **Anti-duplicidade no Banco (Cloud Firestore):** consulta as vagas já coletadas antes de chamar a IA, garantindo que nenhuma oportunidade se repita em dias seguintes.
- **Avaliação em Lote com Google Gemini (`gemini-3.5-flash-lite`):** calcula a nota de compatibilidade (`0–100`), explica o porquê a vaga combina com o perfil e destaca pontos de atenção (como formato presencial/híbrido ou horário comercial).
- **Portal Web (`portal/index.html`):**
  - Agrupamento automático por data (*Hoje*, *Ontem*, datas anteriores).
  - Controle de status por vaga (**Novo**, **Interesse**, **Visto**, **Descartado**) sincronizado em tempo real com o Firestore.
  - Filtros por texto, status, fonte e ordenação por data ou maior Match.
  - Barra de progresso em tempo real acompanhando a execução do n8n (`0% → 100%`) e exibição de erros.
  - Aba **Meu Perfil & Busca** com edição de critérios e **importação de currículo em PDF** (extração local no navegador via `pdf.js`).
  - Alternância de tema **Claro / Escuro**.
- **Resumo Diário por E-mail:** dispara automaticamente um resumo em HTML com as novas vagas aprovadas do dia.

---

## Arquitetura

```text
[Portal Web (HTML/CSS/JS + Firebase SDK)]  <── tempo real ──>  [Firebase Firestore]
                 │                                                      ▲
                 └── botão "Buscar vagas agora" (Webhook)               │
                                     ▼                                  │
                         [n8n Local (Docker)] ──── lê/grava ────────────┘
                           │        │        │
                           ▼        ▼        ▼
                       7 Fontes  Deduplic.  Gemini AI
                        PT-BR    (ID único) (Match + Resumo)
```

---

## Estrutura do Projeto

- `Agente de Vagas.n8n` — Fluxo completo do n8n (coleta, deduplicação, avaliação em lote no Gemini, status em tempo real, Firestore e e-mail).
- `portal/index.html` — Interface web do **Jobs in Door**.
- `portal/styles.css` — Design system responsivo com tema claro e escuro.
- `portal/app.js` — Integração em tempo real com Firestore, filtros, progresso ao vivo e leitor de currículo PDF.
- `portal/logo.svg` — Identidade visual vetorial e *favicon*.
- `portal/firebase-config.example.js` — Modelo de configuração do Firebase Web SDK.
- `GUIA_CONFIGURACAO.md` — Passo a passo completo para configurar Firebase, Google Gemini e n8n.

---

## Como Configurar e Rodar

Siga o passo a passo detalhado em [`GUIA_CONFIGURACAO.md`](GUIA_CONFIGURACAO.md):

1. Copie `portal/firebase-config.example.js` para `portal/firebase-config.js` e preencha com as chaves do seu projeto Firebase.
2. Importe `Agente de Vagas.n8n` no seu n8n, conecte as credenciais do **Firestore (Service Account)**, **Google Gemini API Key** e **SMTP**, e publique o fluxo.
3. Abra `portal/index.html` no navegador, salve seu perfil na aba **Meu Perfil & Busca** e clique em **Buscar vagas agora**.

---

Desenvolvido por **Mariana Michelon** · [LinkedIn](https://www.linkedin.com/in/mariana-michelon/) · [GitHub](https://github.com/marianamichelon)
