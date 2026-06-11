from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, ForeignKey, CheckConstraint, UniqueConstraint, func
from sqlalchemy.orm import declarative_base, sessionmaker, Session, relationship
from pydantic import BaseModel, EmailStr
from datetime import datetime, timedelta, timezone
from typing import Optional
from contextlib import asynccontextmanager
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import httpx
import random

# --- CONFIGURAÇÕES DE CONEXÃO ---
# Formato: mysql+pymysql://USUARIO:SENHA@HOST:PORTA/NOME_DO_BANCO
# Se usar XAMPP, o padrão é root e senha vazia.
SQLALCHEMY_DATABASE_URL = "mysql+pymysql://root:root@localhost:3307/projeto_golpes"

SECRET_KEY = "640363246dd00bb93daef57cd96abaadf62eaedf1d94fc40e61db343a63a3df1"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 600

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# --- MODELOS DO BANCO DE DADOS (SQLAlchemy) ---

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Post(Base):
    __tablename__ = "posts"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    author = relationship("User")
    comments = relationship("Comment", back_populates="post", cascade="all, delete")
    ratings = relationship("Rating", back_populates="post")

class Comment(Base):
    __tablename__ = "comments"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    post_id = Column(Integer, ForeignKey("posts.id"))
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    author = relationship("User")
    post = relationship("Post", back_populates="comments")

class Rating(Base):
    __tablename__ = "ratings"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    post_id = Column(Integer, ForeignKey("posts.id"))
    score = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    post = relationship("Post", back_populates="ratings")
    __table_args__ = (UniqueConstraint('user_id', 'post_id', name='uq_rating_user_post'),
                      CheckConstraint("score >= 1 AND score <= 5"))

class Tip(Base):
    __tablename__ = "tips"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    source = Column(String(100), default="interno")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

# Nota: criação de tabelas feita no evento de startup do FastAPI abaixo

# --- SCHEMAS DE VALIDAÇÃO (Pydantic) ---

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginSchema(BaseModel):
    email: EmailStr
    password: str

class PostCreate(BaseModel):
    title: str
    content: str

class CommentCreate(BaseModel):
    content: str

class RatingCreate(BaseModel):
    score: int

# --- RESPONSE SCHEMAS (Pydantic) ---

class AuthorResponse(BaseModel):
    id: int
    name: str

class CommentResponse(BaseModel):
    id: int
    content: str
    author: AuthorResponse
    created_at: str

class PostItemResponse(BaseModel):
    id: int
    title: str
    content: str
    author: AuthorResponse
    avg_rating: float
    comment_count: int
    created_at: str

class PostListResponse(BaseModel):
    content: list[PostItemResponse]
    page: int
    size: int
    total_elements: int
    total_pages: int

class PostDetailResponse(BaseModel):
    id: int
    title: str
    content: str
    author: AuthorResponse
    avg_rating: float
    rating_count: int
    comments: list[CommentResponse]
    created_at: str
    updated_at: str

class PostCreateResponse(BaseModel):
    id: int
    title: str
    content: str
    author: AuthorResponse
    created_at: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str

class RegisterResponse(BaseModel):
    id: int
    name: str
    email: str
    created_at: str

class LoginResponse(BaseModel):
    token: str
    user: UserResponse

class CommentCreateResponse(BaseModel):
    id: int
    post_id: int
    content: str
    author: AuthorResponse
    created_at: str

class RatingResponse(BaseModel):
    id: int
    post_id: int
    score: int
    new_avg: float
    created_at: str

class TipResponse(BaseModel):
    id: int
    title: str
    content: str
    source: str
    created_at: str

class RedditPostResponse(BaseModel):
    reddit_id: str
    title: str
    url: str
    author: str
    created_at: str

