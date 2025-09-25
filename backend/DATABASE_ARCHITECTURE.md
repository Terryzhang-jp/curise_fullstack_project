# 数据库架构与连接管理文档

## 📋 目录
- [数据库基本信息](#数据库基本信息)
- [连接架构设计](#连接架构设计)
- [Session管理机制](#session管理机制)
- [配置说明](#配置说明)
- [API请求流程](#api请求流程)
- [最佳实践](#最佳实践)
- [故障排查](#故障排查)

## 数据库基本信息

### 生产环境
- **数据库类型**: PostgreSQL 17.4
- **托管服务**: Supabase (AWS)
- **连接模式**: Connection Pooler (Pgbouncer)
- **连接端口**: 6543
- **SSL模式**: Required
- **数据表数量**: 17个核心表
- **主要数据**: 444+ 产品记录

### 开发环境
- **默认配置**: PostgreSQL 或 SQLite
- **连接字符串**: 通过环境变量配置

## 连接架构设计

### 架构图
```
┌─────────────────┐     HTTP Request      ┌─────────────────┐
│                 │ ◄──────────────────► │                 │
│   Next.js       │                       │    FastAPI      │
│   Frontend      │   JSON + JWT Token    │    Backend      │
│                 │                       │                 │
└─────────────────┘                       └────────┬────────┘
                                                    │
                                          Dependency Injection
                                                    │
                                          ┌─────────▼────────┐
                                          │   get_db()       │
                                          │   Function       │
                                          └─────────┬────────┘
                                                    │
                                          Session per Request
                                                    │
                                          ┌─────────▼────────┐
                                          │  SessionLocal    │
                                          │  (SQLAlchemy)    │
                                          └─────────┬────────┘
                                                    │
                                            Connection Pool
                                                    │
                                          ┌─────────▼────────┐
                                          │  Database Engine │
                                          │   pool_size=10   │
                                          │ max_overflow=20  │
                                          └─────────┬────────┘
                                                    │
                                                 SSL/TLS
                                                    │
                                          ┌─────────▼────────┐
                                          │   PostgreSQL     │
                                          │   (Supabase)     │
                                          └──────────────────┘
```

## Session管理机制

### 1. 数据库引擎配置 (`app/db/session.py`)

```python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# 创建数据库引擎（全局唯一）
engine = create_engine(
    settings.SQLALCHEMY_DATABASE_URI,  # 数据库连接URL
    pool_pre_ping=True,     # 连接前检查连接是否有效
    pool_size=10,           # 基础连接池大小
    max_overflow=20,        # 最大溢出连接数（总共30个）
    pool_timeout=30,        # 获取连接超时时间（秒）
    pool_recycle=3600,      # 连接回收时间（1小时）
)

# 创建Session工厂（用于生成Session实例）
SessionLocal = sessionmaker(
    autocommit=False,       # 不自动提交
    autoflush=False,        # 不自动刷新
    bind=engine            # 绑定到引擎
)
```

### 2. 依赖注入函数 (`app/api/deps.py`)

```python
def get_db() -> Generator:
    """
    FastAPI依赖注入函数
    为每个请求创建独立的数据库Session
    """
    try:
        db = SessionLocal()  # 创建新Session
        yield db            # 提供给请求处理函数
    finally:
        db.close()          # 请求结束后关闭Session
```

### 3. Session生命周期

| 阶段 | 操作 | 说明 |
|------|------|------|
| 1. 请求到达 | FastAPI接收HTTP请求 | 客户端发起API调用 |
| 2. 依赖注入 | 调用`get_db()` | FastAPI自动调用 |
| 3. 创建Session | `SessionLocal()` | 从连接池获取连接 |
| 4. 执行业务 | CRUD操作 | 使用Session查询/修改数据 |
| 5. 返回响应 | 返回JSON | 处理完成，返回结果 |
| 6. 清理资源 | `db.close()` | finally块确保Session关闭 |
| 7. 归还连接 | 返回连接池 | 连接可被其他请求复用 |

## 配置说明

### 环境变量配置

#### 开发环境 (`.env`)
```bash
# PostgreSQL配置
POSTGRES_SERVER=localhost
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=cruise_system_development

# 或使用SQLite
SQLITE_DB_PATH=./test.db
```

#### 生产环境 (`env_vars.yaml`)
```yaml
ENV: production
SUPABASE_DB_URL: postgresql://user:password@host:6543/postgres?sslmode=require
SECRET_KEY: your-secret-key-here
LOG_LEVEL: INFO
```

### 配置优先级 (`app/core/config.py`)

```python
@property
def get_database_url(self) -> str:
    # 优先级1: SQLite（本地开发）
    if self.SQLITE_DB_PATH:
        return f"sqlite:///{self.SQLITE_DB_PATH}"
    
    # 优先级2: Supabase（生产环境）
    if self.SUPABASE_DB_URL:
        return self.SUPABASE_DB_URL
    
    # 优先级3: 标准PostgreSQL
    return f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}/{self.POSTGRES_DB}"
```

## API请求流程

### 完整的CRUD请求流程示例

```python
# 1. API端点定义
@router.get("/products", response_model=List[Product])
def read_products(
    db: Session = Depends(deps.get_db),  # 注入数据库Session
    skip: int = 0,
    limit: int = 100,
) -> Any:
    # 2. 使用Session执行查询
    products = crud.product.get_multi(db, skip=skip, limit=limit)
    
    # 3. 返回结果（Session会自动关闭）
    return products
```

### 前端调用示例

```typescript
// Next.js前端代码
const getProducts = async () => {
    // 1. 发送HTTP请求
    const response = await axios.get('/api/v1/products', {
        headers: {
            'Authorization': `Bearer ${token}`  // JWT认证
        }
    });
    
    // 2. 后端自动处理Session创建和关闭
    return response.data;
};
```

## 最佳实践

### ✅ 推荐做法

1. **使用依赖注入管理Session**
   ```python
   def create_item(
       item: ItemCreate,
       db: Session = Depends(get_db)  # 正确：使用依赖注入
   ):
       return crud.item.create(db, obj_in=item)
   ```

2. **显式事务管理（复杂操作）**
   ```python
   def complex_operation(db: Session = Depends(get_db)):
       try:
           # 多个数据库操作
           product = crud.product.create(db, obj_in=product_data)
           order = crud.order.create(db, obj_in=order_data)
           
           db.commit()  # 显式提交
           return {"success": True}
       except Exception as e:
           db.rollback()  # 出错时回滚
           raise HTTPException(status_code=500, detail=str(e))
   ```

3. **使用连接池预检查**
   ```python
   pool_pre_ping=True  # 确保连接有效性
   ```

4. **合理设置连接池大小**
   - 小型应用: pool_size=5, max_overflow=10
   - 中型应用: pool_size=10, max_overflow=20 （当前配置）
   - 大型应用: pool_size=20, max_overflow=40

### ❌ 避免做法

1. **不要创建全局Session**
   ```python
   # 错误：全局Session
   global_db = SessionLocal()  # ❌ 线程不安全
   ```

2. **不要忘记关闭Session**
   ```python
   # 错误：没有关闭Session
   db = SessionLocal()
   products = db.query(Product).all()
   # 忘记 db.close() ❌
   ```

3. **不要在多个请求间共享Session**
   ```python
   # 错误：Session跨请求使用
   cached_session = None  # ❌ 不要缓存Session
   ```

## 故障排查

### 常见问题及解决方案

| 问题 | 可能原因 | 解决方案 |
|------|----------|----------|
| 连接池耗尽 | 并发请求过多 | 增加`pool_size`和`max_overflow` |
| 连接超时 | 网络问题或数据库负载高 | 检查网络，优化查询 |
| SSL连接失败 | 证书问题 | 确认`sslmode=require`配置 |
| Session未关闭 | 代码错误 | 使用依赖注入确保自动关闭 |
| 事务死锁 | 并发更新同一数据 | 添加重试机制或优化锁策略 |

### 监控命令

```python
# 检查数据库连接状态
def check_db_status():
    """检查数据库连接池状态"""
    from app.db.session import engine
    
    pool = engine.pool
    return {
        "size": pool.size(),           # 连接池大小
        "checked_in": pool.checkedin(), # 空闲连接数
        "overflow": pool.overflow(),    # 溢出连接数
        "total": pool.total()           # 总连接数
    }
```

### 测试连接

```bash
# 运行测试脚本
python test_db_connection.py

# 输出示例
============================================================
数据库连接测试
============================================================
环境: production
数据库URL: postgresql://postgres.xxx:****@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require

✅ 数据库连接成功!
```

## 性能优化建议

1. **查询优化**
   - 使用`joinedload`预加载关联数据
   - 添加适当的数据库索引
   - 使用分页避免一次加载过多数据

2. **批量操作**
   ```python
   # 批量插入优化
   db.bulk_insert_mappings(Product, product_list)
   db.commit()
   ```

3. **缓存策略**
   - 对频繁查询的数据使用Redis缓存
   - 设置合理的缓存过期时间

4. **监控告警**
   - 监控连接池使用率
   - 设置慢查询日志
   - 添加性能指标采集

## 安全建议

1. **使用SSL连接**: 生产环境必须启用`sslmode=require`
2. **密码管理**: 使用环境变量，避免硬编码
3. **SQL注入防护**: 使用ORM参数化查询
4. **连接数限制**: 防止连接池攻击
5. **定期更新**: 及时更新PostgreSQL和SQLAlchemy版本

## 相关文件

- `/app/core/config.py` - 数据库配置
- `/app/db/session.py` - 数据库引擎和Session配置
- `/app/api/deps.py` - 依赖注入函数
- `/app/crud/*.py` - CRUD操作实现
- `/app/models/models.py` - ORM模型定义
- `/test_db_connection.py` - 数据库连接测试脚本

## 更新日志

- 2025-01-03: 初始版本，记录当前数据库架构
- 连接池配置: pool_size=10, max_overflow=20
- 使用Supabase PostgreSQL作为生产数据库