# 数据上传验证系统重构实施计划

## 总体策略：渐进式构建，新旧并存，最后替换

---

## **Step 1: 建立基础框架** ⏱️ 2-3天

### 目标：创建验证系统的核心基础设施

### 创建文件：
```
backend/app/validators/
├── __init__.py
├── core/
│   ├── __init__.py
│   ├── base_validator.py      # 🎯 抽象基类
│   ├── validation_result.py   # 🎯 验证结果数据结构  
│   ├── validation_rules.py    # 🎯 通用验证规则库
│   └── exceptions.py          # 🎯 验证异常定义
```

### 具体任务：
1. **创建 `validation_result.py`**
   ```python
   from pydantic import BaseModel
   from typing import List, Dict, Any, Optional
   
   class ValidationError(BaseModel):
       field: str
       message: str
       value: Any
       row_number: Optional[int] = None
   
   class ValidationResult(BaseModel):
       is_valid: bool
       errors: List[ValidationError] = []
       warnings: List[ValidationError] = []
       valid_data: List[Dict] = []
       invalid_data: List[Dict] = []
       total_rows: int = 0
   ```

2. **创建 `base_validator.py`**
   ```python
   from abc import ABC, abstractmethod
   from sqlalchemy.orm import Session
   
   class BaseValidator(ABC):
       def __init__(self, db: Session):
           self.db = db
           
       @abstractmethod
       def validate_single(self, data: Dict) -> ValidationResult:
           pass
   ```

3. **创建 `validation_rules.py`**
   ```python
   import re
   from datetime import datetime
   
   class ValidationRules:
       @staticmethod
       def is_required_field(value: Any) -> bool:
           return value is not None and str(value).strip() != ""
           
       @staticmethod
       def is_valid_email(email: str) -> bool:
           pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
           return re.match(pattern, email) is not None
   ```

### 验收标准：
- [ ] 所有基础类可以导入无错误
- [ ] ValidationResult可以序列化为JSON
- [ ] 基础验证规则通过单元测试

---

## **Step 2: 实现文件处理管道** ⏱️ 3-4天

### 目标：处理Excel/CSV文件解析和基础数据验证

### 创建文件：
```
backend/app/validators/
├── pipeline/
│   ├── __init__.py
│   ├── file_pipeline.py       # 🎯 文件验证和解析
│   └── data_pipeline.py       # 🎯 数据格式验证
```

### 具体任务：
1. **创建 `file_pipeline.py`**
   ```python
   import pandas as pd
   from io import BytesIO
   
   class FilePipeline:
       SUPPORTED_FORMATS = ['.xlsx', '.xls', '.csv']
       MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
       
       def validate(self, file_content: bytes, filename: str) -> ValidationResult:
           # 1. 文件格式验证
           # 2. 文件大小验证
           # 3. 文件解析
           # 4. 基础数据结构验证
   ```

2. **创建 `data_pipeline.py`**
   ```python
   class DataPipeline:
       def validate(self, raw_data: List[Dict], table_name: str) -> ValidationResult:
           # 1. 数据类型转换
           # 2. 基础格式验证
           # 3. 必需列检查
           # 4. 数据清洗
   ```

### 验收标准：
- [ ] 能正确解析Excel和CSV文件
- [ ] 能检测文件格式错误
- [ ] 能处理中文列名
- [ ] 能识别并报告缺失的必需列

---

## **Step 3: 实现表验证器** ⏱️ 5-6天

### 目标：实现具体表的业务验证逻辑

### 创建文件（按优先级顺序）：
```
backend/app/validators/tables/
├── __init__.py
├── country_validator.py       # 🎯 最简单，先实现
├── category_validator.py      # 🎯 简单表
├── port_validator.py          # 🎯 有外键依赖
├── supplier_validator.py      # 🎯 中等复杂
├── product_validator.py       # 🎯 最复杂，最后实现
└── table_validator_factory.py # 🎯 工厂模式
```

### 具体任务：

#### 3.1 实现 `country_validator.py` （1天）
```python
class CountryValidator(BaseValidator):
    def validate_single(self, data: Dict) -> ValidationResult:
        # 验证必填字段：name, code
        # 验证code长度<=3
        # 验证唯一性
```

#### 3.2 实现 `category_validator.py` （1天）  
```python
class CategoryValidator(BaseValidator):
    def validate_single(self, data: Dict) -> ValidationResult:
        # 验证必填字段：name
        # 验证code唯一性（如果提供）
```

