# 订单仓库产品匹配功能

**日期**: 2025-11-24
**状态**: 已完成

## 功能概述

在订单仓库详情页面添加产品匹配功能，将订单中的产品与数据库中的产品进行匹配，并比较价格差异。

### 匹配规则
- 匹配条件：`gemini_product_code` + `country_id`
- 同一产品代码 + 国家地区只会有一个匹配结果

### 显示内容
1. **匹配状态**：✓ 匹配成功 / ✗ 未匹配
2. **价格对比**：
   - 红色：订单价格高于数据库价格
   - 绿色：订单价格低于数据库价格
   - 灰色：价格一致

---

## 实现详情

### 后端实现

#### 1. Schema定义 (`app/schemas/order_repository.py`)

```python
class ProductMatchResult(BaseModel):
    """单个产品的匹配结果"""
    item_id: int
    line_number: int
    product_code: Optional[str] = None
    product_name: Optional[str] = None
    order_price: Optional[float] = None
    is_matched: bool
    db_product_id: Optional[int] = None
    db_product_name: Optional[str] = None
    db_price: Optional[float] = None
    price_diff: Optional[float] = None
    price_diff_percent: Optional[float] = None
    price_status: str = "unknown"  # "higher", "lower", "equal", "unknown"

class OrderMatchResponse(BaseModel):
    """订单产品匹配响应"""
    order_id: int
    country_id: Optional[int] = None
    total_items: int
    matched_count: int
    unmatched_count: int
    price_higher_count: int
    price_lower_count: int
    price_equal_count: int
    results: List[ProductMatchResult]
```

#### 2. 服务方法 (`app/services/order_repository_service.py`)

`match_products(order_id: int)` 方法：
- 获取订单及其country_id
- 遍历订单项，根据gemini_product_code + country_id查询Product表
- 计算价格差异和百分比
- 返回匹配统计和详细结果

#### 3. API端点 (`app/api/api_v1/endpoints/order_repository.py`)

```python
@router.get("/orders/{order_id}/match-products", response_model=OrderMatchResponse)
async def match_order_products(order_id: int, ...)
```

### 前端实现

#### 1. API客户端 (`lib/api/order-repository.ts`)

```typescript
export interface ProductMatchResult {
  item_id: number;
  line_number: number;
  product_code: string | null;
  product_name: string | null;
  order_price: number | null;
  is_matched: boolean;
  db_product_id: number | null;
  db_product_name: string | null;
  db_price: number | null;
  price_diff: number | null;
  price_diff_percent: number | null;
  price_status: 'higher' | 'lower' | 'equal' | 'unknown';
}

export async function matchOrderProducts(orderId: number): Promise<OrderMatchResponse>
```

#### 2. 详情页面 (`app/dashboard/order-repository/[id]/page.tsx`)

- 自动加载匹配结果（订单加载后）
- 统计摘要卡片：匹配成功数、价格偏高/偏低/一致数
- 详细表格：行号、产品代码、产品名称、匹配状态、订单价格、数据库价格、价格差异

---

## Bug修复：缺失country_id字段

### 问题描述
调用匹配API时返回500错误，因为`CruiseOrder`模型缺少`country_id`和`port_id`字段。

### 根本原因
1. 模型中未定义这两个字段
2. 数据库中不存在这两列
3. 上传服务虽然接收这些值但未保存

### 修复步骤

#### 1. 模型更新 (`app/models/models.py`)

在CruiseOrder模型中添加：
```python
# ===== 订单仓库功能：国家和港口关联 =====
country_id = Column(Integer, ForeignKey("countries.id"), nullable=True)
port_id = Column(Integer, ForeignKey("ports.id"), nullable=True)
```

#### 2. 数据库迁移 (`alembic/versions/005_add_country_port_to_cruise_orders.py`)

```python
def upgrade():
    op.add_column('cruise_orders', sa.Column('country_id', sa.Integer(), nullable=True))
    op.add_column('cruise_orders', sa.Column('port_id', sa.Integer(), nullable=True))
    op.create_foreign_key('fk_cruise_orders_country', ...)
    op.create_foreign_key('fk_cruise_orders_port', ...)
    op.create_index('ix_cruise_orders_country_id', ...)
```

#### 3. 服务修复 (`app/services/order_repository_service.py`)

在`create_order_from_upload`方法中保存这些值：
```python
cruise_order = CruiseOrder(
    ...
    country_id=country_id,  # 新增
    port_id=port_id  # 新增
)
```

#### 4. 执行迁移

创建直接执行脚本 `run_migration_005.py` 并运行：
```bash
python run_migration_005.py
```

---

## 文件清单

### 后端修改
| 文件 | 修改类型 | 说明 |
|------|----------|------|
| `app/models/models.py` | 修改 | 添加country_id和port_id字段 |
| `app/schemas/order_repository.py` | 修改 | 添加ProductMatchResult和OrderMatchResponse |
| `app/services/order_repository_service.py` | 修改 | 添加match_products方法，修复create_order_from_upload |
| `app/api/api_v1/endpoints/order_repository.py` | 修改 | 添加match-products端点 |
| `alembic/versions/005_add_country_port_to_cruise_orders.py` | 新增 | 数据库迁移脚本 |
| `run_migration_005.py` | 新增 | 直接执行迁移的脚本 |

### 前端修改
| 文件 | 修改类型 | 说明 |
|------|----------|------|
| `lib/api/order-repository.ts` | 修改 | 添加类型定义和API函数 |
| `app/dashboard/order-repository/[id]/page.tsx` | 修改 | 添加匹配结果显示UI |

---

## 使用说明

### 新订单
上传订单时选择国家和港口，系统会自动保存并支持产品匹配。

### 现有订单
需要手动在数据库中设置country_id：
```sql
UPDATE cruise_orders SET country_id = 12 WHERE id = 24;
```

### 查看匹配结果
1. 进入订单详情页面
2. 切换到"产品明细"标签
3. 系统自动显示匹配结果

---

## 国家ID参考

| ID | 国家 |
|----|------|
| 8 | CHINA |
| 9 | JAPAN |
| 10 | VIET NAM |
| 11 | AUSTRALIA |
| 12 | THAILAND |

---

## 注意事项

1. **无国家ID的订单**：显示"订单未关联国家，无法进行产品匹配"
2. **未匹配产品**：可能是产品代码不存在或国家不匹配
3. **价格差异容差**：小于0.01视为相等
