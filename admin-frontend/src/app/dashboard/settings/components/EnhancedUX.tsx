"use client";

import React, { useEffect, useCallback } from 'react';
import { toast } from 'sonner';

interface KeyboardShortcut {
  key: string;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  action: () => void;
  description: string;
}

interface EnhancedUXProps {
  onSave?: () => void;
  onPreview?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onCopy?: () => void;
  onPaste?: () => void;
  onSelectAll?: () => void;
  onFind?: () => void;
  onHelp?: () => void;
  children: React.ReactNode;
}

// 键盘快捷键配置
const createShortcuts = (props: EnhancedUXProps): KeyboardShortcut[] => [
  {
    key: 's',
    ctrlKey: true,
    action: () => {
      props.onSave?.();
      toast.success('快捷键：保存模板 (Ctrl+S)');
    },
    description: '保存模板'
  },
  {
    key: 'p',
    ctrlKey: true,
    action: () => {
      props.onPreview?.();
      toast.success('快捷键：预览模板 (Ctrl+P)');
    },
    description: '预览模板'
  },
  {
    key: 'z',
    ctrlKey: true,
    action: () => {
      props.onUndo?.();
      toast.success('快捷键：撤销 (Ctrl+Z)');
    },
    description: '撤销'
  },
  {
    key: 'y',
    ctrlKey: true,
    action: () => {
      props.onRedo?.();
      toast.success('快捷键：重做 (Ctrl+Y)');
    },
    description: '重做'
  },
  {
    key: 'z',
    ctrlKey: true,
    shiftKey: true,
    action: () => {
      props.onRedo?.();
      toast.success('快捷键：重做 (Ctrl+Shift+Z)');
    },
    description: '重做'
  },
  {
    key: 'c',
    ctrlKey: true,
    action: () => {
      props.onCopy?.();
    },
    description: '复制'
  },
  {
    key: 'v',
    ctrlKey: true,
    action: () => {
      props.onPaste?.();
    },
    description: '粘贴'
  },
  {
    key: 'a',
    ctrlKey: true,
    action: () => {
      props.onSelectAll?.();
    },
    description: '全选'
  },
  {
    key: 'f',
    ctrlKey: true,
    action: () => {
      props.onFind?.();
      toast.success('快捷键：查找 (Ctrl+F)');
    },
    description: '查找'
  },
  {
    key: 'F1',
    action: () => {
      props.onHelp?.();
      toast.success('快捷键：帮助 (F1)');
    },
    description: '帮助'
  }
];