# --- DEPÊNDENCIAS ---

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_auth_user(auth: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    """Decode token and return the authenticated user or raise 401."""
    try:
        payload = jwt.decode(auth.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        email: Optional[str] = payload.get("sub")
        if not email:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token inválido")
        user = db.query(User).filter(User.email == email).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Usuário não encontrado")
        return user
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token inválido ou expirado")

# --- API APP ---

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan handler: create DB tables on startup. Use migrations in production."""
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.post("/api/v1/auth/register", status_code=status.HTTP_201_CREATED, response_model=RegisterResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    """Register a new user. Returns the new user's id, name, email and created_at."""
    if db.query(User).filter(User.email == user.email).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email já cadastrado")
    db_user = User(name=user.name, email=user.email, password_hash=pwd_context.hash(user.password))
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return {
        "id": db_user.id,
        "name": db_user.name,
        "email": db_user.email,
        "created_at": db_user.created_at.isoformat() if db_user.created_at else None,
    }

@app.post("/api/v1/auth/login", response_model=LoginResponse)
def login(data: LoginSchema, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not pwd_context.verify(data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciais incorretas")
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    token = jwt.encode({"sub": user.email, "exp": expire}, SECRET_KEY, algorithm=ALGORITHM)
    return {
        "token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
        },
    }

@app.get("/api/v1/posts", response_model=PostListResponse)
def list_posts(page: int = 0, size: int = 10, db: Session = Depends(get_db)):
    total_posts = db.query(func.count(Post.id)).scalar() or 0
    posts = db.query(Post).order_by(Post.created_at.desc()).offset(page * size).limit(size).all()
    results = []
    for p in posts:
        avg = db.query(func.avg(Rating.score)).filter(Rating.post_id == p.id).scalar() or 0
        comment_count = db.query(func.count(Comment.id)).filter(Comment.post_id == p.id).scalar() or 0
        results.append({
            "id": p.id,
            "title": p.title,
            "content": p.content,
            "author": {"id": p.author.id, "name": p.author.name} if p.author else None,
            "avg_rating": float(avg),
            "comment_count": int(comment_count),
            "created_at": p.created_at.isoformat() if p.created_at else None,
        })
    total_pages = (total_posts + size - 1) // size if size > 0 else 0
    return {
        "content": results,
        "page": page,
        "size": size,
        "total_elements": int(total_posts),
        "total_pages": int(total_pages),
    }

@app.get("/api/v1/posts/{post_id}", response_model=PostDetailResponse)
def post_detail(post_id: int, db: Session = Depends(get_db)):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post não encontrado")
    avg = db.query(func.avg(Rating.score)).filter(Rating.post_id == post.id).scalar() or 0
    rating_count = db.query(func.count(Rating.id)).filter(Rating.post_id == post.id).scalar() or 0
    comments = [
        {
            "id": c.id,
            "content": c.content,
            "author": {"id": c.author.id, "name": c.author.name} if c.author else None,
            "created_at": c.created_at.isoformat() if c.created_at else None,
        }
        for c in post.comments
    ]
    return {
        "id": post.id,
        "title": post.title,
        "content": post.content,
        "author": {"id": post.author.id, "name": post.author.name} if post.author else None,
        "avg_rating": float(avg),
        "rating_count": int(rating_count),
        "comments": comments,
        "created_at": post.created_at.isoformat() if post.created_at else None,
        "updated_at": post.updated_at.isoformat() if post.updated_at else None,
    }

@app.post("/api/v1/posts", status_code=status.HTTP_201_CREATED, response_model=PostCreateResponse)
def create_post(post: PostCreate, user: User = Depends(get_auth_user), db: Session = Depends(get_db)):
    new_post = Post(title=post.title, content=post.content, user_id=user.id)
    db.add(new_post)
    db.commit()
    db.refresh(new_post)
    # Refresh user to ensure author relationship is loaded
    db.refresh(new_post, ["author"])
    return {
        "id": new_post.id,
        "title": new_post.title,
        "content": new_post.content,
        "author": {"id": user.id, "name": user.name},
        "created_at": new_post.created_at.isoformat() if new_post.created_at else None,
    }

@app.delete("/api/v1/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(post_id: int, user: User = Depends(get_auth_user), db: Session = Depends(get_db)):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post não encontrado")
    if post.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sem permissão para apagar este post")
    db.delete(post)
    db.commit()

@app.post("/api/v1/posts/{post_id}/ratings", status_code=status.HTTP_201_CREATED, response_model=RatingResponse)
def rate_post(post_id: int, r: RatingCreate, user: User = Depends(get_auth_user), db: Session = Depends(get_db)):
    # Validate post exists
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post não encontrado")
    # validate score
    if not (1 <= r.score <= 5):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Score deve estar entre 1 e 5")
    if db.query(Rating).filter(Rating.post_id == post_id, Rating.user_id == user.id).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Já avaliado")
    rating = Rating(score=r.score, post_id=post_id, user_id=user.id)
    db.add(rating)
    db.commit()
    db.refresh(rating)
    # Calculate new average after adding the rating
    new_avg = db.query(func.avg(Rating.score)).filter(Rating.post_id == post_id).scalar() or 0
    return {
        "id": rating.id,
        "post_id": rating.post_id,
        "score": rating.score,
        "new_avg": float(new_avg),
        "created_at": rating.created_at.isoformat() if rating.created_at else None,
    }

@app.get("/api/v1/tips/random", response_model=TipResponse)
def random_tip(db: Session = Depends(get_db)):
    tips = db.query(Tip).all()
    if not tips:
        return {"id": 0, "title": "Dica", "content": "Verifique links suspeitos.", "source": "sistema", "created_at": datetime.now(timezone.utc).isoformat()}
    tip = random.choice(tips)
    return {
        "id": tip.id,
        "title": tip.title,
        "content": tip.content,
        "source": tip.source,
        "created_at": tip.created_at.isoformat() if tip.created_at else None,
    }

@app.get("/api/v1/tips", response_model=list[TipResponse])
def list_tips(db: Session = Depends(get_db)):
    tips = db.query(Tip).all()
    return [
        {
            "id": tip.id,
            "title": tip.title,
            "content": tip.content,
            "source": tip.source,
            "created_at": tip.created_at.isoformat() if tip.created_at else None,
        }
        for tip in tips
    ]

@app.post("/api/v1/posts/{post_id}/comments", status_code=status.HTTP_201_CREATED, response_model=CommentCreateResponse)
def create_comment(post_id: int, comment: CommentCreate, user: User = Depends(get_auth_user), db: Session = Depends(get_db)):
    # Validate post exists
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post não encontrado")
    # Create comment
    new_comment = Comment(content=comment.content, post_id=post_id, user_id=user.id)
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)
    return {
        "id": new_comment.id,
        "post_id": new_comment.post_id,
        "content": new_comment.content,
        "author": {"id": user.id, "name": user.name},
        "created_at": new_comment.created_at.isoformat() if new_comment.created_at else None,
    }

REDDIT_MOCK_POSTS = [
    {"reddit_id": "mock1", "title": "Cuidado com golpe do falso suporte técnico da Microsoft", "url": "https://reddit.com/r/golpes", "author": "usuario_alerta", "created_at": "2024-05-01T10:00:00+00:00"},
    {"reddit_id": "mock2", "title": "Golpe do Pix: como funciona e como se proteger", "url": "https://reddit.com/r/golpes", "author": "seguranca_digital", "created_at": "2024-05-02T14:30:00+00:00"},
    {"reddit_id": "mock3", "title": "Recebi mensagem falsa do meu banco pedindo dados — compartilhando para alertar", "url": "https://reddit.com/r/golpes", "author": "vitima_alerta", "created_at": "2024-05-03T09:15:00+00:00"},
    {"reddit_id": "mock4", "title": "Golpe da falsa central de atendimento: como identificar", "url": "https://reddit.com/r/golpes", "author": "conscientizacao", "created_at": "2024-05-04T16:00:00+00:00"},
    {"reddit_id": "mock5", "title": "Perfis falsos no WhatsApp se passando por familiares pedindo dinheiro", "url": "https://reddit.com/r/golpes", "author": "denuncias_br", "created_at": "2024-05-05T11:45:00+00:00"},
    {"reddit_id": "mock6", "title": "Golpe do emprego falso: vaga muito boa para ser verdade", "url": "https://reddit.com/r/golpes", "author": "rh_alerta", "created_at": "2024-05-06T08:20:00+00:00"},
    {"reddit_id": "mock7", "title": "Site falso de loja famosa roubou meu cartão — cuidado!", "url": "https://reddit.com/r/golpes", "author": "compra_segura", "created_at": "2024-05-07T19:00:00+00:00"},
    {"reddit_id": "mock8", "title": "Golpe do motoboy: entregador busca cartão e senha na sua casa", "url": "https://reddit.com/r/golpes", "author": "banco_alerta", "created_at": "2024-05-08T13:10:00+00:00"},
]

@app.get("/api/v1/reddit/golpes", response_model=list[RedditPostResponse])
async def reddit_proxy(limit: int = 5):
    limit = max(1, min(limit, 100))
    url = f"https://www.reddit.com/r/golpes/new.json?limit={limit}"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.get(url, headers={"User-Agent": "ProjetoGolpesBot/1.0"})
            if res.status_code != 200:
                return REDDIT_MOCK_POSTS[:limit]
            data = res.json()
            posts = []
            for p in data.get('data', {}).get('children', []):
                post_data = p.get('data', {})
                reddit_id = post_data.get('id', '')
                created_utc = post_data.get('created_utc', 0)
                created_at = datetime.fromtimestamp(created_utc, tz=timezone.utc).isoformat() if created_utc else None
                posts.append({
                    "reddit_id": reddit_id,
                    "title": post_data.get('title', ''),
                    "url": f"https://reddit.com{post_data.get('permalink', '')}",
                    "author": post_data.get('author', 'unknown'),
                    "created_at": created_at,
                })
            return posts
    except httpx.RequestError:
        return REDDIT_MOCK_POSTS[:limit]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)