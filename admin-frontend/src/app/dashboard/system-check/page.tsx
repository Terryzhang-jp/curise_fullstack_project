"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Database,
  Upload,
  Play,
  AlertTriangle,
  CheckCircle,
  Info,
  RefreshCw,
  Download,
  BarChart3,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import axiosInstance from "@/lib/api/axios";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { usePageTranslation } from "@/lib/i18n/hooks";

interface TableStatus {
  name: string;
  table: string;
  icon: string;
  description: string;
  count: number;
  status: "empty" | "has_data" | "error";
  priority: number;
  error?: string;
}

interface SystemStatus {
  system_health: "excellent" | "good" | "needs_attention" | "poor";
  total_records: number;
  empty_tables: number;
  total_tables: number;
  tables: TableStatus[];
  recommendations: Array<{
    type: "urgent" | "warning" | "info";
    message: string;
  }>;
  last_check: string;
}

interface DataQualityAnalysis {
  overall_quality_score: number;
  analysis_timestamp: string;
  tables: Array<{
    table_name: string;
    table: string;
    icon: string;
    total_records: number;
    missing_rate_analysis: Record<string, {
      missing_count: number;
      total_count: number;
      missing_rate: number;
      is_key_field: boolean;
      is_foreign_key: boolean;
      status: "critical" | "warning" | "good" | "acceptable" | "error";
      error?: string;
    }>;
    foreign_key_integrity: Record<string, {
      target_table: string;
      total_with_fk: number;
      orphaned_count: number;
      integrity_rate: number;
      status: "critical" | "warning" | "good" | "error";
      error?: string;
    }>;
    quality_score: number;
    status: "analyzed" | "empty" | "error";
    error?: string;
  }>;
}

