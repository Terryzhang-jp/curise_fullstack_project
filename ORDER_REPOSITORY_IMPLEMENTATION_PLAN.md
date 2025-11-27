# 订单仓库功能实施计划

**功能名称**: Order Repository (订单仓库)
**目标**: 实现PDF/Excel订单的双重解析验证系统
**原则**: 不影响现有cruise-orders功能

---

## 📋 总体架构

### 数据流
```
上传 → Gemini解析(30s) → 后台OCR验证(5min) → Cross Validation → 用户审核
```

### 状态流转
```
uploading → gemini_parsing → gemini_parsed →
ocr_validating → ocr_validated → validation_complete → reviewed
```

---

## 🗄️ 阶段1: 数据库扩展

### 1.1 扩展 CruiseOrder 表

**新增字段**:
```python
# 处理状态
processing_status = Column(String(30), default='uploading')
# 可能的值: uploading, gemini_parsing, gemini_parsed,
#          ocr_validating, ocr_validated, validation_complete, reviewed

# 解析结果存储
gemini_raw_result = Column(JSON, nullable=True)  # Gemini完整JSON输出
ocr_raw_result = Column(JSON, nullable=True)     # PaddleOCR完整JSON输出

# Validation结果
validation_summary = Column(JSON, nullable=True)
# 格式: {
#   "po_number": {"status": "match/mismatch", "gemini": "xxx", "ocr": "xxx"},
#   "vendor_name": {...},
#   ...
# }

has_validation_issues = Column(Boolean, default=False)
validation_issues_count = Column(Integer, default=0)

# 性能指标
gemini_processing_time = Column(Numeric(10, 2), nullable=True)  # 秒
ocr_processing_time = Column(Numeric(10, 2), nullable=True)
gemini_avg_confidence = Column(Numeric(5, 2), nullable=True)    # 百分比
ocr_avg_confidence = Column(Numeric(5, 2), nullable=True)

# 时间戳
gemini_started_at = Column(DateTime, nullable=True)
gemini_completed_at = Column(DateTime, nullable=True)
ocr_started_at = Column(DateTime, nullable=True)
ocr_completed_at = Column(DateTime, nullable=True)
validation_completed_at = Column(DateTime, nullable=True)
reviewed_at = Column(DateTime, nullable=True)
reviewed_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

# 错误信息
gemini_error_message = Column(Text, nullable=True)
ocr_error_message = Column(Text, nullable=True)
```

### 1.2 扩展 CruiseOrderItem 表

**新增字段**:
```python
# Gemini解析结果
gemini_product_code = Column(String(100), nullable=True)
gemini_product_name = Column(String(500), nullable=True)
gemini_quantity = Column(Numeric(10, 2), nullable=True)
gemini_unit = Column(String(20), nullable=True)
gemini_unit_price = Column(Numeric(10, 2), nullable=True)
gemini_confidence = Column(Numeric(5, 2), nullable=True)

# OCR解析结果
ocr_product_code = Column(String(100), nullable=True)
ocr_product_name = Column(String(500), nullable=True)
ocr_quantity = Column(Numeric(10, 2), nullable=True)
ocr_unit = Column(String(20), nullable=True)
ocr_unit_price = Column(Numeric(10, 2), nullable=True)
ocr_confidence = Column(Numeric(5, 2), nullable=True)

# Validation标记
has_code_mismatch = Column(Boolean, default=False)
has_name_mismatch = Column(Boolean, default=False)
has_quantity_mismatch = Column(Boolean, default=False)
has_price_mismatch = Column(Boolean, default=False)

# 差异详情
validation_details = Column(JSON, nullable=True)
# 格式: {
#   "product_code": {"match": true, "gemini": "xxx", "ocr": "xxx"},
#   "quantity": {"match": false, "gemini": 100, "ocr": 101, "diff_pct": 1.0},
#   ...
# }

# 最终确认值（用户审核后）
confirmed_product_code = Column(String(100), nullable=True)
confirmed_product_name = Column(String(500), nullable=True)
confirmed_quantity = Column(Numeric(10, 2), nullable=True)
confirmed_unit_price = Column(Numeric(10, 2), nullable=True)
is_manually_corrected = Column(Boolean, default=False)
correction_note = Column(Text, nullable=True)
```

### 1.3 Alembic Migration
- 创建migration文件
- 添加新字段
- 保持向后兼容（nullable=True）

---

## 🔧 阶段2: Backend API实现

### 2.1 新API路由: `/api/v1/order-repository`

#### 端点列表:

**1. POST /upload**
```python
"""
上传订单文件并创建CruiseOrder记录
- 保存文件到FileUpload
- 创建CruiseOrder记录 (status='uploading')
- 触发Gemini解析
- 返回order_id
"""
Request: FormData (file, country_id, port_id)
Response: {
  "order_id": 123,
  "status": "gemini_parsing",
  "message": "订单已上传，正在解析..."
}
```

