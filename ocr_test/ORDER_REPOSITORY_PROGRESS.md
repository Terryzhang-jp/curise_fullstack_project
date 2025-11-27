# 订单仓库 - 双重解析验证系统

## 目标
PDF订单通过两条独立路径解析，再由Gemini交叉验证，确保数据准确性。

## 流程
```
PDF上传
    ↓
┌─────────────┐    ┌─────────────────────┐
│ Gemini解析  │    │ OCR识别 → Gemini解析 │
│ (~30s)      │    │ (~5min)             │
└──────┬──────┘    └──────────┬──────────┘
       │                      │
       └──────────┬───────────┘
                  ↓
         Gemini交叉验证
                  ↓
         用户查看/审核
```

## 进度

| 模块 | 状态 | 说明 |
|------|------|------|
| 数据库 | ✅ | 40个新字段，迁移脚本完成 |
| API端点 | ✅ | 8个端点已实现 |
| 前端页面 | ✅ | 列表/详情/上传/审核组件完成 |
| Gemini解析PDF | ✅ | `parse_with_gemini()` |
| OCR→Gemini解析 | ✅ | `_parse_ocr_texts_with_gemini()` |
| **Gemini交叉验证** | ❌ | 当前用代码算法，需改为Gemini |

## 待完成

**修改 `cross_validate()` 方法**

当前实现：
```python
# ValidationEngine 代码算法对比
header_validation = self.validation_engine.compare_headers(...)
items_validation = self.validation_engine.compare_items(...)
```

需要改为：
```python
# Gemini 智能对比两个结构化数据
# 输入：gemini_items + ocr_items
# 输出：差异报告、不确定字段、置信度
```

## 文件位置

- 服务层：`backend/app/services/order_repository_service.py`
- 验证引擎：`backend/app/services/validation_engine.py`
- API端点：`backend/app/api/api_v1/endpoints/order_repository.py`
- 前端页面：`admin-frontend/src/app/dashboard/order-repository/`

---
*最后更新：2025-11-20*
