# AlertaDigital

Plataforma para compartilhar e consultar relatos de golpes digitais. Usuários publicam experiências, comentam, avaliam e acessam dicas de segurança.

**Stack:** FastAPI + MySQL (Docker) · React Native (Expo)

---

## Pré-requisitos

| Ferramenta | Versão mínima | Link |
|---|---|---|
| Python | 3.10+ | https://python.org |
| Node.js | 18+ | https://nodejs.org |
| Docker | qualquer recente | https://docs.docker.com/get-docker |

---

## 1. Clonar o repositório

```bash
git clone <url-do-repo>
cd alerta-digital
```

---

## 2. Backend

### 2.1 Subir o banco de dados (Docker)

```bash
docker run -d \
  --name db_alerta_digital \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=projeto_golpes \
  -p 3307:3306 \
  mysql:8.0
```

Aguarde ~10 segundos para o MySQL inicializar completamente.

### 2.2 Criar e ativar ambiente virtual

```bash
cd AP7-BACK
python -m venv .venv

# Linux / Mac
source .venv/bin/activate

# Windows (PowerShell)
.\.venv\Scripts\Activate.ps1
```

### 2.3 Instalar dependências

```bash
pip install -r requirements.txt
```

### 2.4 Rodar o servidor

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Saída esperada:
```
INFO: Uvicorn running on http://0.0.0.0:8000
INFO: Application startup complete.
```

As tabelas são criadas automaticamente no primeiro boot.

**Documentação interativa:** http://localhost:8000/docs

---

## 3. Frontend

### 3.1 Instalar dependências

```bash
cd frontend
npm install
```

### 3.2 Configurar a URL da API

Abra `src/services/api.ts` e ajuste `BASE_URL` conforme seu ambiente:

| Ambiente | Valor |
|---|---|
| Navegador (web) | `http://localhost:8000/api/v1` |
| Emulador Android | `http://10.0.2.2:8000/api/v1` |
| Celular físico (Wi-Fi) | `http://SEU_IP_LOCAL:8000/api/v1` |

Para descobrir seu IP local: `ip route get 1` (Linux) · `ipconfig` (Windows) · `ifconfig` (Mac)

### 3.3 Rodar o app

```bash
npx expo start
```

| Tecla | Ação |
|---|---|
| `w` | Abrir no navegador |
| `a` | Abrir no emulador Android |
| `i` | Abrir no simulador iOS (Mac) |

Para testar no celular físico, instale o **Expo Go** (Android/iOS) e escaneie o QR code.

---

## 4. Popular dados iniciais (recomendado)

Sem dicas no banco, a tela de Dicas fica vazia. Acesse http://localhost:8000/docs, vá em `POST /api/v1/tips` e adicione algumas dicas, **ou** rode direto no banco:

```bash
docker exec -i db_alerta_digital mysql -uroot -proot projeto_golpes <<'SQL'
INSERT INTO tips (title, content, source) VALUES
('Nunca forneça sua senha', 'Nenhum banco ou empresa legítima pedirá sua senha por telefone, SMS ou e-mail.', 'interno'),
('Verifique o remetente do e-mail', 'Golpistas usam domínios parecidos com os oficiais. Cheque o endereço completo antes de clicar.', 'interno'),
('Desconfie de links encurtados', 'Prefira acessar sites diretamente no navegador em vez de clicar em links recebidos por mensagem.', 'interno'),
('Ative a autenticação em dois fatores', 'O 2FA adiciona uma camada extra de segurança mesmo que sua senha seja comprometida.', 'interno'),
('Cuidado com urgência artificial', 'Golpistas criam pressão ("sua conta será bloqueada em 1h") para te fazer agir sem pensar.', 'interno'),
('Confirme transferências por ligação', 'Antes de fazer um Pix a pedido de mensagem, ligue para o contato pelo número que você já tem salvo.', 'interno');
SQL
```

---

## Estrutura do projeto

```
alerta-digital/
├── AP7-BACK/
│   ├── main.py              # API FastAPI (endpoints, modelos, autenticação JWT)
│   └── requirements.txt
│
└── frontend/
    ├── App.tsx
    └── src/
        ├── theme.ts                  # Paletas light/dark, tipografia, espaçamentos
        ├── services/api.ts           # Todas as chamadas à API
        ├── context/
        │   ├── AuthContext.tsx       # Estado global de autenticação (JWT + user)
        │   └── ThemeContext.tsx      # Estado global de tema (light/dark)
        ├── navigation/AppNavigator.tsx
        ├── components/ui.tsx         # Button, Input, Card, Tag, Avatar, StarRating...
        └── screens/
            ├── HomeScreen.tsx        # Feed de relatos + dica do dia
            ├── PostDetailScreen.tsx  # Detalhe + avaliação + comentários
            ├── TipsScreen.tsx        # Dicas de segurança + Reddit
            ├── AuthScreen.tsx        # Login / cadastro
            ├── CreatePostScreen.tsx  # Formulário de novo relato
            └── ProfileScreen.tsx     # Perfil + toggle dark mode + logout
```

---

## Endpoints da API

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/api/v1/auth/register` | — | Cadastrar usuário |
| POST | `/api/v1/auth/login` | — | Login (retorna JWT) |
| GET | `/api/v1/posts` | — | Listar posts (paginado, mais recente primeiro) |
| POST | `/api/v1/posts` | ✓ | Criar post |
| GET | `/api/v1/posts/{id}` | — | Detalhe do post |
| DELETE | `/api/v1/posts/{id}` | ✓ | Apagar post (somente autor) |
| POST | `/api/v1/posts/{id}/comments` | ✓ | Comentar |
| POST | `/api/v1/posts/{id}/ratings` | ✓ | Avaliar (1–5) |
| GET | `/api/v1/tips` | — | Listar dicas |
| GET | `/api/v1/tips/random` | — | Dica aleatória |
| GET | `/api/v1/reddit/golpes` | — | Posts recentes (mockado) |

**Auth:** header `Authorization: Bearer <token>`

---

## Problemas comuns

**"Network request failed" no app**
- Confirme que o backend está rodando com `--host 0.0.0.0`
- Em dispositivo físico: use o IP local, não `localhost`
- Verifique o `BASE_URL` em `src/services/api.ts`

**Erro de conexão com o banco**
- Confirme que o container Docker está rodando: `docker ps`
- Se parou: `docker start db_alerta_digital`

**Metro não encontra módulo**
```bash
npx expo start --clear
```

**Container Docker já existe**
```bash
docker rm -f db_alerta_digital
# rode o docker run novamente
```
