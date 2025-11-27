"""
Gemini API使用量统计和配额检查端点
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime

from app.api import deps
from app.models.models import GeminiAPIUsage, User
from app.schemas.gemini_usage import (
    GeminiUsageStats,
    GeminiAPIUsageResponse,
    QuotaCheckResponse
)

router = APIRouter()

# 月度限额配置（次数）
MONTHLY_QUOTA = 500


@router.get("/stats/current-month", response_model=GeminiUsageStats)
def get_current_month_stats(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    """
    获取当月Gemini API使用统计

    返回:
    - 总调用次数
    - 成功/失败次数
    - Token使用量和成本
    - 配额使用情况
    """
    now = datetime.utcnow()
    month_year = now.strftime("%Y-%m")

    # 查询当月所有记录
    records = db.query(GeminiAPIUsage).filter(
        GeminiAPIUsage.month_year == month_year
    ).all()

    if not records:
        return GeminiUsageStats(
            month_year=month_year,
            total_calls=0,
            total_tokens=0,
            total_cost=0.0,
            successful_calls=0,
            failed_calls=0,
            avg_processing_time=0.0,
            quota_limit=MONTHLY_QUOTA,
            remaining_calls=MONTHLY_QUOTA,
            usage_percentage=0.0,
            is_quota_exceeded=False
        )

    # 统计计算
    total_calls = len(records)
    successful_calls = sum(1 for r in records if r.status == "success")
    failed_calls = total_calls - successful_calls
    total_tokens = sum(r.total_tokens for r in records)
    total_cost = float(sum(r.total_cost for r in records))

    # 平均处理时间（仅统计成功的记录）
    processing_times = [
        float(r.processing_time) for r in records
        if r.processing_time is not None and r.status == "success"
    ]
    avg_processing_time = (
        sum(processing_times) / len(processing_times)
        if processing_times else 0.0
    )

    # 配额计算
    remaining_calls = max(0, MONTHLY_QUOTA - total_calls)
    usage_percentage = (total_calls / MONTHLY_QUOTA) * 100 if MONTHLY_QUOTA > 0 else 0
    is_quota_exceeded = total_calls >= MONTHLY_QUOTA

    return GeminiUsageStats(
        month_year=month_year,
        total_calls=total_calls,
        total_tokens=total_tokens,
        total_cost=total_cost,
        successful_calls=successful_calls,
        failed_calls=failed_calls,
        avg_processing_time=round(avg_processing_time, 2),
        quota_limit=MONTHLY_QUOTA,
        remaining_calls=remaining_calls,
        usage_percentage=round(usage_percentage, 2),
        is_quota_exceeded=is_quota_exceeded
    )


@router.get("/check-quota", response_model=QuotaCheckResponse)
def check_quota_available(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    """
    检查当月配额是否可用

    用于上传前的预检查，防止超过月度限额
    """
    now = datetime.utcnow()
    month_year = now.strftime("%Y-%m")

    # 统计当月使用次数
    current_usage = db.query(func.count(GeminiAPIUsage.id)).filter(
        GeminiAPIUsage.month_year == month_year
    ).scalar() or 0

    is_available = current_usage < MONTHLY_QUOTA
    remaining = max(0, MONTHLY_QUOTA - current_usage)

    return QuotaCheckResponse(
        quota_available=is_available,
        current_usage=current_usage,
        quota_limit=MONTHLY_QUOTA,
        remaining=remaining,
        month_year=month_year
    )


@router.get("/history", response_model=List[GeminiAPIUsageResponse])
def get_usage_history(
    limit: int = 50,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    """
    获取Gemini API使用历史记录

    参数:
    - limit: 返回记录数量限制（默认50）

    返回最近的使用记录，按时间倒序
    """
    records = db.query(GeminiAPIUsage).order_by(
        GeminiAPIUsage.created_at.desc()
    ).limit(limit).all()

    return records


@router.get("/stats/monthly-trend")
def get_monthly_trend(
    months: int = 6,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    """
    获取最近N个月的使用趋势

    参数:
    - months: 月份数量（默认6个月）

    返回每月的统计数据
    """
    # 按月份分组统计
    results = db.query(
        GeminiAPIUsage.month_year,
        func.count(GeminiAPIUsage.id).label('total_calls'),
        func.sum(GeminiAPIUsage.total_tokens).label('total_tokens'),
        func.sum(GeminiAPIUsage.total_cost).label('total_cost'),
        func.count(func.nullif(GeminiAPIUsage.status, 'success')).label('failed_calls')
    ).group_by(
        GeminiAPIUsage.month_year
    ).order_by(
        GeminiAPIUsage.month_year.desc()
    ).limit(months).all()

    trend_data = []
    for row in results:
        trend_data.append({
            'month_year': row.month_year,
            'total_calls': row.total_calls,
            'total_tokens': int(row.total_tokens or 0),
            'total_cost': float(row.total_cost or 0.0),
            'successful_calls': row.total_calls - (row.failed_calls or 0),
            'failed_calls': row.failed_calls or 0,
            'quota_limit': MONTHLY_QUOTA,
            'usage_percentage': round((row.total_calls / MONTHLY_QUOTA) * 100, 2) if MONTHLY_QUOTA > 0 else 0
        })

    return trend_data