export default function EnhancedUX(props: EnhancedUXProps) {
  const shortcuts = createShortcuts(props);

  // 键盘事件处理
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // 检查是否在输入框中
    const target = event.target as HTMLElement;
    const isInputElement = target.tagName === 'INPUT' || 
                          target.tagName === 'TEXTAREA' || 
                          target.contentEditable === 'true';

    for (const shortcut of shortcuts) {
      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
      const ctrlMatch = !!shortcut.ctrlKey === event.ctrlKey;
      const shiftMatch = !!shortcut.shiftKey === event.shiftKey;
      const altMatch = !!shortcut.altKey === event.altKey;

      if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
        // 对于某些快捷键，即使在输入框中也要执行
        const allowInInput = ['s', 'p', 'z', 'y'].includes(shortcut.key.toLowerCase()) && shortcut.ctrlKey;
        
        if (!isInputElement || allowInInput) {
          event.preventDefault();
          shortcut.action();
          break;
        }
      }
    }
  }, [shortcuts]);

  // 注册键盘事件
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // 显示快捷键提示
  const showShortcutHelp = useCallback(() => {
    const helpText = shortcuts
      .map(shortcut => {
        const keys = [];
        if (shortcut.ctrlKey) keys.push('Ctrl');
        if (shortcut.shiftKey) keys.push('Shift');
        if (shortcut.altKey) keys.push('Alt');
        keys.push(shortcut.key.toUpperCase());
        return `${keys.join('+')} - ${shortcut.description}`;
      })
      .join('\n');

    toast.info(`键盘快捷键：\n${helpText}`, {
      duration: 5000,
    });
  }, [shortcuts]);

  // 拖拽支持
  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    const data = event.dataTransfer.getData('text/plain');
    
    // 检查是否是变量数据
    if (data.startsWith('{{') && data.endsWith('}}')) {
      // 找到最近的文本输入框并插入变量
      const target = event.target as HTMLElement;
      const textArea = target.closest('textarea') || 
                      document.querySelector('textarea:focus') ||
                      document.querySelector('input:focus');
      
      if (textArea && (textArea as HTMLInputElement).setRangeText) {
        const input = textArea as HTMLInputElement;
        const start = input.selectionStart || 0;
        const end = input.selectionEnd || 0;
        
        input.setRangeText(data, start, end, 'end');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        
        toast.success(`已插入变量：${data}`);
      }
    }
  }, []);

  // 自动保存功能
  useEffect(() => {
    let autoSaveTimer: NodeJS.Timeout;
    
    const handleInput = () => {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(() => {
        // 这里可以实现自动保存草稿功能
        console.log('Auto-save triggered');
      }, 30000); // 30秒后自动保存
    };

    document.addEventListener('input', handleInput);
    
    return () => {
      clearTimeout(autoSaveTimer);
      document.removeEventListener('input', handleInput);
    };
  }, []);

  // 复制粘贴增强
  const enhancedCopy = useCallback(async () => {
    const selection = window.getSelection()?.toString();
    if (selection) {
      try {
        await navigator.clipboard.writeText(selection);
        toast.success('已复制到剪贴板');
      } catch (error) {
        toast.error('复制失败');
      }
    }
  }, []);

  const enhancedPaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      
      // 检查是否是变量格式
      const variableRegex = /\{\{[^}]+\}\}/g;
      const variables = text.match(variableRegex);
      
      if (variables && variables.length > 0) {
        toast.success(`检测到 ${variables.length} 个变量，已粘贴`);
      }
      
      // 触发粘贴事件
      document.execCommand('paste');
    } catch (error) {
      toast.error('粘贴失败');
    }
  }, []);

  // 提供增强的复制粘贴功能
  useEffect(() => {
    const handleCopy = (event: ClipboardEvent) => {
      const selection = window.getSelection()?.toString();
      if (selection && selection.includes('{{')) {
        enhancedCopy();
      }
    };

    const handlePaste = (event: ClipboardEvent) => {
      const clipboardData = event.clipboardData?.getData('text');
      if (clipboardData && clipboardData.includes('{{')) {
        enhancedPaste();
      }
    };

    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);

    return () => {
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
    };
  }, [enhancedCopy, enhancedPaste]);

  return (
    <div 
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="enhanced-ux-container"
    >
      {props.children}
      
      {/* 隐藏的快捷键帮助触发器 */}
      <div className="sr-only">
        <button onClick={showShortcutHelp} aria-label="显示快捷键帮助">
          快捷键帮助
        </button>
      </div>
      
      {/* 样式定义 */}
      <style jsx>{`
        .enhanced-ux-container {
          position: relative;
        }
        
        .enhanced-ux-container textarea,
        .enhanced-ux-container input {
          transition: all 0.2s ease;
        }
        
        .enhanced-ux-container textarea:focus,
        .enhanced-ux-container input:focus {
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.5);
          border-color: rgb(59, 130, 246);
        }
        
        .enhanced-ux-container .variable-highlight {
          background: linear-gradient(90deg, 
            rgba(59, 130, 246, 0.1) 0%, 
            rgba(59, 130, 246, 0.05) 100%);
        }
        
        .enhanced-ux-container [draggable="true"] {
          cursor: grab;
        }
        
        .enhanced-ux-container [draggable="true"]:active {
          cursor: grabbing;
        }
      `}</style>
    </div>
  );
}
