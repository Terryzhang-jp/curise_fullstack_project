'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { UserCircle, Plus, Edit2, Trash2, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { usePageTranslation } from '@/lib/i18n/hooks';
import {
  getContactPersons,
  addContactPerson,
  updateContactPerson,
  deleteContactPerson,
  resetToDefaultContactPersons,
  type ContactPerson,
} from '@/lib/utils/contact-persons-storage';

export default function ContactPersonManager() {
  const { tp } = usePageTranslation('settings');
  const [contacts, setContacts] = useState<ContactPerson[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [currentContact, setCurrentContact] = useState<ContactPerson | null>(null);
  const [contactName, setContactName] = useState('');

  // 加载担当者列表
  const loadContacts = () => {
    const loaded = getContactPersons();
    setContacts(loaded);
  };

  useEffect(() => {
    loadContacts();
  }, []);

  // 打开添加对话框
  const handleOpenAdd = () => {
    setContactName('');
    setShowAddDialog(true);
  };

  // 处理添加
  const handleAdd = () => {
    if (!contactName.trim()) {
      toast.error(tp('contact_management.name_required'));
      return;
    }

    const newContact = addContactPerson(contactName);
    if (newContact) {
      loadContacts();
      setShowAddDialog(false);
      setContactName('');
      toast.success(tp('contact_management.add_success'));
    } else {
      toast.error(tp('contact_management.add_failed'));
    }
  };

  // 打开编辑对话框
  const handleOpenEdit = (contact: ContactPerson) => {
    setCurrentContact(contact);
    setContactName(contact.name);
    setShowEditDialog(true);
  };

  // 处理编辑
  const handleEdit = () => {
    if (!currentContact) return;
    if (!contactName.trim()) {
      toast.error(tp('contact_management.name_required'));
      return;
    }

    const success = updateContactPerson(currentContact.id, contactName);
    if (success) {
      loadContacts();
      setShowEditDialog(false);
      setCurrentContact(null);
      setContactName('');
      toast.success(tp('contact_management.update_success'));
    } else {
      toast.error(tp('contact_management.update_failed'));
    }
  };

  // 打开删除对话框
  const handleOpenDelete = (contact: ContactPerson) => {
    setCurrentContact(contact);
    setShowDeleteDialog(true);
  };

  // 处理删除
  const handleDelete = () => {
    if (!currentContact) return;

    const success = deleteContactPerson(currentContact.id);
    if (success) {
      loadContacts();
      setShowDeleteDialog(false);
      setCurrentContact(null);
      toast.success(tp('contact_management.delete_success'));
    } else {
      toast.error(tp('contact_management.delete_failed'));
    }
  };

  // 处理重置
  const handleReset = () => {
    const success = resetToDefaultContactPersons();
    if (success) {
      loadContacts();
      setShowResetDialog(false);
      toast.success(tp('contact_management.reset_success'));
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <UserCircle className="h-5 w-5" />
                {tp('contact_management.title')}
              </CardTitle>
              <CardDescription>
                {tp('contact_management.description')}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowResetDialog(true)}
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                {tp('contact_management.reset_to_default')}
              </Button>
              <Button onClick={handleOpenAdd} size="sm">
                <Plus className="h-4 w-4 mr-1" />
                {tp('contact_management.add_contact')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {contacts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <UserCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>{tp('contact_management.no_contacts')}</p>
              <Button onClick={handleOpenAdd} variant="outline" className="mt-4">
                {tp('contact_management.create_first')}
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <UserCircle className="h-5 w-5 text-gray-400" />
                    <span className="font-medium">{contact.name}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEdit(contact)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenDelete(contact)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 添加对话框 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tp('contact_management.add_dialog_title')}</DialogTitle>
            <DialogDescription>
              {tp('contact_management.add_dialog_description')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{tp('contact_management.contact_name')}</Label>
              <Input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder={tp('contact_management.name_placeholder')}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              {tp('contact_management.cancel')}
            </Button>
            <Button onClick={handleAdd}>
              {tp('contact_management.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑对话框 */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tp('contact_management.edit_dialog_title')}</DialogTitle>
            <DialogDescription>
              {tp('contact_management.edit_dialog_description')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{tp('contact_management.contact_name')}</Label>
              <Input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder={tp('contact_management.name_placeholder')}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              {tp('contact_management.cancel')}
            </Button>
            <Button onClick={handleEdit}>
              {tp('contact_management.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认对话框 */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{tp('contact_management.delete_dialog_title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {tp('contact_management.delete_dialog_description')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tp('contact_management.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              {tp('contact_management.confirm_delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 重置确认对话框 */}
      <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{tp('contact_management.reset_to_default')}</AlertDialogTitle>
            <AlertDialogDescription>
              {tp('contact_management.reset_confirm')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tp('contact_management.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleReset}>
              {tp('contact_management.confirm_delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}