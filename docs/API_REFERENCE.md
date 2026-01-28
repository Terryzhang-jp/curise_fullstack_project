# API 接口参考手册

> 完整的API端点文档，包含请求/响应示例

---

## 目录

1. [认证 (Authentication)](#1-认证-authentication)
2. [用户管理 (Users)](#2-用户管理-users)
3. [产品管理 (Products)](#3-产品管理-products)
4. [供应商管理 (Suppliers)](#4-供应商管理-suppliers)
5. [邮轮订单 (Cruise Orders)](#5-邮轮订单-cruise-orders)
6. [Excel生成 (Excel Generator)](#6-excel生成-excel-generator)
7. [数据导入 (Data Import)](#7-数据导入-data-import)
8. [邮件设置 (Email Settings)](#8-邮件设置-email-settings)

---

## 基础信息

### 基础URL

```
生产环境: https://cruise-backend-1083982545507.asia-northeast1.run.app
开发环境: http://localhost:8000
```

### API版本

- `/api/v1` - 主要业务API
- `/api/v2` - Excel生成等扩展API

### 认证方式

所有需要认证的接口需要在请求头中携带JWT Token:

```http
Authorization: Bearer <access_token>
```

### 通用响应格式

**成功响应**
```json
{
  "data": { ... },
  "message": "操作成功"
}
```

**错误响应**
```json
{
  "detail": "错误描述信息"
}
```

**分页响应**
```json
{
  "items": [ ... ],
  "total": 100,
  "page": 1,
  "size": 20
}
```

---

## 1. 认证 (Authentication)

### 1.1 用户登录

获取访问令牌。

```http
POST /api/v1/auth/login
Content-Type: application/x-www-form-urlencoded
```

**请求参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户邮箱 |
| password | string | 是 | 密码 |

**请求示例**

```bash
curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin@example.com&password=adminpassword"
```

**响应示例**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 604800,
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "full_name": "管理员",
    "role": "superadmin",
    "is_active": true
  }
}
```

### 1.2 获取当前用户

```http
GET /api/v1/auth/me
Authorization: Bearer <token>
```

**响应示例**

```json
{
  "id": 1,
  "email": "admin@example.com",
  "full_name": "管理员",
  "role": "superadmin",
  "is_active": true,
  "created_at": "2025-01-01T00:00:00Z"
}
```

### 1.3 修改密码

```http
POST /api/v1/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**

```json
{
  "current_password": "oldpassword",
  "new_password": "newpassword123"
}
```

---

## 2. 用户管理 (Users)

### 2.1 获取用户列表

```http
GET /api/v1/users
Authorization: Bearer <token>
```

**查询参数**

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| skip | int | 0 | 跳过记录数 |
| limit | int | 100 | 返回记录数 |
| role | string | - | 按角色筛选 |

**响应示例**

```json
[
  {
    "id": 1,
    "email": "admin@example.com",
    "full_name": "管理员",
    "role": "superadmin",
    "is_active": true,
    "created_at": "2025-01-01T00:00:00Z"
  },
  {
    "id": 2,
    "email": "user@example.com",
    "full_name": "普通用户",
    "role": "user",
    "is_active": true,
    "created_at": "2025-01-02T00:00:00Z"
  }
]
```

### 2.2 创建用户

```http
POST /api/v1/users
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**

```json
{
  "email": "newuser@example.com",
  "password": "password123",
  "full_name": "新用户",
  "role": "user",
  "is_active": true
}
```

### 2.3 更新用户

```http
PUT /api/v1/users/{user_id}
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**

```json
{
  "full_name": "更新后的名称",
  "role": "admin",
  "is_active": true
}
```

---

## 3. 产品管理 (Products)

### 3.1 获取产品列表

```http
GET /api/v1/products
Authorization: Bearer <token>
```

**查询参数**

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| skip | int | 0 | 跳过记录数 |
| limit | int | 20 | 返回记录数 |
| search | string | - | 搜索关键词 |
| category_id | int | - | 分类ID筛选 |
| supplier_id | int | - | 供应商ID筛选 |

**响应示例**

```json
{
  "items": [
    {
      "id": 1,
      "code": "PRD001",
      "name": "Fresh Salmon Fillet",
      "name_jp": "サーモンフィレ",
      "pack_size": "6-10ct/10kg",
      "unit": "CT",
      "unit_price": 15000.00,
      "currency": "JPY",
      "category": {
        "id": 1,
        "name": "Seafood"
      },
      "supplier": {
        "id": 1,
        "name": "海鮮供應商A"
      }
    }
  ],
  "total": 150,
  "page": 1,
  "size": 20
}
```

### 3.2 创建产品

```http
POST /api/v1/products
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**

```json
{
  "code": "PRD002",
  "name": "Wagyu Beef A5",
  "name_jp": "和牛A5",
  "description": "Premium Japanese Wagyu",
  "pack_size": "1kg/pack",
  "unit": "KG",
  "unit_price": 50000.00,
  "currency": "JPY",
  "category_id": 2,
  "supplier_id": 3,
  "country_id": 1
}
```

### 3.3 更新产品

```http
PUT /api/v1/products/{product_id}
Authorization: Bearer <token>
Content-Type: application/json
```

### 3.4 删除产品

```http
DELETE /api/v1/products/{product_id}
Authorization: Bearer <token>
```

### 3.5 搜索产品

```http
GET /api/v1/products/search?q={keyword}
Authorization: Bearer <token>
```

---

## 4. 供应商管理 (Suppliers)

### 4.1 获取供应商列表

```http
GET /api/v1/suppliers
Authorization: Bearer <token>
```

**响应示例**

```json
[
  {
    "id": 1,
    "code": "SUP001",
    "name": "海鮮供應商A",
    "name_jp": "海鮮サプライヤーA",
    "email": "supplier@example.com",
    "phone": "+81-3-1234-5678",
    "contact": "田中太郎",
    "country": {
      "id": 1,
      "code": "JPN",
      "name": "Japan"
    },
    "categories": [
      { "id": 1, "name": "Seafood" },
      { "id": 3, "name": "Frozen Food" }
    ]
  }
]
```

### 4.2 更新供应商分类

```http
PUT /api/v1/suppliers/{supplier_id}/categories
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**

```json
{
  "category_ids": [1, 2, 3]
}
```

### 4.3 发送询价邮件

```http
POST /api/v1/suppliers/send-inquiry-email
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**表单参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| supplier_id | int | 是 | 供应商ID |
| subject | string | 是 | 邮件主题 |
| content | string | 是 | 邮件内容 |
| products_data | string | 否 | 产品JSON数据 |
| delivery_address | string | 否 | 交货地址 |
| country_code | string | 否 | 国家代码 (JPN/AUS) |
| additional_attachments | file[] | 否 | 额外附件 |

**请求示例**

```bash
curl -X POST "http://localhost:8000/api/v1/suppliers/send-inquiry-email" \
  -H "Authorization: Bearer <token>" \
  -F "supplier_id=1" \
  -F "subject=询价单 - 20250124" \
  -F "content=请查收附件中的询价单" \
  -F "country_code=JPN"
```

---

## 5. 邮轮订单 (Cruise Orders)

### 5.1 获取订单列表

```http
GET /api/v1/cruise-orders
Authorization: Bearer <token>
```

**查询参数**

| 参数 | 类型 | 说明 |
|------|------|------|
| skip | int | 跳过记录数 |
| limit | int | 返回记录数 |
| status | string | 状态筛选 (pending/processing/completed) |

**响应示例**

```json
[
  {
    "id": 1,
    "order_number": "CO-20250124-001",
    "ship_name": "Diamond Princess",
    "company_name": "Princess Cruises",
    "destination_port": "Yokohama",
    "delivery_date": "2025-02-15",
    "status": "processing",
    "total_amount": 5000000.00,
    "currency": "JPY",
    "items_count": 25,
    "created_at": "2025-01-24T10:00:00Z"
  }
]
```

### 5.2 创建订单 (上传Excel)

```http
POST /api/v1/cruise-orders
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**表单参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | file | 是 | Excel文件 (.xlsx/.xls) |

**响应示例**

```json
{
  "id": 1,
  "order_number": "CO-20250124-001",
  "status": "pending",
  "items": [
    {
      "id": 1,
      "item_code": "SAL001",
      "item_name": "Fresh Salmon",
      "quantity": 100,
      "unit": "KG",
      "unit_price": 1500.00
    }
  ],
  "message": "订单创建成功，共解析 25 个产品项目"
}
```

### 5.3 获取订单详情

```http
GET /api/v1/cruise-orders/{order_id}
Authorization: Bearer <token>
```

**响应示例**

```json
{
  "id": 1,
  "order_number": "CO-20250124-001",
  "ship_name": "Diamond Princess",
  "company_name": "Princess Cruises",
  "destination_port": "Yokohama",
  "delivery_date": "2025-02-15",
  "status": "processing",
  "raw_data": { ... },
  "matched_data": { ... },
  "supplier_assignments": { ... },
  "items": [
    {
      "id": 1,
      "item_code": "SAL001",
      "item_name": "Fresh Salmon",
      "quantity": 100,
      "unit": "KG",
      "unit_price": 1500.00,
      "matched_product": {
        "id": 10,
        "code": "PRD-SAL-001",
        "name": "Fresh Atlantic Salmon"
      },
      "match_confidence": 0.95,
      "supplier": {
        "id": 1,
        "name": "海鮮供應商A"
      }
    }
  ],
  "total_amount": 5000000.00,
  "currency": "JPY"
}
```

### 5.4 产品匹配

```http
POST /api/v1/cruise-orders/{order_id}/match
Authorization: Bearer <token>
```

**响应示例**

```json
{
  "matched_items": [
    {
      "item_id": 1,
      "original_code": "SAL001",
      "original_name": "Fresh Salmon",
      "matched_product": {
        "id": 10,
        "code": "PRD-SAL-001",
        "name": "Fresh Atlantic Salmon"
      },
      "confidence": 0.95,
      "match_type": "code_match"
    }
  ],
  "unmatched_items": [
    {
      "item_id": 5,
      "original_code": "UNKNOWN",
      "original_name": "Special Item"
    }
  ],
  "match_summary": {
    "total": 25,
    "matched": 23,
    "unmatched": 2,
    "match_rate": 0.92
  }
}
```

### 5.5 供应商分配

```http
POST /api/v1/cruise-orders/{order_id}/assign-suppliers
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**

```json
{
  "assignments": [
    {
      "item_id": 1,
      "supplier_id": 1
    },
    {
      "item_id": 2,
      "supplier_id": 2
    }
  ]
}
```

---

## 6. Excel生成 (Excel Generator)

### 6.1 预览采购订单

```http
POST /api/v2/excel/preview-purchase-order
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**

```json
{
  "supplier_id": 1,
  "supplier_name": "海鮮供應商A",
  "products": [
    {
      "po_number": "20250124ML",
      "product_code": "PRD001",
      "product_name_en": "Fresh Salmon Fillet",
      "product_name_jp": "サーモンフィレ",
      "pack_size": "6-10ct/10kg",
      "quantity": 100,
      "unit": "CT",
      "unit_price": 15000.00,
      "amount": 1500000.00,
      "currency": "JPY"
    }
  ],
  "delivery_date": "2025-02-15",
  "delivery_address": "神奈川県横浜市中区海岸通り1-1-4",
  "delivery_recipient": "株式会社松武",
  "contact_person": "担当：Ms.トウ 080-6259-5888",
  "total_amount": 1500000.00,
  "currency": "JPY",
  "ship_name": "Diamond Princess",
  "country_code": "JPN"
}
```

**响应示例**

```json
{
  "preview_data": {
    "supplier_info": {
      "name": "海鮮供應商A",
      "email": "supplier@example.com"
    },
    "products": [...],
    "totals": {
      "subtotal": 1500000.00,
      "tax": 120000.00,
      "total": 1620000.00
    }
  }
}
```

### 6.2 生成采购订单Excel

```http
POST /api/v2/excel/generate-purchase-order
Authorization: Bearer <token>
Content-Type: application/json
```

**响应**: 返回Excel文件 (application/vnd.openxmlformats-officedocument.spreadsheetml.sheet)

**使用示例 (JavaScript)**

```javascript
const response = await fetch('/api/v2/excel/generate-purchase-order', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(purchaseOrderData)
});

const blob = await response.blob();
const url = window.URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = '询价单_供应商A_20250124.xlsx';
a.click();
```

---

## 7. 数据导入 (Data Import)

### 7.1 获取可导入表列表

```http
GET /api/v1/data-import/tables
Authorization: Bearer <token>
```

**响应示例**

```json
[
  {
    "name": "products",
    "display_name": "产品",
    "description": "产品主数据表",
    "required_fields": ["code", "name"],
    "optional_fields": ["name_jp", "pack_size", "unit_price"]
  },
  {
    "name": "suppliers",
    "display_name": "供应商",
    "description": "供应商主数据表",
    "required_fields": ["name", "email"],
    "optional_fields": ["phone", "address"]
  }
]
```

### 7.2 上传Excel文件

```http
POST /api/v1/data-import/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**表单参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | file | 是 | Excel文件 |
| table_name | string | 是 | 目标表名 |

**响应示例**

```json
{
  "upload_id": "abc123",
  "columns": ["code", "name", "price", "category"],
  "sample_data": [
    ["PRD001", "Product A", "1000", "Category 1"],
    ["PRD002", "Product B", "2000", "Category 2"]
  ],
  "total_rows": 150
}
```

### 7.3 数据验证 (流式)

```http
POST /api/v1/data-validation/validate
Authorization: Bearer <token>
Content-Type: application/json
Accept: text/event-stream
```

**请求体**

```json
{
  "upload_id": "abc123",
  "mapping": {
    "code": "code",
    "name": "name",
    "unit_price": "price"
  }
}
```

**响应 (Server-Sent Events)**

```
data: {"type": "progress", "current": 1, "total": 150, "message": "验证第1行"}

data: {"type": "progress", "current": 2, "total": 150, "message": "验证第2行"}

data: {"type": "error", "row": 15, "field": "price", "message": "价格必须为数字"}

data: {"type": "complete", "valid": 148, "errors": 2, "warnings": 0}
```

### 7.4 执行导入

```http
POST /api/v1/data-import/execute
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**

```json
{
  "upload_id": "abc123",
  "conflict_strategy": "skip"
}
```

**conflict_strategy 选项**:
- `skip`: 跳过冲突记录
- `update`: 更新现有记录
- `abort`: 遇到冲突终止

---

## 8. 邮件设置 (Email Settings)

### 8.1 获取邮件配置列表

```http
GET /api/v1/email-settings
Authorization: Bearer <token>
```

**响应示例**

```json
[
  {
    "id": 1,
    "name": "主邮箱",
    "email_address": "company@gmail.com",
    "smtp_server": "smtp.gmail.com",
    "smtp_port": 587,
    "is_gmail": true,
    "is_active": true,
    "is_default": true
  }
]
```

### 8.2 创建邮件配置

```http
POST /api/v1/email-settings
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**

```json
{
  "name": "备用邮箱",
  "email_address": "backup@gmail.com",
  "password": "app-specific-password",
  "is_gmail": true,
  "is_active": true
}
```

### 8.3 测试邮件发送

```http
POST /api/v1/email-settings/{config_id}/test
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**

```json
{
  "to_email": "test@example.com",
  "subject": "测试邮件",
  "body": "这是一封测试邮件"
}
```

---

## 错误码参考

| HTTP状态码 | 错误类型 | 说明 |
|-----------|---------|------|
| 400 | Bad Request | 请求参数错误 |
| 401 | Unauthorized | 未认证或Token过期 |
| 403 | Forbidden | 权限不足 |
| 404 | Not Found | 资源不存在 |
| 422 | Validation Error | 数据验证失败 |
| 500 | Internal Server Error | 服务器内部错误 |

**错误响应示例**

```json
{
  "detail": "Token已过期，请重新登录",
  "code": "TOKEN_EXPIRED"
}
```

```json
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "无效的邮箱格式",
      "type": "value_error.email"
    }
  ]
}
```

---

## API调用最佳实践

### 1. 错误处理

```javascript
try {
  const response = await api.get('/products');
  return response.data;
} catch (error) {
  if (error.response?.status === 401) {
    // Token过期，跳转登录
    router.push('/login');
  } else if (error.response?.status === 403) {
    // 权限不足
    toast.error('您没有权限执行此操作');
  } else {
    // 其他错误
    toast.error(error.response?.data?.detail || '操作失败');
  }
}
```

### 2. 请求重试

```javascript
const axiosInstance = axios.create({
  timeout: 30000
});

axiosInstance.interceptors.response.use(
  response => response,
  async error => {
    if (error.code === 'ECONNABORTED' && !error.config._retry) {
      error.config._retry = true;
      return axiosInstance(error.config);
    }
    throw error;
  }
);
```

### 3. 并发控制

```javascript
// 使用Promise.all处理并发请求
const [products, suppliers] = await Promise.all([
  api.get('/products'),
  api.get('/suppliers')
]);
```

---

**API参考手册结束**

> 如需更详细的接口说明，请访问 `/docs` 查看Swagger文档