**2. POST /parse-gemini/{order_id}**
```python
"""
使用Gemini解析订单（同步或异步）
- 调用GeminiPDFParser
- 保存结果到gemini_raw_result
- 创建CruiseOrderItem记录（gemini_*字段）
- 更新status='gemini_parsed'
- 自动触发OCR验证
"""
Response: {
  "order_id": 123,
  "status": "gemini_parsed",
  "total_products": 10,
  "processing_time": 28.5,
  "avg_confidence": 98.5
}
```

**3. POST /validate-ocr/{order_id}** (后台任务)
```python
"""
使用PaddleOCR验证订单（异步）
- 调用PaddleOCR
- 保存结果到ocr_raw_result
- 更新CruiseOrderItem的ocr_*字段
- 更新status='ocr_validated'
- 自动触发cross validation
"""
```

**4. POST /cross-validate/{order_id}**
```python
"""
对比Gemini和OCR结果
- 逐字段对比header和items
- 计算差异
- 标记不匹配字段
- 更新validation_summary
- 更新status='validation_complete'
"""
Response: {
  "order_id": 123,
  "has_issues": true,
  "issues_count": 3,
  "validation_summary": {...}
}
```

**5. GET /orders**
```python
"""
获取订单列表
- 支持分页
- 支持状态过滤
- 支持搜索
"""
Query: page, page_size, status, search
Response: {
  "total": 50,
  "items": [
    {
      "id": 123,
      "order_number": "PO-68007850",
      "processing_status": "validation_complete",
      "has_validation_issues": true,
      "issues_count": 3,
      "created_at": "2025-11-05T10:00:00",
      ...
    }
  ]
}
```

**6. GET /orders/{order_id}**
```python
"""
获取订单详情
- 包含header信息
- 包含所有items
- 包含validation结果
"""
Response: {
  "order": {...},
  "items": [...],
  "validation_summary": {...},
  "gemini_confidence": 98.5,
  "ocr_confidence": 99.1
}
```

**7. PATCH /orders/{order_id}/review**
```python
"""
用户审核订单
- 更新confirmed_*字段
- 标记is_manually_corrected
- 更新status='reviewed'
"""
Request: {
  "items": [
    {
      "item_id": 456,
      "confirmed_product_name": "xxx",
      "confirmed_quantity": 100,
      "correction_note": "xxx"
    }
  ]
}
```

### 2.2 服务层实现

**新建文件**: `app/services/order_repository_service.py`

```python
class OrderRepositoryService:
    """订单仓库服务"""

    def create_order_from_upload(file, country_id, port_id, user_id):
        """创建订单记录"""

    def parse_with_gemini(order_id):
        """Gemini解析"""

    async def validate_with_ocr(order_id):
        """OCR验证（异步）"""

    def cross_validate(order_id):
        """交叉验证"""

    def calculate_field_diff(gemini_value, ocr_value, field_type):
        """计算字段差异"""
```

**新建文件**: `app/services/validation_engine.py`

```python
class ValidationEngine:
    """验证引擎"""

    THRESHOLDS = {
        'quantity': 0.01,      # 数量差异阈值 1%
        'unit_price': 0.02,    # 价格差异阈值 2%
        'product_name': 0.85,  # 名称相似度阈值 85%
    }

    def compare_headers(gemini_header, ocr_header):
        """对比订单头"""

    def compare_items(gemini_items, ocr_items):
        """对比订单明细"""

    def calculate_string_similarity(str1, str2):
        """计算字符串相似度"""

    def is_numeric_mismatch(val1, val2, threshold):
        """判断数值差异"""
```

---

## 🎨 阶段3: Frontend实现

### 3.1 页面结构

**新建目录**: `admin-frontend/src/app/dashboard/order-repository/`

```
order-repository/
├── page.tsx                          # 主页面（订单列表）
├── [id]/
│   └── page.tsx                      # 订单详情页
├── components/
│   ├── OrderUpload.tsx               # 上传组件
│   ├── OrderList.tsx                 # 订单列表
│   ├── OrderStatusBadge.tsx          # 状态徽章
│   ├── OrderDetailHeader.tsx         # 订单头部信息
│   ├── OrderDetailItems.tsx          # 订单明细列表
│   ├── ValidationDiffView.tsx        # 差异对比视图
│   └── OrderReviewForm.tsx           # 审核表单
└── types.ts                          # TypeScript类型定义
```

### 3.2 API客户端

**新建文件**: `admin-frontend/src/lib/api/order-repository.ts`