#### 3.3 实现 `port_validator.py` （1天）
```python
class PortValidator(BaseValidator):
    def validate_single(self, data: Dict) -> ValidationResult:
        # 验证必填字段
        # 验证外键：country_id/country_name
        # 验证code唯一性
```

#### 3.4 实现 `product_validator.py` （2天）
```python
class ProductValidator(BaseValidator):
    def preload_reference_data(self):
        # 预加载countries, categories, suppliers, ports
        
    def validate_single(self, data: Dict) -> ValidationResult:
        # 最复杂的验证逻辑
        # 多个外键验证
        # 复合唯一约束验证
        # 业务规则验证
```

#### 3.5 实现工厂模式 `table_validator_factory.py` （1天）
```python
class TableValidatorFactory:
    _validators = {
        'countries': CountryValidator,
        'categories': CategoryValidator, 
        'ports': PortValidator,
        'products': ProductValidator,
    }
    
    @classmethod
    def get_validator(cls, table_name: str, db: Session) -> BaseValidator:
        # 根据表名返回对应验证器实例
```

### 验收标准：
- [ ] 每个验证器可以独立测试
- [ ] Countries验证器通过测试数据验证
- [ ] Products验证器能正确识别所有验证错误
- [ ] 工厂模式能正确创建验证器实例

---

## **Step 4: 建立验证管道** ⏱️ 2-3天

### 目标：组装完整的验证流程

### 创建文件：
```
backend/app/validators/pipeline/
├── upload_pipeline.py         # 🎯 主验证管道
```

### 具体任务：
1. **创建 `upload_pipeline.py`**
   ```python
   class UploadValidationPipeline:
       def __init__(self, db: Session):
           self.db = db
           self.file_pipeline = FilePipeline()
           self.data_pipeline = DataPipeline()
           
       async def validate(self, file_content: bytes, filename: str, table_name: str):
           # 1. 文件验证
           # 2. 数据验证  
           # 3. 业务验证
           # 4. 结果聚合
   ```

### 验收标准：
- [ ] 能执行完整的文件→数据→业务验证流程
- [ ] 能正确聚合各阶段的验证结果
- [ ] 错误信息包含准确的行号和字段信息

---

## **Step 5: 实现Service层** ⏱️ 3-4天

### 目标：业务流程编排和事务管理

### 创建文件：
```
backend/app/services/
├── __init__.py
├── base_service.py            # 🎯 基础服务类
├── upload_service.py          # 🎯 上传业务服务
```

### 具体任务：
1. **创建 `base_service.py`**
   ```python
   class BaseService:
       def __init__(self, db: Session):
           self.db = db
           
       def _format_success_response(self, data):
           # 统一成功响应格式
           
       def _format_error_response(self, error):
           # 统一错误响应格式
   ```

2. **创建 `upload_service.py`**
   ```python
   class UploadService(BaseService):
       async def upload_table_data(self, file_content: bytes, filename: str, table_name: str):
           # 1. 调用验证管道
           # 2. 处理验证结果
           # 3. 事务管理
           # 4. 数据保存
           # 5. 返回结果
   ```

### 验收标准：
- [ ] 能处理完整的上传业务流程
- [ ] 事务管理正确（失败时回滚）
- [ ] 返回统一格式的响应

---

## **Step 6: 创建新API端点** ⏱️ 2天

### 目标：提供统一的上传API接口

### 创建文件：
```
backend/app/api/api_v3/
├── __init__.py
├── endpoints/
│   ├── __init__.py
│   └── upload.py              # 🎯 新的上传API
```

### 具体任务：
1. **创建 `upload.py`**
   ```python
   @router.post("/upload/{table_name}")
   async def upload_data(
       table_name: str,
       file: UploadFile = File(...),
       db: Session = Depends(get_db)
   ):
       # 简洁的API层，业务逻辑交给Service层
       upload_service = UploadService(db)
       return await upload_service.upload_table_data(
           await file.read(), file.filename, table_name
       )
   ```

2. **添加路由配置**
   - 在main.py中注册新的API路由
   - 配置API文档

### 验收标准：
- [ ] API能正确接收文件上传
- [ ] 返回标准化的JSON响应
- [ ] API文档正确生成

---

## **Step 7: 全面测试** ⏱️ 3-4天

### 目标：确保系统稳定可靠

### 测试任务：
1. **单元测试**
   ```python
   # tests/validators/test_product_validator.py
   def test_product_validator_required_fields():
   def test_product_validator_foreign_keys():
   def test_product_validator_uniqueness():
   ```

