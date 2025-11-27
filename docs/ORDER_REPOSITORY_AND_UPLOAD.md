# 订单仓库与订单上传功能文档

> 本文档用于后续功能改进开发参考
> 创建日期: 2025-11-24

---

## 目录

1. [订单仓库 (Order Repository)](#1-订单仓库-order-repository)
2. [传统订单上传](#2-传统订单上传)
3. [两者对比](#3-两者对比)
4. [关键依赖与配置](#4-关键依赖与配置)
5. [数据库模型](#5-数据库模型)
6. [改进方向记录](#6-改进方向记录)

---

## 1. 订单仓库 (Order Repository)

基于 **双重解析验证** 的高级订单处理系统。

### 1.1 API 端点

**基础路径**: `/api/v1/order-repository`

| 方法 | 路径 | 功能 | 说明 |
|------|------|------|------|
| `POST` | `/upload` | 上传订单 | 上传PDF，自动触发Gemini解析+后台OCR验证 |
| `POST` | `/parse-gemini/{order_id}` | 手动Gemini解析 | 重新解析失败的订单 |
| `POST` | `/validate-ocr/{order_id}` | 手动OCR验证 | 重新验证失败的订单 |
| `POST` | `/cross-validate/{order_id}` | 交叉验证 | 对比Gemini和OCR结果 |
| `GET` | `/orders` | 订单列表 | 分页、筛选、搜索 |
| `GET` | `/orders/{order_id}` | 订单详情 | 包含所有解析数据和验证结果 |
| `PATCH` | `/orders/{order_id}/review` | 审核订单 | 用户确认/修正数据 |
| `DELETE` | `/orders/{order_id}` | 删除订单 | 删除订单及关联文件 |
| `GET` | `/stats` | 统计信息 | 处理时间、置信度等指标 |

### 1.2 处理流程

```
上传PDF → Gemini解析(20-40秒) → OCR验证(3-5分钟) → 交叉验证 → 用户审核
```

**状态流转**:
```
uploading → gemini_parsing → gemini_parsed → ocr_validating → ocr_validated → validation_complete → reviewed
```

### 1.3 核心文件位置

#### 后端

- **API端点**: `backend/app/api/api_v1/endpoints/order_repository.py`
- **数据模式**: `backend/app/schemas/order_repository.py`
- **服务层**: `backend/app/services/order_repository_service.py`
- **Gemini解析**: `backend/app/services/gemini_pdf_parser.py`
- **OCR匹配**: `backend/app/services/ocr_matcher.py`
- **验证引擎**: `backend/app/services/validation_engine.py`

#### 前端

- **API客户端**: `admin-frontend/src/lib/api/order-repository.ts`
- **页面组件**: `admin-frontend/src/app/dashboard/order-repository/`

### 1.4 数据结构

#### 请求/响应类型

```typescript
// 上传请求
interface OrderUploadRequest {
  file: File;
  country_id: number;
  port_id: number;
}

// 上传响应
interface OrderUploadResponse {
  order_id: number;
  status: string;
  message: string;
  processing_status: string;
}

// 订单列表查询
interface OrderListQuery {
  page?: number;
  page_size?: number;
  status?: string;
  search?: string;
  has_issues?: boolean;
}

// 订单明细修正
interface ItemCorrectionRequest {
  item_id: number;
  confirmed_product_code?: string;
  confirmed_product_name?: string;
  confirmed_quantity?: number;
  confirmed_unit_price?: number;
  correction_note?: string;
}
```

#### 订单明细数据结构

每个订单明细包含三套数据:

```typescript
interface OrderItemDetail {
  id: number;
  line_number: number;

  // 原始字段
  product_code: string | null;
  product_name: string;
  quantity: number;
  unit: string | null;
  unit_price: number | null;

  // Gemini解析字段
  gemini_product_code: string | null;
  gemini_product_name: string | null;
  gemini_quantity: number | null;
  gemini_unit: string | null;
  gemini_unit_price: number | null;
  gemini_confidence: number | null;

  // OCR解析字段
  ocr_product_code: string | null;
  ocr_product_name: string | null;
  ocr_quantity: number | null;
  ocr_unit: string | null;
  ocr_unit_price: number | null;
  ocr_confidence: number | null;

  // 验证标记
  has_code_mismatch: boolean;
  has_name_mismatch: boolean;
  has_quantity_mismatch: boolean;
  has_price_mismatch: boolean;
  validation_details: any;

  // 确认值
  confirmed_product_code: string | null;
  confirmed_product_name: string | null;
  confirmed_quantity: number | null;
  confirmed_unit_price: number | null;
  is_manually_corrected: boolean;
  correction_note: string | null;
}
```

### 1.5 服务层核心逻辑

`OrderRepositoryService` 类主要方法:

```python
class OrderRepositoryService:
    def __init__(self, db: Session):
        # 初始化 Gemini 解析器、验证引擎、OCR 匹配器

    def create_order_from_upload(file_upload, country_id, port_id, user_id) -> CruiseOrder:
        # 从上传文件创建订单记录

    def parse_with_gemini(order_id, pdf_path, country_id, port_id, user_id) -> Dict:
        # 使用 Gemini 解析订单 PDF

    def validate_with_ocr(order_id, pdf_path) -> Dict:
        # 使用 Google Document AI 进行 OCR 验证

    def cross_validate(order_id) -> Dict:
        # 交叉验证 Gemini 和 OCR 结果

    def review_order(order_id, user_id, corrections) -> Dict:
        # 处理用户审核和修正
```

### 1.6 超时配置

| 操作 | 超时时间 | 说明 |
|------|----------|------|
| 订单上传 | 180000ms (3分钟) | 包含Gemini解析 |
| Gemini解析 | 120000ms (2分钟) | 手动触发 |
| OCR验证 | 360000ms (6分钟) | 后台任务 |

---

## 2. 传统订单上传

简单的订单管理系统，用于处理Excel格式订单。

### 2.1 API 端点

**基础路径**: `/api/v1/orders`

| 方法 | 路径 | 功能 |
|------|------|------|
| `GET` | `/` | 获取订单列表 |
| `GET` | `/{id}` | 获取订单详情 |
| `GET` | `/statistics` | 订单统计 |
| `POST` | `/upload` | 上传Excel订单 |

### 2.2 核心文件位置

#### 后端

- **API端点**: `backend/app/api/api_v1/endpoints/orders.py`

#### 前端

- **API客户端**: `admin-frontend/src/lib/api/orders.ts`
- **上传页面**: `admin-frontend/src/app/dashboard/orders/upload/`
- **列表页面**: `admin-frontend/src/app/dashboard/orders/`

### 2.3 数据结构

```typescript
interface Order {
  id: number;
  order_no: string;
  ship?: { id: number; name: string; };
  company?: { id: number; name: string; };
  port?: { id: number; name: string; };
  order_date: string;
  delivery_date?: string;
  total_amount: number;
  status: "not_started" | "partially_processed" | "fully_processed";
  items?: OrderItem[];
}

interface OrderItem {
  id: number;
  product: { id: number; name: string; };
  supplier: { id: number; name: string; };
  quantity: number;
  unit_price: number;
  status: "processed" | "unprocessed";
}

interface OrderStatistics {
  total_orders: number;
  not_started_orders: number;
  partially_processed_orders: number;
  fully_processed_orders: number;
}
```

### 2.4 超时配置

- 订单上传: 60000ms (1分钟)

---

## 3. 两者对比

| 特性 | 订单仓库 | 传统订单上传 |
|------|----------|-------------|
| **文件格式** | PDF | Excel |
| **解析方式** | Gemini AI + OCR 双重验证 | 直接解析Excel |
| **验证机制** | 交叉验证 + 置信度评分 | 无 |
| **处理时间** | 3-6分钟 | 约1分钟 |
| **用户审核** | 有（可修正数据） | 无 |
| **错误追踪** | 详细（字段级别） | 基础 |
| **适用场景** | 高准确性要求、需要审计追踪 | 快速处理、数据已规范化 |

---

## 4. 关键依赖与配置

### 4.1 环境变量

```bash
# Gemini API (必需)
GOOGLE_API_KEY=your-google-api-key

# Google Document AI (OCR验证)
# 需要配置 Google Cloud 服务账号
```

### 4.2 外部服务

- **Google Gemini API**: PDF智能解析
- **Google Document AI**: OCR文字识别（2025-11-21 替代 PaddleOCR）

### 4.3 数据库迁移

相关迁移文件:
- `backend/alembic/versions/004_add_order_repository_fields.py`
- `backend/migrations/versions/004_add_order_repository_fields.py`

---

## 5. 数据库模型

### 5.1 CruiseOrder 表

订单仓库相关字段（在原有CruiseOrder基础上扩展）:

```python
# 处理状态
processing_status: str  # uploading, gemini_parsing, gemini_parsed, ocr_validating, ...
order_number: str

# 时间记录
gemini_started_at: datetime
gemini_completed_at: datetime
ocr_started_at: datetime
ocr_completed_at: datetime
validation_completed_at: datetime
reviewed_at: datetime

# 性能指标
gemini_processing_time: Decimal
ocr_processing_time: Decimal
gemini_avg_confidence: Decimal
ocr_avg_confidence: Decimal

# 验证结果
has_validation_issues: bool
validation_issues_count: int
validation_summary: JSON

# 原始数据
gemini_raw_result: JSON
ocr_raw_result: JSON

# 错误信息
gemini_error_message: str
ocr_error_message: str
```

### 5.2 CruiseOrderItem 表

订单明细扩展字段:

```python
# Gemini 解析字段
gemini_product_code: str
gemini_product_name: str
gemini_quantity: Decimal
gemini_unit: str
gemini_unit_price: Decimal
gemini_confidence: Decimal

# OCR 解析字段
ocr_product_code: str
ocr_product_name: str
ocr_quantity: Decimal
ocr_unit: str
ocr_unit_price: Decimal
ocr_confidence: Decimal

# 验证标记
has_code_mismatch: bool
has_name_mismatch: bool
has_quantity_mismatch: bool
has_price_mismatch: bool
validation_details: JSON

# 确认值
confirmed_product_code: str
confirmed_product_name: str
confirmed_quantity: Decimal
confirmed_unit_price: Decimal
is_manually_corrected: bool
correction_note: str
```

---

## 6. 改进方向记录

> 在此记录后续功能改进计划

### 6.1 待改进项

<!-- 在此添加改进计划 -->

### 6.2 已完成改进

<!-- 在此记录已完成的改进 -->

---

## 附录

### A. API 路由注册

在 `backend/app/api/api_v1/api.py` 中:

```python
from app.api.api_v1.endpoints import order_repository

api_router.include_router(
    order_repository.router,
    prefix="/order-repository",
    tags=["order-repository"]
)
```

### B. 前端路由

- 订单仓库页面: `/dashboard/order-repository`
- 传统订单页面: `/dashboard/orders`
- 传统订单上传: `/dashboard/orders/upload`