export default function SystemCheckPage() {
  const { tp } = usePageTranslation('system-check');
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [dataQuality, setDataQuality] = useState<DataQualityAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [qualityLoading, setQualityLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "quality">("overview");
  const router = useRouter();

  const fetchSystemStatus = async () => {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.SYSTEM}/system-status`);
      setSystemStatus(response.data);
    } catch (error) {
      console.error("获取系统状态失败:", error);
      toast.error(tp('error.fetch_status_failed'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchDataQuality = async () => {
    setQualityLoading(true);
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.SYSTEM}/data-quality-analysis`);
      setDataQuality(response.data);
    } catch (error) {
      console.error("获取数据质量分析失败:", error);
      toast.error(tp('error.fetch_quality_failed'));
    } finally {
      setQualityLoading(false);
    }
  };

  useEffect(() => {
    fetchSystemStatus();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchSystemStatus();
    if (activeTab === "quality") {
      await fetchDataQuality();
    }
  };

  const handleTabChange = async (tab: "overview" | "quality") => {
    setActiveTab(tab);
    if (tab === "quality" && !dataQuality) {
      await fetchDataQuality();
    }
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case "excellent": return "text-green-600 bg-green-50 border-green-200";
      case "good": return "text-blue-600 bg-blue-50 border-blue-200";
      case "needs_attention": return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "poor": return "text-red-600 bg-red-50 border-red-200";
      default: return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getHealthText = (health: string) => {
    switch (health) {
      case "excellent": return tp('health_status.excellent');
      case "good": return tp('health_status.good');
      case "needs_attention": return tp('health_status.needs_attention');
      case "poor": return tp('health_status.poor');
      default: return tp('health_status.unknown');
    }
  };

  const getStatusBadge = (status: string, count: number) => {
    if (status === "error") {
      return <Badge variant="destructive">{tp('badges.error')}</Badge>;
    }
    if (count === 0) {
      return <Badge variant="secondary">{tp('badges.no_data')}</Badge>;
    }
    return <Badge variant="default">{tp('badges.records_count', { count })}</Badge>;
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case "urgent": return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "warning": return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case "info": return <Info className="h-4 w-4 text-blue-500" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  const getQualityScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 70) return "text-yellow-600";
    if (score >= 50) return "text-orange-600";
    return "text-red-600";
  };

  const getQualityScoreText = (score: number) => {
    if (score >= 90) return tp('quality_scores.excellent');
    if (score >= 70) return tp('quality_scores.good');
    if (score >= 50) return tp('quality_scores.fair');
    return tp('quality_scores.needs_improvement');
  };

  const getMissingRateColor = (rate: number, isKey: boolean) => {
    if (rate === 0) return "text-green-600";
    if (rate < 5) return "text-green-500";
    if (rate < 20) return isKey ? "text-orange-600" : "text-yellow-600";
    if (rate < 50) return "text-orange-600";
    return "text-red-600";
  };

  const getIntegrityColor = (rate: number) => {
    if (rate >= 99) return "text-green-600";
    if (rate >= 95) return "text-green-500";
    if (rate >= 90) return "text-yellow-600";
    return "text-red-600";
  };

  // 获取国际化的表名
  const getTableDisplayName = (tableKey: string) => {
    const translationKey = `table_names.${tableKey}`;
    const translated = tp(translationKey);
    // 如果没有找到翻译，使用原始表名作为fallback
    return translated !== translationKey ? translated : tableKey;
  };

  // 获取国际化的表描述
  const getTableDescription = (tableKey: string) => {
    const translationKey = `table_descriptions.${tableKey}`;
    const translated = tp(translationKey);
    // 如果没有找到翻译，使用原始描述作为fallback
    return translated !== translationKey ? translated : tableKey;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">{tp('loading.checking_status')}</p>
        </div>
      </div>
    );
  }

  if (!systemStatus) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">{tp('error.cannot_get_status')}</h3>
              <p className="text-muted-foreground mb-4">{tp('error.check_network')}</p>
              <Button onClick={handleRefresh}>{tp('error.retry')}</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const dataCompleteness = ((systemStatus.total_tables - systemStatus.empty_tables) / systemStatus.total_tables) * 100;

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* 页面标题 */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">{tp('page_header.title')}</h1>
            <p className="text-muted-foreground">
              {tp('page_header.description')}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? (
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            {tp('page_header.refresh_status')}
          </Button>
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
          <button
            onClick={() => handleTabChange("overview")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "overview"
                ? "bg-white text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Database className="h-4 w-4 inline mr-2" />
            {tp('tabs.overview')}
          </button>
          <button
            onClick={() => handleTabChange("quality")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "quality"
                ? "bg-white text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BarChart3 className="h-4 w-4 inline mr-2" />
            {tp('tabs.quality')}
          </button>
        </div>
      </div>

      {/* 系统健康状态卡片 */}
      <Card className={`mb-6 border-2 ${getHealthColor(systemStatus.system_health)}`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Database className="h-8 w-8" />
              <div>
                <CardTitle className="text-xl">{getHealthText(systemStatus.system_health)}</CardTitle>
                <CardDescription>
                  {tp('health_status.total_records', { count: systemStatus.total_records, tables: systemStatus.total_tables })}
                </CardDescription>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{Math.round(dataCompleteness)}%</div>
              <div className="text-sm text-muted-foreground">{tp('health_status.data_completeness')}</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={dataCompleteness} className="mb-4" />
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-green-600">{systemStatus.total_tables - systemStatus.empty_tables}</div>
              <div className="text-sm text-muted-foreground">{tp('stats.tables_with_data')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-yellow-600">{systemStatus.empty_tables}</div>
              <div className="text-sm text-muted-foreground">{tp('stats.empty_tables')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">{systemStatus.total_records}</div>
              <div className="text-sm text-muted-foreground">{tp('stats.total_records')}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 建议和警告 */}
      {activeTab === "overview" && systemStatus.recommendations.length > 0 && (
        <div className="mb-6 space-y-3">
          {systemStatus.recommendations.map((rec, index) => (
            <Alert key={index} className={
              rec.type === "urgent" ? "border-red-200 bg-red-50" :
              rec.type === "warning" ? "border-yellow-200 bg-yellow-50" :
              "border-blue-200 bg-blue-50"
            }>
              <div className="flex items-center space-x-2">
                {getRecommendationIcon(rec.type)}
                <AlertDescription>{rec.message}</AlertDescription>
              </div>
            </Alert>
          ))}
        </div>
      )}

      {/* 数据质量分析内容 */}
      {activeTab === "quality" && (
        <div className="mb-6">
          {qualityLoading ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
                  <p className="text-muted-foreground">{tp('loading.analyzing_quality')}</p>
                </div>
              </CardContent>
            </Card>
          ) : dataQuality ? (
            <div className="space-y-6">
              {/* 整体质量评分 */}
              <Card className="border-2">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <TrendingUp className="h-8 w-8 text-blue-600" />
                      <div>
                        <CardTitle className="text-xl">{tp('quality_analysis.overall_score')}</CardTitle>
                        <CardDescription>
                          {tp('quality_analysis.score_description')}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-3xl font-bold ${getQualityScoreColor(dataQuality.overall_quality_score)}`}>
                        {dataQuality.overall_quality_score}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {getQualityScoreText(dataQuality.overall_quality_score)}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Progress value={dataQuality.overall_quality_score} className="mb-4" />
                  <div className="text-sm text-muted-foreground">
                    {tp('quality_analysis.last_analysis', { time: new Date(dataQuality.analysis_timestamp).toLocaleString('zh-CN') })}
                  </div>
                </CardContent>
              </Card>

              {/* 各表质量详情 */}
              <div className="grid gap-6">
                {dataQuality.tables.map((table, index) => (
                  <Card key={index} className="border">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{table.icon}</span>
                          <div>
                            <CardTitle className="text-lg">{getTableDisplayName(table.table)}</CardTitle>
                            <CardDescription>
                              {tp('quality_analysis.table_records', { count: table.total_records })}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-2xl font-bold ${getQualityScoreColor(table.quality_score)}`}>
                            {table.quality_score}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {getQualityScoreText(table.quality_score)}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {table.status === "empty" ? (
                        <div className="text-center py-4 text-muted-foreground">
                          {tp('quality_analysis.table_empty')}
                        </div>
                      ) : table.status === "error" ? (
                        <div className="text-center py-4 text-red-600">
                          {tp('quality_analysis.analysis_error', { error: table.error })}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* 字段缺失率分析 */}
                          <div>
                            <h4 className="font-medium mb-3 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-2" />
                              {tp('field_analysis.missing_rate')}
                            </h4>
                            <div className="grid gap-2">
                              {Object.entries(table.missing_rate_analysis).map(([field, data]) => (
                                <div key={field} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                                  <div className="flex items-center space-x-2">
                                    <span className="font-mono text-sm">{field}</span>
                                    {data.is_key_field && (
                                      <Badge variant="outline" className="text-xs">{tp('field_analysis.key_field')}</Badge>
                                    )}
                                    {data.is_foreign_key && (
                                      <Badge variant="outline" className="text-xs">{tp('field_analysis.foreign_key')}</Badge>
                                    )}
                                  </div>
                                  <div className="text-right">
                                    <div className={`font-medium ${getMissingRateColor(data.missing_rate, data.is_key_field)}`}>
                                      {data.missing_rate}%
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                      {tp('field_analysis.missing_format', { missing: data.missing_count, total: data.total_count })}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* 外键完整性分析 */}
                          {Object.keys(table.foreign_key_integrity).length > 0 && (
                            <div>
                              <h4 className="font-medium mb-3 flex items-center">
                                <CheckCircle className="h-4 w-4 mr-2" />
                                {tp('field_analysis.integrity')}
                              </h4>
                              <div className="grid gap-2">
                                {Object.entries(table.foreign_key_integrity).map(([fk, data]) => (
                                  <div key={fk} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                                    <div>
                                      <span className="font-mono text-sm">{fk}</span>
                                      <div className="text-xs text-muted-foreground">
                                        → {data.target_table}
                                      </div>
                                    </div>
                                    <div className="text-right">
                                      <div className={`font-medium ${getIntegrityColor(data.integrity_rate)}`}>
                                        {data.integrity_rate}%
                                      </div>
                                      <div className="text-xs text-muted-foreground">
                                        {tp('field_analysis.orphaned_records', { count: data.orphaned_count })}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">{tp('quality_analysis.no_analysis')}</h3>
                  <p className="text-muted-foreground mb-4">{tp('quality_analysis.no_analysis_description')}</p>
                  <Button onClick={fetchDataQuality}>{tp('quality_analysis.start_analysis')}</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* 操作选择 */}
      {activeTab === "overview" && (
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-300"
              onClick={() => router.push("/dashboard/data-upload")}>
          <CardHeader className="text-center">
            <Upload className="h-12 w-12 mx-auto mb-4 text-blue-600" />
            <CardTitle>{tp('actions.upload_data')}</CardTitle>
            <CardDescription>
              {tp('actions.upload_description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" variant="default">
              {tp('actions.start_import')}
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-green-300"
              onClick={() => router.push("/dashboard")}>
          <CardHeader className="text-center">
            <Play className="h-12 w-12 mx-auto mb-4 text-green-600" />
            <CardTitle>{tp('actions.continue_using')}</CardTitle>
            <CardDescription>
              {tp('actions.continue_description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" variant="outline">
              {tp('actions.enter_system')}
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-purple-300"
              onClick={() => window.open("/api/v1/system/table-templates", "_blank")}>
          <CardHeader className="text-center">
            <Download className="h-12 w-12 mx-auto mb-4 text-purple-600" />
            <CardTitle>{tp('actions.download_templates')}</CardTitle>
            <CardDescription>
              {tp('actions.templates_description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" variant="outline">
              {tp('actions.get_templates')}
            </Button>
          </CardContent>
        </Card>
      </div>
      )}

      {/* 数据表状态详情 */}
      {activeTab === "overview" && (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Database className="h-5 w-5" />
            <span>{tp('table_details.title')}</span>
          </CardTitle>
          <CardDescription>
            {tp('table_details.description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {systemStatus.tables.map((table, index) => (
              <div key={index} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{table.icon}</span>
                    <span className="font-medium">{getTableDisplayName(table.table)}</span>
                  </div>
                  {getStatusBadge(table.status, table.count)}
                </div>
                <p className="text-sm text-muted-foreground mb-2">{getTableDescription(table.table)}</p>
                {table.error && (
                  <p className="text-sm text-red-600">{tp('table_details.error_prefix')}{table.error}</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      )}
    </div>
  );
}
