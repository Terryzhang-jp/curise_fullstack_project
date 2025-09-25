"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Eye,
  Code
} from 'lucide-react';
import type { TemplateVariable } from '../types/email-template';
import { emailTemplateUtils } from '@/lib/api/email-templates';

interface SmartTemplateEditorProps {
  value: string;
  onChange: (value: string) => void;
  onCursorPositionChange?: (position: number) => void;
  placeholder?: string;
  label?: string;
  rows?: number;
  className?: string;
  showVariableHighlight?: boolean;
  showSyntaxValidation?: boolean;
}

interface CursorPosition {
  start: number;
  end: number;
}

export default function SmartTemplateEditor({
  value,
  onChange,
  onCursorPositionChange,
  placeholder = "输入模板内容...",
  label = "模板内容",
  rows = 12,
  className = "",
  showVariableHighlight = true,
  showSyntaxValidation = true
}: SmartTemplateEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [cursorPosition, setCursorPosition] = useState<CursorPosition>({ start: 0, end: 0 });
  const [isFocused, setIsFocused] = useState(false);

  // 获取当前光标位置
  const updateCursorPosition = useCallback(() => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart;
      const end = textareaRef.current.selectionEnd;
      const newPosition = { start, end };
      setCursorPosition(newPosition);
      onCursorPositionChange?.(start);
    }
  }, [onCursorPositionChange]);

  // 监听光标位置变化
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const handleSelectionChange = () => {
      updateCursorPosition();
    };

    textarea.addEventListener('selectionchange', handleSelectionChange);
    textarea.addEventListener('click', handleSelectionChange);
    textarea.addEventListener('keyup', handleSelectionChange);

    return () => {
      textarea.removeEventListener('selectionchange', handleSelectionChange);
      textarea.removeEventListener('click', handleSelectionChange);
      textarea.removeEventListener('keyup', handleSelectionChange);
    };
  }, [updateCursorPosition]);

  // 插入变量到光标位置
  const insertVariable = useCallback((variable: TemplateVariable) => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    
    const beforeCursor = value.substring(0, start);
    const afterCursor = value.substring(end);
    const newValue = beforeCursor + variable.key + afterCursor;
    
    onChange(newValue);

    // 设置新的光标位置（在插入的变量之后）
    setTimeout(() => {
      const newCursorPosition = start + variable.key.length;
      textarea.setSelectionRange(newCursorPosition, newCursorPosition);
      textarea.focus();
      updateCursorPosition();
    }, 0);
  }, [value, onChange, updateCursorPosition]);

  // 暴露插入变量方法给父组件
  useEffect(() => {
    if (textareaRef.current) {
      (textareaRef.current as any).insertVariable = insertVariable;
    }
  }, [insertVariable]);

  // 提取模板中的变量
  const extractedVariables = emailTemplateUtils.extractVariables(value);

  // 验证变量语法
  const validateSyntax = useCallback(() => {
    const errors: string[] = [];
    const warnings: string[] = [];

    // 检查未闭合的变量
    const unclosedMatches = value.match(/\{\{[^}]*$/g);
    if (unclosedMatches) {
      errors.push('存在未闭合的变量语法');
    }

    // 检查多余的闭合括号
    const extraClosingMatches = value.match(/[^{]\}\}/g);
    if (extraClosingMatches) {
      warnings.push('存在多余的闭合括号');
    }

    // 检查空变量
    const emptyVariableMatches = value.match(/\{\{\s*\}\}/g);
    if (emptyVariableMatches) {
      errors.push('存在空变量');
    }

    // 检查变量名格式
    const invalidVariableMatches = value.match(/\{\{[^a-zA-Z_][^}]*\}\}/g);
    if (invalidVariableMatches) {
      warnings.push('变量名应以字母或下划线开头');
    }

    return { errors, warnings, isValid: errors.length === 0 };
  }, [value]);

  const syntaxValidation = showSyntaxValidation ? validateSyntax() : { errors: [], warnings: [], isValid: true };

  // 处理文本变化
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
    updateCursorPosition();
  };

  // 处理焦点事件
  const handleFocus = () => {
    setIsFocused(true);
    updateCursorPosition();
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  return (
    <div className={`flex flex-col h-full space-y-3 ${className}`}>
      {/* 编辑器标题和状态 */}
      <div className="flex items-center justify-between">
        <Label htmlFor="template-editor" className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          {label}
        </Label>
        <div className="flex items-center gap-2">
          {showSyntaxValidation && (
            <div className="flex items-center gap-1">
              {syntaxValidation.isValid ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-600" />
              )}
              <span className="text-xs text-gray-600">
                {syntaxValidation.isValid ? '语法正确' : '语法错误'}
              </span>
            </div>
          )}
          {isFocused && (
            <span className="text-xs text-blue-600">
              光标位置: {cursorPosition.start}
            </span>
          )}
        </div>
      </div>

      {/* 文本编辑器 */}
      <div className="relative flex-1 min-h-0">
        <Textarea
          ref={textareaRef}
          id="template-editor"
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          className={`w-full h-full resize-none font-mono text-sm ${
            showVariableHighlight ? 'variable-highlight' : ''
          } ${
            !syntaxValidation.isValid ? 'border-red-300 focus:border-red-500' : ''
          }`}
          style={{
            minHeight: '300px',
            maxHeight: '600px'
          }}
        />
        
        {/* 变量高亮样式 */}
        {showVariableHighlight && (
          <style jsx>{`
            .variable-highlight {
              background: linear-gradient(transparent 0%, transparent 100%);
            }
          `}</style>
        )}
      </div>

      {/* 语法验证提示 */}
      {showSyntaxValidation && (syntaxValidation.errors.length > 0 || syntaxValidation.warnings.length > 0) && (
        <div className="space-y-2">
          {syntaxValidation.errors.map((error, index) => (
            <Alert key={`error-${index}`} variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ))}
          {syntaxValidation.warnings.map((warning, index) => (
            <Alert key={`warning-${index}`}>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{warning}</AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* 已使用变量显示 */}
      {extractedVariables.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Code className="h-4 w-4" />
              已使用的变量 ({extractedVariables.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {extractedVariables.map((variable, index) => (
                <Badge 
                  key={`${variable}-${index}`} 
                  variant="secondary" 
                  className="text-xs font-mono"
                >
                  {`{{${variable}}}`}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 编辑器统计信息 */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>字符数: {value.length}</span>
        <span>行数: {value.split('\n').length}</span>
        <span>变量数: {extractedVariables.length}</span>
      </div>
    </div>
  );
}

// 导出插入变量的工具函数
export const insertVariableIntoEditor = (
  editorRef: React.RefObject<HTMLTextAreaElement>,
  variable: TemplateVariable,
  currentValue: string,
  onChange: (value: string) => void
) => {
  if (!editorRef.current) return;

  const textarea = editorRef.current;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  
  const beforeCursor = currentValue.substring(0, start);
  const afterCursor = currentValue.substring(end);
  const newValue = beforeCursor + variable.key + afterCursor;
  
  onChange(newValue);

  // 设置新的光标位置
  setTimeout(() => {
    const newCursorPosition = start + variable.key.length;
    textarea.setSelectionRange(newCursorPosition, newCursorPosition);
    textarea.focus();
  }, 0);
};
