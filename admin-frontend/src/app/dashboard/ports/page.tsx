"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import PageHeader from "@/components/layout/PageHeader";
import { getPorts, deletePort } from "@/lib/api/ports";
import type { Port } from "@/lib/api/types";
import { toast } from "sonner";
import PortForm from "./components/PortForm";
import { usePageTranslation } from "@/lib/i18n/hooks";

export default function PortsPage() {
  const { tp, t } = usePageTranslation('ports');
  const [isOpen, setIsOpen] = useState(false);
  const [editingPort, setEditingPort] = useState<Port | null>(null);
  const [countryFilter, setCountryFilter] = useState<number | undefined>(undefined);
  const queryClient = useQueryClient();

  // 获取港口列表
  const { data: ports = [], isLoading, error, refetch } = useQuery<Port[]>({
    queryKey: ["ports", countryFilter],
    queryFn: () => getPorts({ country_id: countryFilter }),
  });

  // 删除港口的mutation
  const deleteMutation = useMutation({
    mutationFn: deletePort,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ports"] });
      toast.success(tp('messages.delete_success'));
    },
    onError: (error: any) => {
      toast.error(`${tp('messages.delete_error')}: ${error.response?.data?.detail || error.message}`);
    },
  });

  // 处理添加/编辑模态窗口打开
  const handleAdd = () => {
    setEditingPort(null);
    setIsOpen(true);
  };

  // 处理编辑
  const handleEdit = (port: Port) => {
    setEditingPort(port);
    setIsOpen(true);
  };

  // 处理删除
  const handleDelete = (port: Port) => {
    deleteMutation.mutate(port.id);
  };

  // 添加/编辑成功处理
  const handleSuccess = () => {
    setIsOpen(false);
    refetch();
    toast.success(editingPort ? tp('messages.update_success') : tp('messages.add_success'));
  };

  if (error) {
    return <div className="p-6">{tp('messages.load_error')}: {JSON.stringify(error)}</div>;
  }

  return (
    <div>
      <PageHeader
        title={tp('page_header.title')}
        description={tp('page_header.description')}
        actions={
          <Button onClick={handleAdd}>{tp('actions.add_port')}</Button>
        }
      />

      {isLoading ? (
        <div className="flex justify-center py-8">{tp('messages.loading')}</div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tp('table_headers.id')}</TableHead>
                <TableHead>{tp('table_headers.port_name')}</TableHead>
                <TableHead>{tp('table_headers.country')}</TableHead>
                <TableHead>{tp('table_headers.location')}</TableHead>
                <TableHead>{tp('table_headers.status')}</TableHead>
                <TableHead>{tp('table_headers.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ports && ports.length > 0 ? (
                ports.map((port) => (
                  <TableRow key={port.id}>
                    <TableCell>{port.id}</TableCell>
                    <TableCell>{port.name}</TableCell>
                    <TableCell>{port.country?.name || tp('messages.country_fallback', { countryId: port.country_id })}</TableCell>
                    <TableCell>{port.location || "-"}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          port.status
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {port.status ? tp('status.enabled') : tp('status.disabled')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(port)}
                        >
                          {tp('actions.edit')}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              disabled={deleteMutation.isPending}
                            >
                              {tp('actions.delete')}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{tp('dialogs.delete_confirm_title')}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {tp('dialogs.delete_confirm_description', { portName: port.name })}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{tp('dialogs.cancel')}</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(port)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                {tp('dialogs.delete')}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    {tp('messages.no_data')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <PortForm
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        port={editingPort}
        onSuccess={handleSuccess}
      />
    </div>
  );
} 