"""
验证API端点

提供数据验证相关的RESTful接口：
1. 文件上传验证
2. 数据结构验证
3. 验证预览
4. 列映射建议
5. 验证配置管理
"""

from typing import Dict, List, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
import logging

from ....db.session import get_db
from ....api.deps import get_current_user
from ....models.models import User
from ....services.validation import UploadValidationService
from ....validators import ValidationLevel, ProcessingMode
from ....core.config import settings

logger = logging.getLogger(__name__)

router = APIRouter(tags=["validation"])


# Pydantic模型定义
class ValidationConfigModel(BaseModel):
    """验证配置模型"""
    validation_level: Optional[str] = Field(None, description="验证级别: strict, normal, lenient")
    processing_mode: Optional[str] = Field(None, description="处理模式: fail_fast, collect_errors, continue_on_error") 
    max_total_errors: Optional[int] = Field(None, description="最大错误数量")
    file_config: Optional[Dict[str, Any]] = Field(None, description="文件配置")
    data_config: Optional[Dict[str, Any]] = Field(None, description="数据配置")
    business_config: Optional[Dict[str, Any]] = Field(None, description="业务配置")


class ValidationDataModel(BaseModel):
    """验证数据模型"""
    data: List[Dict[str, Any]] = Field(..., description="要验证的数据列表")
    table_name: str = Field(..., description="目标表名")
    config: Optional[ValidationConfigModel] = Field(None, description="验证配置")


class ValidationPreviewRequest(BaseModel):
    """验证预览请求"""
    table_name: str = Field(..., description="目标表名")
    max_rows: Optional[int] = Field(10, description="最大预览行数")


class ColumnMappingRequest(BaseModel):
    """列映射请求"""
    table_name: str = Field(..., description="目标表名")


@router.get("/health", summary="验证服务健康检查")
async def validation_health_check(db: Session = Depends(get_db)):
    """验证服务健康检查"""
    try:
        service = UploadValidationService(db)
        health_info = service.health_check()
        return JSONResponse(content=health_info)
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Health check failed: {str(e)}")


@router.get("/supported-tables", summary="获取支持的表列表")
async def get_supported_tables(db: Session = Depends(get_db)):
    """获取支持的表列表"""
    try:
        service = UploadValidationService(db)
        tables = service.get_supported_tables()
        return {
            "success": True,
            "supported_tables": tables,
            "count": len(tables)
        }
    except Exception as e:
        logger.error(f"Failed to get supported tables: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/table/{table_name}/supported", summary="检查表是否支持")
async def check_table_support(table_name: str, db: Session = Depends(get_db)):
    """检查指定表是否支持验证"""
    try:
        service = UploadValidationService(db)
        is_supported = service.is_table_supported(table_name)
        normalized_name = service.validate_table_name(table_name) if is_supported else None
        
        return {
            "success": True,
            "table_name": table_name,
            "is_supported": is_supported,
            "normalized_name": normalized_name
        }
    except Exception as e:
        return {
            "success": False,
            "table_name": table_name,
            "is_supported": False,
            "error": str(e)
        }


@router.post("/validate-file", summary="验证上传文件")
async def validate_file(
    table_name: str = Form(..., description="目标表名"),
    validation_level: Optional[str] = Form(None, description="验证级别"),
    config: Optional[str] = Form(None, description="自定义配置(JSON字符串)"),
    file: UploadFile = File(..., description="上传文件"),
    db: Session = Depends(get_db)
):
    """
    验证上传文件
    
    支持的文件格式：.xlsx, .xls, .csv
    """
    try:
        # 检查文件格式
        if not file.filename:
            raise HTTPException(status_code=400, detail="文件名不能为空")
        
        allowed_extensions = ['.xlsx', '.xls', '.csv']
        file_ext = '.' + file.filename.split('.')[-1].lower()
        if file_ext not in allowed_extensions:
            raise HTTPException(
                status_code=400, 
                detail=f"不支持的文件格式 {file_ext}，支持的格式: {', '.join(allowed_extensions)}"
            )
        
        # 读取文件内容
        file_content = await file.read()
        if len(file_content) == 0:
            raise HTTPException(status_code=400, detail="文件内容为空")
        
        # 解析配置
        custom_config = None
        if config:
            try:
                import json
                custom_config = json.loads(config)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="配置JSON格式错误")
        
        # 解析验证级别
        validation_level_enum = None
        if validation_level:
            try:
                validation_level_enum = ValidationLevel(validation_level)
            except ValueError:
                raise HTTPException(
                    status_code=400, 
                    detail=f"无效的验证级别: {validation_level}，支持: strict, normal, lenient"
                )
        
        # 创建服务并验证
        service = UploadValidationService(db)
        result = service.validate_file_upload(
            file_content=file_content,
            filename=file.filename,
            table_name=table_name,
            custom_config=custom_config,
            validation_level=validation_level_enum
        )
        
        return JSONResponse(content=result)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"File validation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"文件验证失败: {str(e)}")


