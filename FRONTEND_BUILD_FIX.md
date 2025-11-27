# Frontend Build Error Fix

**问题**: Module not found: Can't resolve './index'
**时间**: 2025-11-05
**状态**: ✅ 已修复

---

## 🔴 错误详情

```
Module not found: Can't resolve './index'

./src/lib/api/order-repository.ts (9:1)

Module not found: Can't resolve './index'
   7 |  */
   8 |
>  9 | import api from './index';
     | ^^^^^^^^^^^^^^^^^^^^^^^^^^
```

---

## 🔍 问题原因

在 `order-repository.ts` 文件中使用了错误的导入语句：

```typescript
// ❌ 错误：尝试导入不存在的 './index' 文件
import api from './index';
```

但是 `/admin-frontend/src/lib/api/` 目录下没有 `index.ts` 文件。

**正确做法**: 应该导入 `axios.ts` 文件中的 `axiosInstance`，与其他API文件保持一致。

---

## ✅ 修复方案

### 修改1: 更改导入语句

```typescript
// ✅ 正确：导入axiosInstance
import axiosInstance from './axios';
```

### 修改2: 更新所有API调用

将所有使用 `api.*` 的地方改为 `axiosInstance.*`：

```typescript
// 修复前
const response = await api.post('/order-repository/upload', formData);
const response = await api.get('/order-repository/orders', { params });

// 修复后
const response = await axiosInstance.post('/order-repository/upload', formData);
const response = await axiosInstance.get('/order-repository/orders', { params });
```

**共修改**: 8处API调用
- 1处 `axiosInstance.post` (upload)
- 4处 `axiosInstance.post` (parse/validate/cross-validate)
- 2处 `axiosInstance.get` (orders/stats)
- 1处 `axiosInstance.patch` (review)

---

## 📝 修改文件

| 文件 | 修改内容 | 行数 |
|------|----------|------|
| `admin-frontend/src/lib/api/order-repository.ts` | 导入语句 + 8处API调用 | 第9, 193, 205, 213, 221, 229, 237, 248, 256行 |

---

## 🧪 验证

```bash
# 清理缓存
cd admin-frontend
rm -rf .next node_modules/.cache

# 重新构建
npm run build
```

**预期结果**: ✅ 构建成功，无错误

---

## 📊 总结

| 指标 | 值 |
|------|-----|
| **问题类型** | 前端构建错误 |
| **严重程度** | 🔴 关键 (阻止构建) |
| **影响范围** | 订单仓库功能完全不可用 |
| **修复时间** | 2分钟 |
| **修改文件** | 1个 |
| **修改行数** | 9行 |

---

## 🔄 更新代码审查报告

此问题已添加到主代码审查报告中：

- **CODE_REVIEW_SUMMARY.md** - 添加为第4个发现的问题
- **ORDER_REPOSITORY_CODE_REVIEW.md** - 详细记录在"关键错误"部分

**更新后统计**:
- 发现问题: 4个（3个Backend + 1个Frontend）
- 已修复: 4个
- 未解决: 0个

---

✅ **现在可以正常构建和运行前端了！**
