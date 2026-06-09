# AlertaDigital — Frontend React Native

## Estrutura do projeto

```
AlertaDigital/
├── App.tsx                          # Entry point
├── package.json
├── tsconfig.json
├── babel.config.js
├── app.json                         # Expo config
└── src/
    ├── theme.ts                     # Cores, espaçamentos, tipografia
    ├── services/
    │   └── api.ts                   # Todos os chamadas à API (tipos + fetch)
    ├── context/
    │   └── AuthContext.tsx          # Estado global de autenticação (JWT + user)
    ├── navigation/
    │   └── AppNavigator.tsx         # Bottom tabs + Stack navigator
    ├── components/
    │   └── ui.tsx                   # Button, Input, Card, Tag, Avatar, StarRating...
    ├── screens/
    │   ├── HomeScreen.tsx           # Feed de posts + dica do dia
    │   ├── PostDetailScreen.tsx     # Detalhe + avaliação + comentários + modal
    │   ├── TipsScreen.tsx           # Dicas de segurança + Reddit
    │   ├── AuthScreen.tsx           # Login / cadastro (tabs)
    │   ├── CreatePostScreen.tsx     # Formulário de novo relato
    │   └── ProfileScreen.tsx        # Perfil do usuário / logout
    └── utils/
        └── date.ts                  # Formatação de data relativa (agora, 2h, 3d...)
```

---

## Pré-requisitos

- **Node.js 18+** — https://nodejs.org
- **Expo CLI** — instale globalmente: `npm install -g expo-cli`
- **Backend rodando** — XAMPP + MySQL + `uvicorn main:app --reload`
- Para testar no celular físico: **Expo Go** (iOS ou Android) na mesma rede Wi-Fi

---

## 1. Instalar dependências

```bash
cd AlertaDigital
npm install
```

---

## 2. Configurar o endereço da API

Abra `src/services/api.ts` e ajuste a constante `BASE_URL`:

| Situação                            | Valor                              |
|-------------------------------------|------------------------------------|
| Emulador Android (padrão)           | `http://10.0.2.2:8000/api/v1`      |
| Emulador iOS (padrão)               | `http://localhost:8000/api/v1`     |
| Dispositivo físico (mesma rede)     | `http://SEU_IP_LOCAL:8000/api/v1`  |

Para descobrir seu IP local:
- **Windows:** `ipconfig` → IPv4 Address
- **Mac/Linux:** `ifconfig` → inet

---

## 3. Garantir que o backend está rodando

```bash
# No diretório do backend (AP7):
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

O `--host 0.0.0.0` é obrigatório para o celular físico conseguir acessar.

---

## 4. Rodar o app

```bash
# Na pasta AlertaDigital:
npx expo start
```

Vai abrir o Metro Bundler no terminal e um QR code.

### Opções de execução:

| Tecla | Ação                          |
|-------|-------------------------------|
| `a`   | Abrir no emulador Android     |
| `i`   | Abrir no simulador iOS (Mac)  |
| `w`   | Abrir no navegador (web)      |

No **celular físico**: escaneie o QR code com o app **Expo Go**.

---

## 5. Banco de dados — popular dicas (opcional mas recomendado)

Sem dicas no banco, a tela de Dicas fica vazia e o modal pós-avaliação mostra um fallback.
Rode este SQL no phpMyAdmin (ou CLI):

```sql
USE projeto_golpes;

INSERT INTO tips (title, content, source) VALUES
('Nunca forneça sua senha', 'Nenhum banco ou empresa legítima pedirá sua senha por telefone, SMS ou e-mail.', 'interno'),
('Verifique o remetente do e-mail', 'Golpistas usam domínios parecidos com os oficiais. Cheque o endereço completo antes de clicar.', 'interno'),
('Desconfie de links encurtados', 'Prefira acessar sites diretamente no navegador em vez de clicar em links recebidos por mensagem.', 'interno'),
('Ative a autenticação em dois fatores', 'O 2FA adiciona uma camada extra de segurança mesmo que sua senha seja comprometida.', 'interno'),
('Cuidado com urgência artificial', 'Golpistas criam pressão ("sua conta será bloqueada em 1h") para te fazer agir sem pensar.', 'interno'),
('Confirme transferências por ligação', 'Antes de fazer um Pix a pedido de mensagem, ligue para o contato pelo número que você já tem salvo.', 'interno');
```

---

## Fluxo de uso do app

```
Abrir app
  ├── Feed de relatos (público)
  │   └── Tap em relato → Detalhe
  │       ├── [sem login] Botão de avaliar redireciona para Auth
  │       └── [com login] Avaliar → Modal com dica / Comentar
  │
  ├── Dicas (público)
  │   ├── Lista de dicas do banco
  │   └── Posts recentes do Reddit
  │
  └── Perfil
      ├── [sem login] Botão para entrar/cadastrar
      └── [com login] Dados do usuário + Sair
```

---

## Problemas comuns

**"Network request failed"**
- Backend não está rodando ou `BASE_URL` está errado
- Em dispositivo físico: use o IP local, não `localhost`
- Verifique se o backend subiu com `--host 0.0.0.0`

**"Metro bundler não encontra módulo"**
```bash
npx expo start --clear
```

**Erro de TypeScript no VSCode**
```bash
npm install  # garante que os tipos estão instalados
```

**Emulador Android não conecta ao backend**
- Use `http://10.0.2.2:8000` (IP especial que aponta para o host do emulador)

---

## Próximos passos sugeridos

- Adicionar campo `category` no backend (tabela `posts`) e filtro no feed
- Implementar busca com `GET /posts?search=termo`
- Push notifications para novos comentários
- Tema escuro (as variáveis de cor já estão separadas em `theme.ts`)
- Paginação infinite scroll já implementada no feed
