# Plataforma de Conscientização sobre Golpes Digitais — Backend

Backend FastAPI para plataforma de sharing de relatos de golpes digitais, com suporte a comentários, avaliações e dicas de segurança.

---

## 🚀 Quick Start

### Pré-requisitos
- Python 3.10+
- MySQL (XAMPP recomendado para dev local)
- Git

### 1. Clonar/Extrair Projeto 
Apenas Extraia o zip em algum lugar

### 2. Criar Virtual Environment - Com o ambiente virtual ativo (verá o prefixo (.venv) no terminal):
```powershell
python -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
```

### 3. Instalar Dependências
```bash
pip install -r requirements.txt
```

### 4. Configurar Banco de Dados

**No MySQL (via phpMyAdmin ou CLI):**
```sql
CREATE DATABASE projeto_golpes;
```

Se estiver usando XAMPP com padrão (usuário root, sem senha), a connection string já está pronta em `main.py`:
```python
SQLALCHEMY_DATABASE_URL = "mysql+pymysql://root:@localhost:3306/projeto_golpes"
```

### 5. Rodar Servidor
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Saída esperada:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started server process [12345]
```

### 6. Acessar

- **API:** http://localhost:8000
- **Docs (Swagger):** http://localhost:8000/docs ← **Comece aqui!**
- **ReDoc:** http://localhost:8000/redoc

---

## 📁 Estrutura

```
AP7/
├── main.py                   # Backend FastAPI (434 linhas)
├── requirements.txt          # Dependências Python
├── README.md                # Este arquivo
└── arquitetura-projeto.md   # Documento de arquitetura (referência)
```

---

## 🔧 Configuração

### Variáveis de Ambiente (Optional)
Para produção, crie `.env` e use:
```
DATABASE_URL=mysql+pymysql://usuario:senha@host:3306/projeto_golpes
SECRET_KEY=sua-chave-secreta-aqui
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=600
```

**Nota:** Atualmente hardcoded em `main.py`. Recomenda-se migrar para env vars em produção.

### CORS
Atualmente permite todos os origins (`["*"]`). Para produção, restrinja para:
```python
allow_origins=["https://seu-frontend.com", "https://outro-dominio.com"]
```

---

## 📚 Endpoints Principais

### Autenticação
- `POST /api/v1/auth/register` — Registrar novo usuário
- `POST /api/v1/auth/login` — Login (retorna JWT token)

### Posts
- `GET /api/v1/posts` — Listar posts (paginado, público)
- `GET /api/v1/posts/{post_id}` — Detalhe do post (público)
- `POST /api/v1/posts` — Criar post [AUTH]

### Comentários
- `POST /api/v1/posts/{post_id}/comments` — Comentar post [AUTH]

### Avaliações
- `POST /api/v1/posts/{post_id}/ratings` — Avaliar post 1-5 [AUTH]

### Dicas
- `GET /api/v1/tips` — Listar todas as dicas (público)
- `GET /api/v1/tips/random` — Dica aleatória (público)

### Reddit
- `GET /api/v1/reddit/golpes` — Posts recentes do r/golpes (público)
  - Query param: `limit` (default: 5, max: 100)

**[AUTH]** = Requer JWT Bearer token no header `Authorization`

---

## 🧪 Testando

### Via Swagger UI (Recomendado)
```
http://localhost:8000/docs
```
Copie o token que está no main.py e use no authorize para consiguir usar os endpoints
Clique em cada endpoint, preencha os parâmetros e clique "Try it out"
 


## 🗄️ Banco de Dados

Tabelas criadas automaticamente no startup (veja `lifespan` em `main.py`):

- **users** — Usuários registrados
- **posts** — Posts compartilhados (com created_at, updated_at)
- **comments** — Comentários em posts
- **ratings** — Avaliações 1-5 por post
- **tips** — Dicas de segurança

Para **produção**, considere usar **Alembic** (migrações) em vez de `create_all`.

---




