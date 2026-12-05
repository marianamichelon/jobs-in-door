# Guia de Configuração — Agente de Vagas

Este guia explica, em cerca de **5 minutos**, como conectar o **Firebase (Firestore)**, a **API gratuita do Google Gemini** e o **e-mail diário** ao seu portal e ao fluxo `Agente de Vagas.n8n`.

---

## Passo 1 — Criar o Banco de Dados no Firebase (Firestore)

1. Acesse [https://console.firebase.google.com/](https://console.firebase.google.com/) e faça login com sua conta Google.
2. Clique em **Criar um projeto** (ex.: `agente-vagas-mariana`) → pode desativar o Google Analytics → **Criar projeto**.
3. No menu lateral esquerdo, clique em **Criação** → **Firestore Database** → **Criar banco de dados**.
4. Escolha a região **southamerica-east1 (São Paulo)** (ou `nam5`) → selecione **Iniciar no modo de teste** → **Criar**.

### 1A. Pegar as chaves para o Portal HTML
1. Clique no ícone de **engrenagem** (ao lado de *Visão geral do projeto*) → **Configurações do projeto**.
2. Role até **Seus aplicativos** → clique no ícone **Web (`</>`)**.
3. Dê um apelido (ex.: `portal-vagas`) → clique em **Registrar app**.
4. Copie os valores do objeto `firebaseConfig` e cole em **`portal/firebase-config.js`** substituindo os `"COLE_AQUI"`.
5. Anote o seu **`projectId`** (vamos usar no n8n).

### 1B. Gerar a chave de serviço para o n8n
1. Ainda em **Configurações do projeto**, abra a aba **Contas de serviço**.
2. Clique em **Gerar nova chave privada** → **Gerar chave**.
3. Um arquivo `.json` será baixado no seu computador. Guarde-o em local seguro (ele contém `client_email` e `private_key` que o n8n vai pedir).

---

## Passo 2 — Gerar a API Key Gratuita do Google Gemini

1. Acesse [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey) com sua conta Google.
2. Clique em **Criar chave de API** (*Create API key*).
3. Selecione ou crie um projeto e clique em **Criar**.
4. Copie a chave gerada (ela começa com `AIza...`).

---

## Passo 3 — Conectar as Credenciais no n8n (`Agente de Vagas.n8n`)

1. Abra o arquivo **`Agente de Vagas.n8n`** no seu n8n local (ou importe via *Import from File*).
2. **Nó `Configurações`:**
   - Troque `SEU_PROJECT_ID_FIREBASE` pelo seu **`projectId`** real do Passo 1A.
3. **Nos 3 nós do Firestore** (`Ler Perfil (Firestore)`, `Buscar Vagas Já Salvas (Firestore)` e `Salvar no Firestore`):
   - Clique em **Credential to connect with** → **Create New Credential**.
   - Se escolher **Google Service Account / Firestore**: preencha o **Service Account Email** (`client_email` do `.json`) e a **Private Key** (`private_key` do `.json`).
   - Selecione essa mesma credencial nos 3 nós.
4. **Nó `Avaliar com Gemini`:**
   - Em **Credential for Header Auth** → **Create New Credential**.
   - **Name:** `x-goog-api-key`
   - **Value:** cole a sua chave do Gemini (`AIza...`).
5. **Nó `Enviar E-mail Diário`:**
   - Crie uma credencial **SMTP**:
     - **Usando Gmail (mais fácil):** Host `smtp.gmail.com`, Porta `465` (SSL/TLS), Usuário = seu Gmail, Senha = [Senha de App do Google](https://myaccount.google.com/apppasswords).
     - **Usando Hotmail/Outlook:** Host `smtp-mail.outlook.com`, Porta `587` (STARTTLS), Usuário = `mariana_michelon94@hotmail.com`, Senha = Senha de App da conta Microsoft.
   - *(Dica: você pode usar um Gmail para enviar e deixar `To Email` como `mariana_michelon94@hotmail.com`.)*
6. Salve o fluxo e ative a chave **Active** no topo do n8n (para rodar todo dia às **08h00** e aceitar o botão do portal).

---

## Passo 4 — Abrir e Testar o Portal

1. Dê um duplo clique em **`portal/index.html`** para abrir no navegador.
2. Confira no canto superior direito se o selo ficou verde com **`Firebase: seu-project-id`**.
3. Vá na aba **👤 Meu Perfil & Busca** e clique em **💾 Salvar Perfil & Critérios** (isso cria o documento `config/perfil` no Firestore).
4. Volte para **📋 Vagas por Data** e clique em **⚡ Buscar vagas agora** para disparar a primeira coleta!

---

## Regras de Segurança Recomendadas no Firestore (Opcional)
O modo de teste do Firestore expira em 30 dias. Quando quiser estender para uso pessoal local, vá em **Firestore Database → Regras** e ajuste conforme sua preferência (ou ative Firebase Authentication se um dia publicar o portal na internet).