2. **集成测试**
   ```python
   # tests/services/test_upload_service.py  
   def test_upload_service_complete_flow():
   def test_upload_service_transaction_rollback():
   ```

3. **API测试**
   ```python
   # tests/api/test_upload_api.py
   def test_upload_api_success():
   def test_upload_api_validation_error():
   ```

4. **性能测试**
   - 大文件上传测试（接近10MB）
   - 大批量数据测试（1000+行）
   - 并发上传测试

### 验收标准：
- [ ] 所有单元测试通过
- [ ] 集成测试覆盖主要业务场景
- [ ] API测试通过
- [ ] 性能满足要求

---

## **Step 8: 替换现有API** ⏱️ 2-3天

### 目标：平滑过渡到新架构

### 替换任务：
1. **逐步替换端点**
   ```python
   # 保持原有API路径，内部使用新架构
   @router.post("/products/upload-simple")  # 保持路径不变
   async def upload_products_simple_v2(file: UploadFile, db: Session):
       # 内部调用新的UploadService
       service = UploadService(db)
       return await service.upload_table_data(
           await file.read(), file.filename, "products"
       )
   ```

2. **清理旧代码**
   - 删除旧的验证逻辑
   - 删除重复的API端点
   - 更新API文档

### 验收标准：
- [ ] 前端功能正常，无感知切换
- [ ] 旧代码完全移除
- [ ] API响应格式保持一致

---

## **实施时间表**

| 步骤 | 时间 | 累计时间 | 关键里程碑 |
|------|------|----------|------------|
| Step 1 | 2-3天 | 3天 | ✅ 基础框架可用 |
| Step 2 | 3-4天 | 7天 | ✅ 文件解析正常 |
| Step 3 | 5-6天 | 13天 | ✅ 核心验证器完成 |
| Step 4 | 2-3天 | 16天 | ✅ 验证管道集成 |
| Step 5 | 3-4天 | 20天 | ✅ 业务服务可用 |
| Step 6 | 2天 | 22天 | ✅ 新API可用 |
| Step 7 | 3-4天 | 26天 | ✅ 系统测试通过 |
| Step 8 | 2-3天 | 29天 | ✅ 完全替换 |

**总工期：约4-5周**

---

## **风险控制**
- 每个步骤完成后都要进行验收测试
- 新旧系统并存期间保持现有功能正常
- 关键步骤完成后及时code review
- 每完成一个步骤就提交代码，避免大批量修改

---

## **架构概述**

### 最终目录结构
```
backend/app/
├── validators/              # 🆕 验证层
│   ├── core/               # 基础验证框架
│   ├── pipeline/           # 验证管道
│   └── tables/             # 表级验证器
├── services/               # 🆕 业务服务层
│   ├── base_service.py
│   └── upload_service.py
├── api/api_v3/             # 🆕 新API版本
│   └── endpoints/upload.py
├── crud/                   # 数据访问层
├── models/                 # 数据模型层
└── schemas/                # 数据传输对象
```

### 数据流
```
API Layer (upload.py)
    ↓ 调用
Service Layer (upload_service.py) 
    ↓ 调用
Pipeline Layer (upload_pipeline.py)
    ↓ 协调
Validator Layer (table validators + file/data pipelines)w
    ↓ 使用  
Core Layer (base_validator.py + validation_rules.py)
```

### 职责分离
| 层级 | 主要职责 | 不做什么 |
|------|----------|----------|
| **API** | HTTP请求处理、参数验证 | 不做业务逻辑 |
| **Service** | 流程编排、事务管理、结果组装 | 不做具体验证逻辑 |
| **Pipeline** | 验证器组装、流程控制、结果聚合 | 不做具体验证实现 |
| **Validators** | 具体表的业务验证逻辑 | 不管理流程和事务 |
| **Core** | 通用验证框架和规则库 | 不包含具体业务逻辑 |

---

## **开发指南**

### 代码规范
- 所有验证器继承自 `BaseValidator`
- 验证结果统一使用 `ValidationResult` 格式
- 错误信息要包含字段名和行号
- 业务逻辑放在Service层，不要放在API层

### 测试策略
- 每个验证器都要有单元测试
- 验证管道要有集成测试
- Service层要测试事务管理
- API层要测试HTTP响应格式

### 性能考虑
- 外键数据预加载到内存
- 大文件分批处理
- 验证器状态无关，可并行处理
- 数据库连接池配置优化

---

*本文档将随着开发进度持续更新*