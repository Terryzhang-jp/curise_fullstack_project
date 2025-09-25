"""
文件处理管道

负责文件层面的验证和解析：
1. 文件格式验证（支持.xlsx, .xls, .csv）
2. 文件大小验证  
3. 文件解析（Excel→JSON）
4. 基础数据结构验证
5. 列名标准化和映射
"""

import os
import pandas as pd
import numpy as np
from io import BytesIO
from typing import Dict, List, Any, Optional, Union
import logging
from pathlib import Path

from ..core.validation_result import FileValidationResult
from ..core.exceptions import (
    FileValidationError, FileFormatError, FileSizeError, FileParseError
)
from .pipeline_config import normalize_column_name

# 设置日志
logger = logging.getLogger(__name__)


class FilePipeline:
    """文件处理管道"""
    
    # 支持的文件格式
    SUPPORTED_FORMATS = ['.xlsx', '.xls', '.csv']
    
    # 默认配置
    DEFAULT_CONFIG = {
        'max_file_size': 10 * 1024 * 1024,  # 10MB
        'max_rows': 10000,                   # 最大行数
        'encoding_detection': True,          # 自动检测编码
        'default_encoding': 'utf-8',         # 默认编码
        'skip_empty_rows': True,             # 跳过空行
        'strip_whitespace': True,            # 去除空格
        'column_name_mapping': {},           # 列名映射
        'required_columns': [],              # 必需列
        'date_columns': [],                  # 日期列
        'numeric_columns': []                # 数值列
    }
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        """
        初始化文件管道
        
        Args:
            config: 配置参数
        """
        self.config = {**self.DEFAULT_CONFIG, **(config or {})}
        
    def validate(self, file_content: bytes, filename: str, 
                table_name: Optional[str] = None) -> FileValidationResult:
        """
        验证和解析文件
        
        Args:
            file_content: 文件二进制内容
            filename: 文件名
            table_name: 目标表名（用于特定配置）
            
        Returns:
            FileValidationResult: 文件验证结果
        """
        logger.info(f"开始处理文件: {filename}")
        
        # 初始化结果
        result = FileValidationResult(
            is_valid=True,
            filename=filename,
            file_size=len(file_content),
            file_format=Path(filename).suffix.lower()
        )
        
        try:
            # 第1步: 文件格式验证
            self._validate_file_format(filename, result)
            if not result.is_valid:
                return result
            
            # 第2步: 文件大小验证
            self._validate_file_size(len(file_content), result)
            if not result.is_valid:
                return result
            
            # 第3步: 文件解析
            raw_data = self._parse_file(file_content, filename, result)
            if not result.is_valid:
                return result
            
            # 第4步: 基础数据结构验证
            processed_data = self._validate_data_structure(raw_data, result, table_name)
            if not result.is_valid:
                return result
            
            # 设置解析结果
            result.parsed_data = processed_data
            result.row_count = len(processed_data)
            result.columns = list(processed_data[0].keys()) if processed_data else []
            
            logger.info(f"文件处理成功: {filename}, 解析出 {result.row_count} 行数据")
            
        except Exception as e:
            logger.error(f"文件处理失败: {filename}, 错误: {str(e)}")
            result.add_error(
                field="file",
                message=f"文件处理过程出现异常: {str(e)}",
                error_code="FILE_PROCESS_ERROR",
                suggestion="请检查文件是否完整且格式正确"
            )
            
        return result
    
    def _validate_file_format(self, filename: str, result: FileValidationResult) -> None:
        """验证文件格式"""
        file_extension = Path(filename).suffix.lower()
        
        if not file_extension:
            result.add_error(
                field="filename",
                message="文件没有扩展名",
                value=filename,
                error_code="NO_FILE_EXTENSION",
                suggestion="请提供带有扩展名的文件（.xlsx, .xls, .csv）"
            )
            return
        
        if file_extension not in self.SUPPORTED_FORMATS:
            result.add_error(
                field="file_format",
                message=f"不支持的文件格式: {file_extension}",
                value=file_extension,
                error_code="UNSUPPORTED_FORMAT",
                suggestion=f"请使用支持的文件格式: {', '.join(self.SUPPORTED_FORMATS)}"
            )
            return
            
        result.file_format = file_extension
        logger.debug(f"文件格式验证通过: {file_extension}")
    
    def _validate_file_size(self, file_size: int, result: FileValidationResult) -> None:
        """验证文件大小"""
        max_size = self.config['max_file_size']
        
        if file_size == 0:
            result.add_error(
                field="file_size",
                message="文件为空",
                value=file_size,
                error_code="EMPTY_FILE",
                suggestion="请提供包含数据的文件"
            )
            return
        
        if file_size > max_size:
            result.add_error(
                field="file_size", 
                message=f"文件大小超过限制 ({file_size / (1024*1024):.2f}MB > {max_size / (1024*1024):.0f}MB)",
                value=file_size,
                error_code="FILE_TOO_LARGE",
                suggestion=f"请将文件大小控制在 {max_size / (1024*1024):.0f}MB 以内"
            )
            return
            
        logger.debug(f"文件大小验证通过: {file_size / 1024:.1f}KB")
    
    def _parse_file(self, file_content: bytes, filename: str, 
                   result: FileValidationResult) -> List[Dict[str, Any]]:
        """解析文件内容"""
        file_extension = Path(filename).suffix.lower()
        
        try:
            if file_extension == '.csv':
                return self._parse_csv(file_content, result)
            else:  # .xlsx, .xls
                return self._parse_excel(file_content, result)
                
        except Exception as e:
            logger.error(f"文件解析失败: {str(e)}")
            result.add_error(
                field="file_content",
                message=f"文件解析失败: {str(e)}",
                error_code="PARSE_ERROR",
                suggestion="请检查文件是否损坏或格式正确"
            )
            return []
    
    def _parse_csv(self, file_content: bytes, result: FileValidationResult) -> List[Dict[str, Any]]:
        """解析CSV文件"""
        try:
            # 尝试不同编码
            encodings = ['utf-8', 'gbk', 'gb2312', 'iso-8859-1']
            df = None
            
            for encoding in encodings:
                try:
                    df = pd.read_csv(
                        BytesIO(file_content),
                        encoding=encoding,
                        skip_blank_lines=self.config['skip_empty_rows']
                    )
                    logger.debug(f"CSV文件使用 {encoding} 编码解析成功")
                    break
                except UnicodeDecodeError:
                    continue
            
            if df is None:
                raise ValueError("无法使用任何编码解析CSV文件")
            
            # 检查数据是否为空
            if df.empty:
                result.add_error(
                    field="file_content",
                    message="CSV文件中没有数据",
                    error_code="EMPTY_DATA",
                    suggestion="请确认文件包含有效数据"
                )
                return []
            
            return self._dataframe_to_dict_list(df)
            
        except Exception as e:
            raise FileParseError(f"CSV文件解析失败: {str(e)}")
    
    def _parse_excel(self, file_content: bytes, result: FileValidationResult) -> List[Dict[str, Any]]:
        """解析Excel文件"""
        try:
            # 读取Excel文件
            df = pd.read_excel(
                BytesIO(file_content),
                sheet_name=0,  # 读取第一个工作表
                skiprows=0,    # 不跳过行（可配置）
                na_values=['', 'NULL', 'null', 'NaN', 'nan']  # 空值处理
            )
            
            # 检查数据是否为空
            if df.empty:
                result.add_error(
                    field="file_content",
                    message="Excel文件中没有数据",
                    error_code="EMPTY_DATA",
                    suggestion="请确认文件包含有效数据"
                )
                return []
            
            logger.info(f"Excel文件解析成功，包含 {len(df)} 行数据")
            logger.info(f"Excel原始列名: {list(df.columns)}")
            
            result_data = self._dataframe_to_dict_list(df)
            logger.info(f"转换后数据示例: {result_data[:1] if result_data else []}")
            return result_data
            
        except Exception as e:
            raise FileParseError(f"Excel文件解析失败: {str(e)}")
    
    def _dataframe_to_dict_list(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """将DataFrame转换为字典列表"""
        # 清理列名
        df.columns = self._clean_column_names(df.columns)
        
        # 处理空值和数据类型
        df = self._clean_dataframe(df)
        
        # 转换为字典列表
        dict_list = df.to_dict('records')
        
        # 进一步清理数据
        cleaned_list = []
        for row in dict_list:
            cleaned_row = {}
            for key, value in row.items():
                # 处理pandas特殊值
                if pd.isna(value):
                    cleaned_row[key] = None
                elif isinstance(value, (np.integer, np.floating)):
                    cleaned_row[key] = value.item()  # 转换为Python原生类型
                elif isinstance(value, str) and self.config['strip_whitespace']:
                    cleaned_row[key] = value.strip()
                else:
                    cleaned_row[key] = value
            cleaned_list.append(cleaned_row)
        
        return cleaned_list
    
    def _clean_column_names(self, columns: pd.Index) -> List[str]:
        """清理列名"""
        cleaned_columns = []
        
        for col in columns:
            # 转换为字符串并去除空格
            col_str = str(col).strip()
            
            # 应用列名映射（如果配置了）
            if col_str in self.config['column_name_mapping']:
                col_str = self.config['column_name_mapping'][col_str]
            
            # 标准化列名（去除*号和多余空格）
            col_str = normalize_column_name(col_str)
            
            cleaned_columns.append(col_str)
        
        return cleaned_columns
    
    def _clean_dataframe(self, df: pd.DataFrame) -> pd.DataFrame:
        """清理DataFrame数据"""
        # 如果配置了跳过空行，删除全空的行
        if self.config['skip_empty_rows']:
            df = df.dropna(how='all')
        
        # 处理日期列
        for col in self.config.get('date_columns', []):
            if col in df.columns:
                df[col] = pd.to_datetime(df[col], errors='coerce')
        
        # 处理数值列
        for col in self.config.get('numeric_columns', []):
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce')
        
        return df
    
    def _validate_data_structure(self, data: List[Dict[str, Any]], 
                                result: FileValidationResult,
                                table_name: Optional[str] = None) -> List[Dict[str, Any]]:
        """验证数据结构"""
        if not data:
            result.add_error(
                field="data_structure",
                message="解析后的数据为空",
                error_code="NO_DATA",
                suggestion="请确认文件包含有效数据行"
            )
            return data
        
        # 检查行数限制
        max_rows = self.config['max_rows']
        if len(data) > max_rows:
            result.add_warning(
                field="row_count",
                message=f"数据行数过多 ({len(data)} > {max_rows}), 建议分批上传",
                value=len(data),
                suggestion=f"建议将数据分成多个文件，每个文件不超过 {max_rows} 行"
            )
        
        # 检查必需列（如果配置了）
        required_columns = self.config.get('required_columns', [])
        if required_columns:
            available_columns = set(data[0].keys())
            missing_columns = set(required_columns) - available_columns
            
            if missing_columns:
                result.add_error(
                    field="columns",
                    message=f"缺少必需列: {', '.join(missing_columns)}",
                    value=list(missing_columns),
                    error_code="MISSING_COLUMNS",
                    suggestion=f"请确保文件包含以下列: {', '.join(required_columns)}"
                )
                return data
        
        # 检查列名一致性
        first_row_columns = set(data[0].keys())
        for i, row in enumerate(data[1:], 2):  # 从第2行开始
            row_columns = set(row.keys())
            if row_columns != first_row_columns:
                result.add_warning(
                    field="column_consistency",
                    message=f"第{i}行的列结构与第1行不一致",
                    suggestion="请确保所有行的列结构一致"
                )
                break
        
        logger.debug(f"数据结构验证完成: {len(data)} 行, 列: {list(first_row_columns)}")
        return data
    
    def get_file_info(self, filename: str, file_size: int) -> Dict[str, Any]:
        """获取文件信息摘要"""
        return {
            'filename': filename,
            'file_format': Path(filename).suffix.lower(),
            'file_size_bytes': file_size,
            'file_size_mb': round(file_size / (1024 * 1024), 2),
            'supported_format': Path(filename).suffix.lower() in self.SUPPORTED_FORMATS,
            'size_within_limit': file_size <= self.config['max_file_size']
        }
    
    def update_config(self, new_config: Dict[str, Any]) -> None:
        """更新配置"""
        self.config.update(new_config)
        logger.debug(f"文件管道配置已更新: {new_config}")
    
    @classmethod
    def create_for_table(cls, table_name: str) -> 'FilePipeline':
        """为特定表创建文件管道"""
        # 这里可以根据表名加载特定配置
        table_configs = {
            'products': {
                'required_columns': ['product_name_en', 'country_id', 'category_id', 'supplier_id', 'unit'],
                'date_columns': ['effective_from', 'effective_to'],
                'numeric_columns': ['price']
            },
            'countries': {
                'required_columns': ['name', 'code'],
                'max_rows': 1000  # 国家数据通常不会很多
            },
            'suppliers': {
                'required_columns': ['name', 'country_id'],
                'max_rows': 5000
            }
        }
        
        config = table_configs.get(table_name, {})
        return cls(config)