/**
 * Contact Person Storage Utilities
 * 担当者信息的本地存储管理工具
 */

const STORAGE_KEY = 'cruise_system_contact_persons';

export interface ContactPerson {
  id: string;
  name: string;
}

/**
 * 获取所有担当者列表
 */
export function getContactPersons(): ContactPerson[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load contact persons from localStorage:', error);
  }

  // 如果没有存储数据，返回默认列表
  return getDefaultContactPersons();
}

/**
 * 获取默认担当者列表
 */
export function getDefaultContactPersons(): ContactPerson[] {
  return [
    { id: '1', name: '担当：Ms.トウ 080-6259-5888' },
    { id: '2', name: '担当：Mr.佐藤 090-1234-5678' },
    { id: '3', name: '担当：Ms.田中 080-9876-5432' },
  ];
}

/**
 * 保存担当者列表到 localStorage
 */
export function saveContactPersons(contacts: ContactPerson[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
    return true;
  } catch (error) {
    console.error('Failed to save contact persons to localStorage:', error);
    return false;
  }
}

/**
 * 添加新担当者
 */
export function addContactPerson(name: string): ContactPerson | null {
  try {
    const contacts = getContactPersons();
    const newContact: ContactPerson = {
      id: Date.now().toString(),
      name: name.trim(),
    };
    contacts.push(newContact);
    saveContactPersons(contacts);
    return newContact;
  } catch (error) {
    console.error('Failed to add contact person:', error);
    return null;
  }
}

/**
 * 更新担当者信息
 */
export function updateContactPerson(id: string, name: string): boolean {
  try {
    const contacts = getContactPersons();
    const index = contacts.findIndex(c => c.id === id);
    if (index === -1) {
      return false;
    }
    contacts[index].name = name.trim();
    return saveContactPersons(contacts);
  } catch (error) {
    console.error('Failed to update contact person:', error);
    return false;
  }
}

/**
 * 删除担当者
 */
export function deleteContactPerson(id: string): boolean {
  try {
    const contacts = getContactPersons();
    const filtered = contacts.filter(c => c.id !== id);
    return saveContactPersons(filtered);
  } catch (error) {
    console.error('Failed to delete contact person:', error);
    return false;
  }
}

/**
 * 重置为默认列表
 */
export function resetToDefaultContactPersons(): boolean {
  return saveContactPersons(getDefaultContactPersons());
}