```typescript
export interface OrderRepositoryItem {
  id: number;
  order_number: string;
  processing_status: string;
  has_validation_issues: boolean;
  issues_count: number;
  created_at: string;
  // ...
}

export const orderRepositoryApi = {
  upload: (file, countryId, portId) => {...},
  getOrders: (params) => {...},
  getOrderDetail: (orderId) => {...},
  reviewOrder: (orderId, corrections) => {...},
};
```

### 3.3 UI组件设计

**订单列表页**:
```tsx
- 顶部: 上传按钮 + 搜索框 + 状态筛选
- 表格:
  - PO号
  - 状态徽章（带颜色）
  - 验证问题数
  - 上传时间
  - 操作（查看详情）
- 分页控件
```

**订单详情页**:
```tsx
- 顶部: 订单基本信息 + 状态进度条
- Tab切换:
  - [概览] 订单头部信息对比
  - [产品明细] 产品列表对比
  - [原始数据] Gemini和OCR的JSON输出
- 差异高亮:
  - 绿色: 一致 ✅
  - 黄色: 轻微差异 ⚠️
  - 红色: 严重差异 ❌
- 底部: 审核操作按钮
```

---

## 🌍 阶段4: 国际化

### 4.1 翻译文件

**新建**: `admin-frontend/src/locales/pages/order-repository/zh.json`
```json
{
  "page_title": "订单仓库",
  "upload_button": "上传新订单",
  "status": {
    "uploading": "上传中",
    "gemini_parsing": "AI解析中",
    "gemini_parsed": "解析完成",
    "ocr_validating": "OCR验证中",
    "validation_complete": "验证完成",
    "reviewed": "已审核"
  },
  "validation": {
    "match": "一致",
    "mismatch": "不一致",
    "confidence": "置信度"
  }
}
```

**新建**: `admin-frontend/src/locales/pages/order-repository/ja.json`
```json
{
  "page_title": "注文リポジトリ",
  "upload_button": "新規注文アップロード",
  ...
}
```

---

## ✅ 实施检查清单

### Phase 1: 数据库（第1-2天）
- [ ] 修改models.py添加新字段
- [ ] 创建Alembic migration
- [ ] 测试migration运行
- [ ] 验证数据结构

### Phase 2: Backend Core（第3-5天）
- [ ] 实现ValidationEngine
- [ ] 实现OrderRepositoryService
- [ ] 创建API路由
- [ ] 集成PaddleOCR
- [ ] 编写单元测试

### Phase 3: Backend API（第6-7天）
- [ ] /upload端点
- [ ] /parse-gemini端点
- [ ] /validate-ocr端点（异步）
- [ ] /cross-validate端点
- [ ] /orders列表端点
- [ ] /orders/{id}详情端点
- [ ] /orders/{id}/review端点

### Phase 4: Frontend（第8-12天）
- [ ] 创建页面结构
- [ ] 实现OrderUpload组件
- [ ] 实现OrderList组件
- [ ] 实现OrderDetail页面
- [ ] 实现ValidationDiffView
- [ ] 实现OrderReviewForm
- [ ] API集成
- [ ] 添加国际化翻译

### Phase 5: 测试与优化（第13-14天）
- [ ] 端到端测试
- [ ] 性能测试
- [ ] UI/UX调整
- [ ] 代码Review
- [ ] 文档完善

---

## 🔍 关键技术决策

### 1. 异步处理
**选择**: 使用FastAPI的BackgroundTasks
**原因**:
- 简单易用
- 不需要额外的Celery/Redis
- 适合中小规模任务

### 2. 差异对比算法
**字符串**: 使用difflib.SequenceMatcher
**数值**: 百分比差异
**日期**: 完全匹配

### 3. 数据存储
**原始JSON**: 完整保存便于调试
**结构化字段**: 便于查询和展示

### 4. 状态管理
**细粒度状态**: 便于UI展示进度
**原子操作**: 确保状态一致性

---

## 🚨 风险和缓解措施

### 风险1: OCR处理时间过长
**缓解**:
- 异步处理，不阻塞用户
- 显示进度百分比
- 支持取消操作

### 风险2: 内存占用
**缓解**:
- 只处理关键字段
- 及时释放临时数据
- 限制并发数量

### 风险3: 数据不一致
**缓解**:
- 使用数据库事务
- 添加重试机制
- 详细错误日志

---

## 📊 成功指标

- ✅ 订单处理成功率 > 95%
- ✅ 关键字段验证准确率 > 99%
- ✅ 用户审核时间 < 2分钟/订单
- ✅ 系统响应时间 < 500ms (列表页)
- ✅ OCR处理时间 < 6分钟/订单

---

**计划制定日期**: 2025-11-05
**预计完成时间**: 14天
**优先级**: P0 (高优先级新功能)