@router.post("/validate-data", summary="验证JSON数据")
async def validate_data(
    request: ValidationDataModel,
    db: Session = Depends(get_db)
):
    """
    验证JSON格式的数据
    """
    try:
        service = UploadValidationService(db)
        
        # 转换配置
        config_dict = None
        if request.config:
            config_dict = request.config.dict(exclude_none=True)
        
        # 验证数据
        result = service.validate_data(
            data=request.data,
            table_name=request.table_name,
            config=config_dict
        )
        
        # 格式化结果
        if hasattr(result, 'is_valid'):
            # 单个结果
            formatted_result = {
                "success": result.is_valid,
                "table_name": request.table_name,
                "errors": [
                    {
                        "field": error.field,
                        "message": error.message,
                        "value": error.value,
                        "error_code": error.error_code,
                        "suggestion": error.suggestion
                    } for error in result.errors
                ],
                "warnings": [
                    {
                        "field": warning.field,
                        "message": warning.message,
                        "value": warning.value,
                        "suggestion": warning.suggestion
                    } for warning in result.warnings
                ]
            }
        else:
            # 批量结果
            formatted_result = {
                "success": result.is_valid if result else True,
                "table_name": request.table_name,
                "total_rows": result.total_rows if result else len(request.data),
                "valid_rows": result.valid_rows if result else len(request.data),
                "error_rows": result.error_rows if result else 0,
                "warning_rows": result.warning_rows if result else 0
            }
        
        return JSONResponse(content=formatted_result)
        
    except Exception as e:
        logger.error(f"Data validation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"数据验证失败: {str(e)}")


@router.post("/preview", summary="获取文件验证预览")
async def get_validation_preview(
    table_name: str = Form(..., description="目标表名"),
    max_rows: int = Form(10, description="最大预览行数"),
    file: UploadFile = File(..., description="上传文件"),
    db: Session = Depends(get_db)
):
    """
    获取文件验证预览（仅验证前几行）
    """
    try:
        # 读取文件内容
        file_content = await file.read()
        
        # 创建服务并获取预览
        service = UploadValidationService(db)
        preview = service.get_validation_preview(
            file_content=file_content,
            filename=file.filename or "upload.xlsx",
            table_name=table_name,
            max_rows=max_rows
        )
        
        return JSONResponse(content=preview)
        
    except Exception as e:
        logger.error(f"Preview generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"预览生成失败: {str(e)}")


@router.post("/column-mapping", summary="获取列映射建议")
async def get_column_mapping_suggestions(
    table_name: str = Form(..., description="目标表名"),
    file: UploadFile = File(..., description="上传文件"),
    db: Session = Depends(get_db)
):
    """
    分析文件列结构，提供列映射建议
    """
    try:
        # 读取文件内容
        file_content = await file.read()
        
        # 创建服务并获取建议
        service = UploadValidationService(db)
        suggestions = service.get_column_mapping_suggestions(
            file_content=file_content,
            filename=file.filename or "upload.xlsx",
            table_name=table_name
        )
        
        return JSONResponse(content=suggestions)
        
    except Exception as e:
        logger.error(f"Column mapping analysis failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"列映射分析失败: {str(e)}")


@router.get("/config/template/{table_name}", summary="获取表配置模板")
async def get_table_config_template(table_name: str, db: Session = Depends(get_db)):
    """获取指定表的配置模板"""
    try:
        from ....validators import ConfigManager
        
        # 检查表是否支持
        service = UploadValidationService(db)
        if not service.is_table_supported(table_name):
            raise HTTPException(status_code=404, detail=f"表 {table_name} 不被支持")
        
        # 获取配置模板
        normalized_table = service.validate_table_name(table_name)
        config = ConfigManager.get_config_for_table(normalized_table)
        template = ConfigManager.get_template_config(normalized_table)
        
        return {
            "success": True,
            "table_name": normalized_table,
            "template": template,
            "current_config": config.to_dict()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get config template: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats", summary="获取验证服务统计")
async def get_validation_stats(db: Session = Depends(get_db)):
    """获取验证服务统计信息"""
    try:
        service = UploadValidationService(db)
        stats = service.get_stats()
        
        return {
            "success": True,
            "stats": stats,
            "supported_tables": service.get_supported_tables(),
            "service_info": {
                "name": "UploadValidationService",
                "version": "3.0",
                "features": [
                    "File validation",
                    "Data format validation", 
                    "Business rules validation",
                    "Column mapping suggestions",
                    "Validation preview",
                    "Multiple validation levels",
                    "Configurable processing modes"
                ]
            }
        }
        
    except Exception as e:
        logger.error(f"Failed to get stats: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# 注意：异常处理应该在主应用级别设置，这里移除了 router.exception_handler


@router.get("/download-template/{table_name}", summary="下载Excel模板文件")
async def download_excel_template(
    table_name: str, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    下载指定表的Excel模板文件（需要认证）
    
    支持的表：
    - products: 产品表
    - categories: 分类表
    - suppliers: 供应商表
    - countries: 国家表
    - ports: 港口表
    - companies: 公司表
    - ships: 船舶表
    - cruise_orders: 邮轮订单表
    
    返回一个预格式化的Excel文件，包含：
    - 正确的列标题（根据表结构）
    - 示例数据
    - 数据验证规则
    - 使用说明
    """
    try:
        from fastapi.responses import FileResponse
        import openpyxl
        from openpyxl.styles import PatternFill, Font, Alignment
        from io import BytesIO
        import tempfile
        import os
        
        # 检查表是否支持
        service = UploadValidationService(db)
        if not service.is_table_supported(table_name):
            raise HTTPException(status_code=404, detail=f"表 {table_name} 不被支持")
        
        # 创建Excel工作簿
        wb = openpyxl.Workbook()
        ws = wb.active
        
        # 根据不同的表定义列标题和示例数据（使用英语数据库字段名）
        template_configs = {
            "products": {
                "sheet_name": "Product Data",
                "headers": [
                    "code", "product_name_en", "product_name_jp", 
                    "country_id", "category_id", "supplier_id", "port_id", 
                    "unit", "price", "currency", "brand", "country_of_origin",
                    "pack_size", "unit_size", "effective_from", "effective_to"
                ],
                "example_data": [
                    ["PROD001", "Fresh Salmon", "新鮮なサーモン", "1", "1", 
                     "1", "1", "KG", "85.50", "USD", "SeaBest", 
                     "Norway", "1箱/10kg", "500g", "2025-01-01", "2025-12-31"],
                    ["PROD002", "Beef Tenderloin", "牛ヒレ肉", "2", "2", 
                     "2", "2", "KG", "120.00", "USD", "AusBeef", 
                     "Australia", "1箱/20kg", "1kg", "2025-01-01", "2025-12-31"]
                ],
                "instructions": [
                    "Required fields: product_name_en, country_id, category_id, supplier_id, unit",
                    "Date format: YYYY-MM-DD",
                    "Price: numbers only, keep 2 decimal places",
                    "ID fields (country_id, category_id, supplier_id, port_id): use numeric IDs that match existing records in system"
                ]
            },
            "categories": {
                "sheet_name": "Category Data",
                "headers": ["name", "code", "description", "status"],
                "example_data": [
                    ["Seafood", "SEA", "海鲜类产品", "enabled"],
                    ["Meat", "MEAT", "肉类产品", "enabled"],
                    ["Vegetables", "VEG", "蔬菜类产品", "enabled"]
                ],
                "instructions": [
                    "Required fields: name",
                    "Code: recommended uppercase English abbreviation",
                    "Status: enabled/disabled"
                ]
            },
            "suppliers": {
                "sheet_name": "Supplier Data",
                "headers": ["name", "country_id", "contact", "email", "phone", "status"],
                "example_data": [
                    ["Ocean Suppliers Co.", "China", "张经理", "zhang@oceansuppliers.com", "+86-21-12345678", "enabled"],
                    ["Prime Meats Ltd.", "Australia", "John Smith", "john@primemeats.au", "+61-2-98765432", "enabled"]
                ],
                "instructions": [
                    "Required fields: name, country_id",
                    "Email format: must contain @ symbol",
                    "Status: enabled/disabled"
                ]
            },
            "countries": {
                "sheet_name": "Country Data",
                "headers": ["name", "code", "status"],
                "example_data": [
                    ["China", "CN", "enabled"],
                    ["United States", "US", "enabled"],
                    ["Japan", "JP", "enabled"],
                    ["Australia", "AU", "enabled"]
                ],
                "instructions": [
                    "Required fields: name, code",
                    "Country code: use ISO 3166-1 standard 2 or 3 digit code",
                    "Status: enabled/disabled"
                ]
            },
            "ports": {
                "sheet_name": "Port Data",
                "headers": ["name", "code", "country_id", "location", "status"],
                "example_data": [
                    ["Shanghai", "SHA", "China", "East China Sea", "enabled"],
                    ["Tianjin", "TSN", "China", "Bohai Sea", "enabled"],
                    ["Singapore", "SIN", "Singapore", "Strait of Malacca", "enabled"]
                ],
                "instructions": [
                    "Required fields: name, country_id",
                    "Port code: recommended 3 uppercase letters",
                    "Country ID: must match existing countries in system",
                    "Status: enabled/disabled"
                ]
            },
            "companies": {
                "sheet_name": "Company Data",
                "headers": ["name", "country_id", "contact", "email", "phone", "status"],
                "example_data": [
                    ["Royal Caribbean International", "United States", "Mike Johnson", "mike@rccl.com", "+1-305-5391000", "enabled"],
                    ["Costa Cruises", "Italy", "Marco Rossi", "marco@costacruises.it", "+39-010-5731", "enabled"]
                ],
                "instructions": [
                    "Required fields: name, country_id",
                    "Country ID: must match existing countries in system",
                    "Email format: must contain @ symbol",
                    "Status: enabled/disabled"
                ]
            },
            "ships": {
                "sheet_name": "Ship Data",
                "headers": ["name", "company_id", "ship_type", "capacity", "status"],
                "example_data": [
                    ["Spectrum of the Seas", "Royal Caribbean International", "大型邮轮", "4246", "enabled"],
                    ["Costa Venezia", "Costa Cruises", "大型邮轮", "5260", "enabled"]
                ],
                "instructions": [
                    "Required fields: name, capacity",
                    "Company ID: must match existing companies in system",
                    "Capacity: numbers only",
                    "Status: enabled/disabled"
                ]
            },
            "cruise_orders": {
                "sheet_name": "Cruise Order Data",
                "headers": [
                    "order_number", "order_date", "currency", "ship_code", "ship_name",
                    "loading_date", "supplier_name", "supplier_code", "total_amount",
                    "order_type", "destination", "port_code"
                ],
                "example_data": [
                    ["PO-2025-001", "2025-01-15", "USD", "SPEC", "Spectrum of the Seas",
                     "2025-02-01", "Ocean Suppliers", "SUP001", "25000.00",
                     "OP", "Shanghai", "SHA"],
                    ["PO-2025-002", "2025-01-16", "EUR", "COST", "Costa Venezia",
                     "2025-02-05", "Prime Foods", "SUP002", "18000.00",
                     "OF", "Singapore", "SIN"]
                ],
                "instructions": [
                    "Required fields: order_number",
                    "Date format: YYYY-MM-DD",
                    "Currency: USD/EUR/CNY etc standard currency codes",
                    "Order type: OP(Operation Order)/OF(Food Order)",
                    "Total amount: numbers only, keep 2 decimal places"
                ]
            }
        }
        
        # 获取对应表的配置
        config = template_configs.get(table_name)
        if not config:
            # 如果没有定义的模板，返回错误
            raise HTTPException(status_code=400, detail=f"表 {table_name} 没有定义的模板")
        
        headers = config["headers"]
        example_data = config["example_data"]
        sheet_name = config["sheet_name"]
        instructions = config["instructions"]
        
        # 定义每个表的必填字段（与前端保持一致）
        required_fields_map = {
            "products": ["product_name_en", "country_id", "category_id", "supplier_id", "unit"],
            "categories": ["name"],
            "suppliers": ["name", "country_id"],
            "countries": ["name", "code"],
            "ports": ["name", "country_id"],
            "companies": ["name", "country_id"],
            "ships": ["name", "capacity"],
            "cruise_orders": ["order_number"]
        }
        required_fields = required_fields_map.get(table_name, [])
        
        # 设置sheet名称
        ws.title = sheet_name
        
        # 设置标题行样式
        header_fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
        header_font = Font(color="FFFFFF", bold=True)
        
        # 写入标题（必填字段添加*号）
        for col, header in enumerate(headers, 1):
            # 如果是必填字段，添加*号
            display_header = f"{header} *" if header in required_fields else header
            cell = ws.cell(row=1, column=col, value=display_header)
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal="center", vertical="center")
            
            # 设置列宽
            ws.column_dimensions[openpyxl.utils.get_column_letter(col)].width = 15
        
        # 写入示例数据
        for row_idx, row_data in enumerate(example_data, 2):
            for col_idx, value in enumerate(row_data, 1):
                ws.cell(row=row_idx, column=col_idx, value=value)
        
        # 添加说明sheet
        ws2 = wb.create_sheet("Instructions")
        
        # 创建说明内容
        instruction_rows = [
            ["Usage Instructions"],
            [""],
            [f"Table Name: {table_name}"],
            [""],
            ["Important Notes:"],
        ]
        
        # 添加自定义说明
        for idx, inst in enumerate(instructions, 1):
            instruction_rows.append([f"{idx}. {inst}"])
        
        instruction_rows.extend([
            [""],
            ["Field Descriptions:"],
            ["Column names use English database field names"],
            ["Data content can be in any language"],
            ["Date format: YYYY-MM-DD"],
            ["Status fields: enabled or disabled"],
            [""],
            ["Important Notes:"],
            ["1. Do not modify or delete column headers"],
            ["2. Fill in data according to the example data format"],
            ["3. ID fields (country_id, category_id, etc.) must match existing records in system"],
            ["4. Ensure reference data (countries, categories, etc.) exist before importing"],
            [""],
            ["For questions, please contact system administrator"]
        ])
        
        # 写入说明
        for row_idx, row_data in enumerate(instruction_rows, 1):
            if row_data:
                cell = ws2.cell(row=row_idx, column=1, value=row_data[0])
                # 标题样式
                if row_idx == 1:
                    cell.font = Font(bold=True, size=14)
                elif row_data[0] in ["Important Notes:", "Field Descriptions:"]:
                    cell.font = Font(bold=True)
        
        # 保存到临时文件
        with tempfile.NamedTemporaryFile(delete=False, suffix='.xlsx') as tmp_file:
            wb.save(tmp_file.name)
            tmp_file_path = tmp_file.name
        
        # 返回文件响应
        return FileResponse(
            path=tmp_file_path,
            filename=f"{table_name}_template.xlsx",
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            background=None
        )
        
    except Exception as e:
        logger.error(f"Failed to generate template: {str(e)}")
        raise HTTPException(status_code=500, detail=f"模板生成失败: {str(e)}")