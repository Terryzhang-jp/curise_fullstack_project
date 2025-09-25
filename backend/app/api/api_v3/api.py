"""
API v3 主路由配置

整合所有 v3 版本的 API 端点，提供统一的路由管理。
"""

from fastapi import APIRouter

from .endpoints import validation_api, upload_api, import_api, simple_import_api

# 创建 API v3 主路由
api_router = APIRouter()

# 注册各个端点路由
api_router.include_router(
    validation_api.router,
    prefix="/validation",
    tags=["validation"]
)

api_router.include_router(
    upload_api.router,
    prefix="/upload", 
    tags=["upload"]
)

api_router.include_router(
    import_api.router,
    prefix="/import",
    tags=["import"]
)

api_router.include_router(
    simple_import_api.router,
    prefix="/simple-import", 
    tags=["simple-import"]
)


@api_router.get("/", summary="API v3 根端点")
async def api_v3_root():
    """API v3 根端点信息"""
    return {
        "message": "数据上传和验证 API v3",
        "version": "3.0.0",
        "features": [
            "文件上传与验证",
            "数据结构验证",
            "批量数据导入",
            "后台异步处理",
            "进度跟踪",
            "多种验证级别",
            "灵活的导入模式"
        ],
        "endpoints": {
            "validation": "/api/v3/validation",
            "upload": "/api/v3/upload", 
            "import": "/api/v3/import"
        },
        "documentation": "/docs"
    }


@api_router.get("/health", summary="API v3 健康检查")
async def api_v3_health():
    """API v3 整体健康检查"""
    return {
        "status": "healthy",
        "version": "3.0.0",
        "services": {
            "validation_service": "available",
            "upload_service": "available", 
            "import_service": "available"
        }
    }