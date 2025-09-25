# 邮轮订单Excel文件结构分析报告

## 文件概览
- **文件路径**: `/Users/yichuanzhang/Desktop/curise_system_2/0714.xlsx`
- **文件类型**: 邮轮供应链订单文件
- **Sheet数量**: 1个 (名称: "0714")
- **数据结构**: HEADER/DETAIL 分层结构

## 文件基本信息
- **总行数**: 32行
- **总列数**: 33列
- **订单头信息**: 9行 (HEADER)
- **产品明细信息**: 23行 (DETAIL)

## 数据结构详解

### 1. 整体架构
文件采用典型的ERP订单格式，包含：
- **HEADER行**: 包含订单级信息（采购订单号、日期、供应商等）
- **DETAIL行**: 包含产品级信息（产品ID、数量、价格等）

### 2. 关键字段映射

#### 订单信息字段 (HEADER行)
| 列位置 | 字段名称 | 描述 | 示例值 |
|--------|----------|------|---------|
| 第1列 | Record Type | 记录类型标识 | "HEADER" |
| 第2列 | PO Number | 采购订单号 | "PO2056414" |
| 第4列 | Order Date | 订单日期 | "2024-07-09" |
| 第5列 | Currency | 币种 | "JPY" |
| 第6列 | Ship Code | 船只代码 | "ML-0954" |
| 第8列 | Delivery Date | 交货日期 | "2024-07-14" |
| 第24列 | Supplier Name | 供应商名称 | "MERIT TRADING INC" |

#### 产品信息字段 (DETAIL行)
| 列位置 | 字段名称 | 描述 | 示例值 |
|--------|----------|------|---------|
| 第1列 | Record Type | 记录类型标识 | "DETAIL" |
| 第2列 | Product ID | 产品ID | 4955790 |
| 第3列 | Quantity | 数量 | 1000 |
| 第5列 | Unit | 单位 | "PC", "EA", "KG", "CT", "CA" |
| 第6列 | Unit Price | 单价 | 10500 |
| 第9列 | Product Name | 产品名称 | "PC CAMERA" |

### 3. 业务信息解析

#### 船运信息
- **船只名称**: CELEBRITY MILLENNIUM
- **航行代码**: ML-0954  
- **目的港**: TOKYO (YOKOHAMA)
- **港口代码**: YOK
- **装货日期**: 2024年7月14日

#### 订单统计
- **总订单数**: 9个
- **订单日期范围**: 2024年6月27日 - 2024年7月12日
- **币种**: 日元 (JPY)
- **供应商**: MERIT TRADING INC

#### 产品统计
- **产品种类**: 23种
- **产品ID数量**: 10个不同ID
- **数量范围**: 1000 - 9000
- **价格范围**: 145 - 47875 (JPY)
- **单位类型**: CT(箱), PC(件), EA(个), KG(公斤), CA(盒)

## 数据提取方案

### 方案1: 按行类型分离
```python
# 提取订单头信息
orders = df[df.iloc[:, 0] == 'HEADER']

# 提取产品明细
products = df[df.iloc[:, 0] == 'DETAIL']
```

### 方案2: 关联提取
```python
# 建立订单-产品关联关系
current_po = None
for idx, row in df.iterrows():
    if row.iloc[0] == 'HEADER':
        current_po = row.iloc[1]  # 获取PO号
    elif row.iloc[0] == 'DETAIL':
        # 当前产品属于current_po订单
        process_product(row, current_po)
```

## 建议的数据库表结构

### Orders表
```sql
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    po_number VARCHAR(50) UNIQUE NOT NULL,
    order_date DATE,
    currency VARCHAR(10),
    ship_code VARCHAR(20),
    ship_name VARCHAR(100),
    delivery_date DATE,
    destination VARCHAR(100),
    port_code VARCHAR(10),
    supplier_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Products表
```sql
CREATE TABLE order_products (
    id SERIAL PRIMARY KEY,
    po_number VARCHAR(50) REFERENCES orders(po_number),
    product_id BIGINT,
    product_name TEXT,
    quantity INTEGER,
    unit VARCHAR(10),
    unit_price DECIMAL(12,2),
    total_amount DECIMAL(15,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 数据质量评估

### 优点
- ✅ 结构清晰，HEADER/DETAIL分层明确
- ✅ 关键字段完整（订单号、产品、数量、价格）
- ✅ 日期格式标准
- ✅ 供应商信息明确

### 注意事项
- ⚠️ 列名不规范，包含数字和特殊字符
- ⚠️ 存在大量空列（Unnamed列）
- ⚠️ 产品名称可能包含特殊字符
- ⚠️ 需要处理数据类型转换

## 集成建议

### 1. 预处理步骤
1. **清理列名**: 将数字列名映射为有意义的字段名
2. **数据验证**: 验证PO号格式、日期有效性
3. **类型转换**: 确保数量、价格为数值型
4. **去重处理**: 检查重复记录

### 2. 错误处理
- 处理空值和缺失数据
- 验证订单-产品关联关系
- 检查数据一致性

### 3. 性能优化
- 批量插入数据
- 建立适当索引
- 考虑分批处理大文件

## 提取代码示例

详细的提取代码请参考：
- `test_extraction.py` - 完整提取示例
- `extracted_orders.csv` - 提取的订单数据
- `extracted_products.csv` - 提取的产品数据

这个Excel文件是一个标准的邮轮供应链订单文件，包含了完整的订单和产品信息，可以很好地集成到现有的订单管理系统中。