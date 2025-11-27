'use client';

import { useState, useEffect } from 'react';
import { usePageTranslation } from '@/lib/i18n/hooks';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Search, MapPin, Loader2, User } from 'lucide-react';
import { getPorts } from '@/lib/api/ports';
import type { Port } from '@/lib/api/types';
import { toast } from 'sonner';
import { getContactPersons } from '@/lib/utils/contact-persons-storage';

interface PortSelectorProps {
  selectedPort?: Port | null;
  onPortChange: (port: Port | null, deliveryAddress: string, deliveryRecipient: string, contactPerson: string) => void;
  disabled?: boolean;
  className?: string;
}

export function PortSelector({
  selectedPort,
  onPortChange,
  disabled = false,
  className = ''
}: PortSelectorProps) {
  const { tp } = usePageTranslation('cruise-orders');
  const [ports, setPorts] = useState<Port[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customAddress, setCustomAddress] = useState('');
  const [customRecipient, setCustomRecipient] = useState('');
  const [hasCustomAddress, setHasCustomAddress] = useState(false); // 标记是否已确认自定义地址

  // 担当者相关state
  const [contactPersons, setContactPersons] = useState<{id: string, name: string}[]>([]);
  const [selectedContact, setSelectedContact] = useState<string>('');
  const [isCustomContact, setIsCustomContact] = useState(false);
  const [customContact, setCustomContact] = useState('');
  const [hasCustomContact, setHasCustomContact] = useState(false); // 标记是否已确认自定义担当者

  // 加载港口列表
  useEffect(() => {
    const loadPorts = async () => {
      setLoading(true);
      try {
        const portsData = await getPorts({ limit: 100 }); // 获取更多港口
        setPorts(portsData || []);
      } catch (error: any) {
        console.error('Failed to load ports:', error);
        toast.error('Failed to load ports'); // 直接使用字符串，避免依赖tp
      } finally {
        setLoading(false);
      }
    };

    loadPorts();
  }, []); // 移除tp依赖，只在组件挂载时加载一次

  // 加载担当者列表
  useEffect(() => {
    const contacts = getContactPersons();
    setContactPersons(contacts);
    // 设置默认担当者
    if (contacts.length > 0) {
      setSelectedContact(contacts[0].id);
    }
  }, []);

  // 过滤港口列表
  const filteredPorts = ports.filter(port =>
    port.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    port.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    port.country?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 生成配送地址
  const generateDeliveryAddress = (port: Port): string => {
    const parts = [];

    if (port.country?.name) {
      parts.push(port.country.name);
    }

    if (port.location) {
      parts.push(port.location);
    }

    parts.push(port.name);

    return parts.join(' ');
  };

  // 获取当前担当者名称
  const getCurrentContactName = (): string => {
    if (isCustomContact) {
      return customContact;
    }
    if (hasCustomContact) {
      return customContact;
    }
    const contact = contactPersons.find(c => c.id === selectedContact);
    return contact ? contact.name : (contactPersons[0]?.name || '');
  };

  // 处理港口选择
  const handlePortSelect = (portId: string) => {
    const contactName = getCurrentContactName();

    if (portId === 'default') {
      setIsCustomMode(false);
      setHasCustomAddress(false);
      onPortChange(null, '神奈川県横浜市中区海岸通り1-1-4', '株式会社松武', contactName);
      setIsOpen(false);
      return;
    }

    if (portId === 'custom') {
      setIsCustomMode(true);
      setIsOpen(false);
      return;
    }

    const port = ports.find(p => p.id.toString() === portId);
    if (port) {
      setIsCustomMode(false);
      setHasCustomAddress(false);
      const deliveryAddress = generateDeliveryAddress(port);
      const deliveryRecipient = port.name; // 方案A：港口名称自动填充到H10
      onPortChange(port, deliveryAddress, deliveryRecipient, contactName);
    }
    setIsOpen(false);
  };

  // 处理自定义地址确认
  const handleCustomAddressConfirm = () => {
    if (customAddress.trim()) {
      // 方案B：用户输入地址和接收方名称
      const contactName = getCurrentContactName();
      onPortChange(null, customAddress.trim(), customRecipient.trim(), contactName);
      setIsCustomMode(false); // 关闭自定义模式
      setHasCustomAddress(true); // 标记为已确认自定义地址
    }
  };

  // 处理担当者选择
  const handleContactSelect = (contactId: string) => {
    if (contactId === 'custom') {
      setIsCustomContact(true);
      setHasCustomContact(false); // 重置已确认状态
      setSelectedContact('');
      return;
    }

    setIsCustomContact(false);
    setHasCustomContact(false); // 重置已确认状态
    setSelectedContact(contactId);

    // 立即触发回调更新
    const contact = contactPersons.find(c => c.id === contactId);
    if (contact && !isCustomMode) {
      // 重新触发当前配送信息的回调，更新担当者
      if (selectedPort) {
        const deliveryAddress = generateDeliveryAddress(selectedPort);
        const deliveryRecipient = selectedPort.name;
        onPortChange(selectedPort, deliveryAddress, deliveryRecipient, contact.name);
      } else {
        onPortChange(null, '神奈川県横浜市中区海岸通り1-1-4', '株式会社松武', contact.name);
      }
    }
  };

  // 处理自定义担当者输入变化（仅更新state，不触发回调）
  const handleCustomContactChange = (value: string) => {
    setCustomContact(value);
  };

  // 处理自定义担当者确认
  const handleCustomContactConfirm = () => {
    if (customContact.trim()) {
      setIsCustomContact(false);
      setHasCustomContact(true); // 标记为已确认自定义担当者
      // 触发回调更新
      if (selectedPort) {
        const deliveryAddress = generateDeliveryAddress(selectedPort);
        const deliveryRecipient = selectedPort.name;
        onPortChange(selectedPort, deliveryAddress, deliveryRecipient, customContact.trim());
      } else if (hasCustomAddress) {
        onPortChange(null, customAddress, customRecipient, customContact.trim());
      } else {
        onPortChange(null, '神奈川県横浜市中区海岸通り1-1-4', '株式会社松武', customContact.trim());
      }
    }
  };

  // 处理自定义担当者取消
  const handleCustomContactCancel = () => {
    setIsCustomContact(false);
    setCustomContact('');
    // 如果之前已确认过自定义担当者，保持hasCustomContact为true，否则恢复到第一个担当者
    if (!hasCustomContact && contactPersons.length > 0) {
      setSelectedContact(contactPersons[0].id);
      const contactName = contactPersons[0].name;
      // 触发回调更新
      if (selectedPort) {
        const deliveryAddress = generateDeliveryAddress(selectedPort);
        const deliveryRecipient = selectedPort.name;
        onPortChange(selectedPort, deliveryAddress, deliveryRecipient, contactName);
      } else if (hasCustomAddress) {
        onPortChange(null, customAddress, customRecipient, contactName);
      } else {
        onPortChange(null, '神奈川県横浜市中区海岸通り1-1-4', '株式会社松武', contactName);
      }
    }
  };

  // 处理自定义地址取消
  const handleCustomAddressCancel = () => {
    setIsCustomMode(false);
    setCustomAddress('');
    setCustomRecipient('');
    // 如果之前没有确认过自定义地址，恢复到默认
    if (!hasCustomAddress) {
      const contactName = getCurrentContactName();
      onPortChange(null, '神奈川県横浜市中区海岸通り1-1-4', '株式会社松武', contactName);
    }
  };

  // 获取显示值
  const getDisplayValue = () => {
    if (isCustomMode) {
      return 'custom';
    }
    if (hasCustomAddress) {
      return 'custom'; // 已确认自定义地址，显示为custom
    }
    if (!selectedPort) {
      return 'default';
    }
    return selectedPort.id.toString();
  };

  // 获取显示文本
  const getDisplayText = () => {
    if (isCustomMode) {
      return tp('port_selector.custom_address');
    }
    if (hasCustomAddress) {
      return tp('port_selector.custom_address'); // 已确认自定义地址
    }
    if (!selectedPort) {
      return tp('port_selector.default_port');
    }
    return `${selectedPort.name}${selectedPort.location ? ` (${selectedPort.location})` : ''}`;
  };

  return (
    <Card className={`${className}`}>
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-blue-500" />
            <Label className="text-sm font-medium">
              {tp('port_selector.title')}
            </Label>
          </div>

          <Select
            disabled={disabled || loading}
            value={getDisplayValue()}
            onValueChange={handlePortSelect}
            open={isOpen}
            onOpenChange={setIsOpen}
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{tp('port_selector.loading')}</span>
                  </div>
                ) : (
                  getDisplayText()
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {/* 搜索框 */}
              <div className="p-2 border-b">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={tp('port_selector.search_placeholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>

              {/* 默认选项 */}
              <SelectItem value="default">
                <div className="flex flex-col">
                  <span className="font-medium">{tp('port_selector.default_port')}</span>
                  <span className="text-xs text-gray-500">
                    {tp('port_selector.default_address')}
                  </span>
                </div>
              </SelectItem>

              {/* 自定义地址选项 */}
              <SelectItem value="custom">
                <div className="flex flex-col">
                  <span className="font-medium">{tp('port_selector.custom_input')}</span>
                  <span className="text-xs text-gray-500">
                    {tp('port_selector.custom_input_description')}
                  </span>
                </div>
              </SelectItem>

              {/* 港口列表 */}
              {filteredPorts.length > 0 ? (
                filteredPorts.map((port) => (
                  <SelectItem key={port.id} value={port.id.toString()}>
                    <div className="flex flex-col">
                      <span className="font-medium">{port.name}</span>
                      <span className="text-xs text-gray-500">
                        {port.country?.name}
                        {port.location && ` - ${port.location}`}
                      </span>
                    </div>
                  </SelectItem>
                ))
              ) : searchTerm ? (
                <div className="p-4 text-center text-gray-500 text-sm">
                  {tp('port_selector.no_results')}
                </div>
              ) : null}
            </SelectContent>
          </Select>

          {/* 自定义地址输入框 */}
          {isCustomMode && (
            <div className="space-y-3 border-t pt-3">
              <div>
                <Label className="text-sm font-medium">
                  {tp('port_selector.custom_address_input')}
                </Label>
                <Textarea
                  value={customAddress}
                  onChange={(e) => setCustomAddress(e.target.value)}
                  placeholder={tp('port_selector.custom_address_placeholder')}
                  className="min-h-[80px] mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-medium">
                  {tp('port_selector.recipient_name')}
                </Label>
                <Input
                  value={customRecipient}
                  onChange={(e) => setCustomRecipient(e.target.value)}
                  placeholder={tp('port_selector.recipient_placeholder')}
                  className="mt-1"
                />
              </div>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  onClick={handleCustomAddressConfirm}
                  disabled={!customAddress.trim()}
                >
                  {tp('port_selector.confirm')}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCustomAddressCancel}
                >
                  {tp('port_selector.cancel')}
                </Button>
              </div>
            </div>
          )}

          {/* 担当者选择 */}
          <div className="border-t pt-3 space-y-2">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-green-500" />
              <Label className="text-sm font-medium">
                {tp('port_selector.contact_person_title')}
              </Label>
            </div>

            <Select
              disabled={disabled}
              value={isCustomContact ? 'custom' : (hasCustomContact ? 'custom' : selectedContact)}
              onValueChange={handleContactSelect}
            >
              <SelectTrigger className="w-full">
                <SelectValue>
                  {isCustomContact
                    ? tp('port_selector.custom_contact_input')
                    : hasCustomContact
                      ? customContact
                      : contactPersons.find(c => c.id === selectedContact)?.name || tp('port_selector.default_contact')
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {contactPersons.map((contact) => (
                  <SelectItem key={contact.id} value={contact.id}>
                    {contact.name}
                  </SelectItem>
                ))}
                <SelectItem value="custom">
                  {tp('port_selector.custom_contact_input')}
                </SelectItem>
              </SelectContent>
            </Select>

            {/* 自定义担当者输入 */}
            {isCustomContact && (
              <div className="space-y-2 mt-2">
                <Input
                  value={customContact}
                  onChange={(e) => handleCustomContactChange(e.target.value)}
                  placeholder={tp('port_selector.contact_placeholder')}
                />
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={handleCustomContactConfirm}
                    disabled={!customContact.trim()}
                  >
                    {tp('port_selector.confirm')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCustomContactCancel}
                  >
                    {tp('port_selector.cancel')}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* 当前选择的配送地址预览 */}
          {(selectedPort || (!isCustomMode && customAddress)) && (
            <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
              <span className="font-medium">{tp('port_selector.delivery_address')}:</span>
              <br />
              {selectedPort ? generateDeliveryAddress(selectedPort) : customAddress}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}