# 订单仓库转邮轮订单处理功能

**日期**: 2025-11-24
**状态**: 已完成

## 功能概述

在订单仓库详情页面添加"处理订单"按钮，允许用户将已核验的订单转入邮轮订单处理流程，进行产品匹配、供应商分配和邮件准备。

### 使用场景

1. 用户上传 PDF 订单到订单仓库
2. 系统完成 Gemini 解析和 OCR 验证
3. 用户人工核验并确认数据
4. 点击"处理订单"按钮，跳转到邮轮订单流程
5. 继续进行产品匹配、供应商分配、生成询价邮件

---

## 实现详情

### 数据流

```
订单仓库详情页 [处理订单按钮]
    ↓
POST /order-repository/orders/{id}/convert-to-cruise-order
    ↓
后端转换数据格式，存入 _temp_storage
    ↓
前端收到 CruiseOrderUploadResponse
    ↓
存入 sessionStorage
    ↓
跳转到 /dashboard/cruise-orders?from=repository
    ↓
cruise-orders 页面从 sessionStorage 加载数据
    ↓
直接进入 analysis 步骤
```

### 后端实现

#### API 端点

**文件**: `backend/app/api/api_v1/endpoints/order_repository.py`

```python
@router.post("/orders/{order_id}/convert-to-cruise-order", response_model=CruiseOrderUploadResponse)
async def convert_to_cruise_order(order_id: int, ...)
```

**功能**:
- 验证订单状态必须是 `manually_verified`
- 验证订单有 `country_id` 和 `port_id`
- 转换 Order Repository 数据为 CruiseOrderHeader 格式
- 存入 `_temp_storage` 供后续 API 使用
- 返回 `CruiseOrderUploadResponse`

**数据转换**:
- `CruiseOrderItem` → `CruiseOrderProduct`
- 优先级：确认值 > Gemini值 > 原始值
- 字段映射：
  - `product_name`: confirmed → gemini → original
  - `quantity`: confirmed → gemini → original
  - `unit_price`: confirmed → gemini → original
  - `product_code`: confirmed → gemini → original
  - `unit`: gemini → original

### 前端实现

#### 1. API 客户端

**文件**: `admin-frontend/src/lib/api/order-repository.ts`

```typescript
export interface ConvertToCruiseOrderResponse {
  upload_id: number;
  file_name: string;
  total_orders: number;
  total_products: number;
  orders: any[];
  status: string;
  created_at: string;
}

export async function convertToCruiseOrder(orderId: number): Promise<ConvertToCruiseOrderResponse>
```

#### 2. 详情页面按钮

**文件**: `admin-frontend/src/app/dashboard/order-repository/[id]/page.tsx`

- 添加 `converting` 状态
- 添加 `handleConvertToCruiseOrder` 处理函数
- 在"取消人工核验"按钮旁添加"处理订单"按钮
- 仅对 `manually_verified` 状态的订单显示

#### 3. Cruise Orders 页面

**文件**: `admin-frontend/src/app/dashboard/cruise-orders/page.tsx`

- 添加 `useEffect` 检查 URL 参数 `from=repository`
- 从 `sessionStorage` 加载数据
- 自动跳转到 `analysis` 步骤

---

## Bug 修复记录

### 1. delivery_date 类型错误

**问题**: 500 Internal Server Error
**原因**: `CruiseOrderHeader.delivery_date` 是 `datetime` 类型，但代码传的是字符串
**修复**: 添加日期字符串解析逻辑，支持多种格式

```python
# 解析delivery_date
loading_date_str = raw_data.get('loading_date', '') or (order.loading_date.isoformat() if order.loading_date else '')
delivery_date = datetime.now(timezone.utc)  # 默认值
if loading_date_str:
    for fmt in ['%Y-%m-%d', '%Y/%m/%d', '%d/%m/%Y']:
        try:
            delivery_date = datetime.strptime(loading_date_str, fmt)
            break
        except ValueError:
            continue
```

### 2. 缺少 unit 和 product_code 字段

**问题**: Schema 验证失败
**原因**: `CruiseOrderProduct` 需要这些字段但未设置
**修复**:

```python
product = CruiseOrderProduct(
    ...
    unit=item.gemini_unit or item.unit,
    product_code=item.confirmed_product_code or item.gemini_product_code or item.product_code
)
```

### 3. created_at 类型错误

**问题**: Schema 验证失败
**原因**: 传递 `.isoformat()` 字符串而非 `datetime` 对象
**修复**: `created_at=datetime.now(timezone.utc)`

### 4. 缺少地理位置信息

**问题**: 400 Bad Request - "缺少地理位置信息"
**原因**: 订单没有 `country_id` 和 `port_id`（迁移前创建的订单）
**修复**:
1. 在转换端点添加验证，给出清晰错误提示
2. 用户需手动在数据库中设置这些值

---

## 前置条件

### 订单要求

1. **状态**: 必须是 `manually_verified`（已人工核验）
2. **地理位置**: 必须有 `country_id` 和 `port_id`
3. **产品明细**: 必须有至少一个产品项

### 历史订单处理

对于在添加 `country_id`/`port_id` 字段迁移之前创建的订单，需要手动更新：

```sql
-- 查看订单当前状态
SELECT id, order_number, country_id, port_id
FROM cruise_orders
WHERE id = <order_id>;

-- 更新地理位置信息
UPDATE cruise_orders
SET country_id = <country_id>, port_id = <port_id>
WHERE id = <order_id>;
```

**国家ID参考**:
| ID | 国家 |
|----|------|
| 8 | CHINA |
| 9 | JAPAN |
| 10 | VIET NAM |
| 11 | AUSTRALIA |
| 12 | THAILAND |

---

## 文件清单

### 后端修改

| 文件 | 修改类型 | 说明 |
|------|----------|------|
| `app/api/api_v1/endpoints/order_repository.py` | 修改 | 添加 convert-to-cruise-order 端点 |
| `app/schemas/cruise_order.py` | 无修改 | 引用现有 schema |

### 前端修改

| 文件 | 修改类型 | 说明 |
|------|----------|------|
| `lib/api/order-repository.ts` | 修改 | 添加 convertToCruiseOrder 函数和类型 |
| `app/dashboard/order-repository/[id]/page.tsx` | 修改 | 添加处理订单按钮和逻辑 |
| `app/dashboard/cruise-orders/page.tsx` | 修改 | 添加从 sessionStorage 加载数据的逻辑 |

---

## 使用说明

### 操作步骤

1. 进入订单仓库详情页面 (`/dashboard/order-repository/{id}`)
2. 确认订单状态为"已人工核验"
3. 点击"处理订单"按钮
4. 确认对话框后，系统自动跳转到邮轮订单处理页面
5. 在 Analysis 步骤查看订单信息
6. 点击"开始匹配"进行产品匹配
7. 继续完成供应商分配和邮件准备

### 注意事项

1. 只有 `manually_verified` 状态的订单才能处理
2. 订单必须关联国家和港口才能进行产品匹配
3. 转换后的数据会存入临时存储，用于后续 API 调用
4. sessionStorage 数据在页面加载后会自动清除

---

## 后续优化建议

1. **自动检测历史订单**: 在详情页显示警告，提示用户设置地理位置信息
2. **批量处理**: 支持从订单列表批量转换多个订单
3. **状态同步**: 处理完成后更新订单仓库中的订单状态
4. **数据追溯**: 在邮轮订单流程中显示来源订单信息
