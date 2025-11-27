"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/layout/PageHeader";
import { getShips } from "@/lib/api/ships";
import type { Ship } from "@/lib/api/types";
import { toast } from "sonner";
import ShipForm from "./components/ShipForm";
import { usePageTranslation } from "@/lib/i18n/hooks";

export default function ShipsPage() {
  const { tp, t } = usePageTranslation('ships');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingShip, setEditingShip] = useState<Ship | null>(null);
  const [companyFilter, setCompanyFilter] = useState<number | undefined>(undefined);

  // 获取船舶列表
  const { data: ships, isLoading, error, refetch } = useQuery<Ship[]>({
    queryKey: ["ships", companyFilter],
    queryFn: () => getShips({ company_id: companyFilter }),
  });

  // 处理添加/编辑模态窗口打开
  const handleAdd = () => {
    setEditingShip(null);
    setIsAddModalOpen(true);
  };

  // 处理编辑
  const handleEdit = (ship: Ship) => {
    setEditingShip(ship);
    setIsAddModalOpen(true);
  };

  // 添加/编辑成功处理
  const handleSuccess = () => {
    setIsAddModalOpen(false);
    refetch();
    toast.success(editingShip ? tp('messages.update_success') : tp('messages.add_success'));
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
          <Button onClick={handleAdd}>{tp('actions.add_ship')}</Button>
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
                <TableHead>{tp('table_headers.ship_name')}</TableHead>
                <TableHead>{tp('table_headers.company')}</TableHead>
                <TableHead>{tp('table_headers.ship_type')}</TableHead>
                <TableHead>{tp('table_headers.capacity')}</TableHead>
                <TableHead>{tp('table_headers.status')}</TableHead>
                <TableHead>{tp('table_headers.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ships && ships.length > 0 ? (
                ships.map((ship) => (
                  <TableRow key={ship.id}>
                    <TableCell>{ship.id}</TableCell>
                    <TableCell>{ship.name}</TableCell>
                    <TableCell>{ship.company?.name || tp('messages.company_fallback', { companyId: ship.company_id })}</TableCell>
                    <TableCell>{ship.ship_type || "-"}</TableCell>
                    <TableCell>{ship.capacity}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          ship.status
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {ship.status ? tp('status.enabled') : tp('status.disabled')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(ship)}
                        >
                          {tp('actions.edit')}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    {tp('messages.no_data')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <ShipForm
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        ship={editingShip}
        onSuccess={handleSuccess}
      />
    </div>
  );
} 