"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import PageHeader from "@/components/layout/PageHeader";
import { getOrderById, OrderItem } from "@/lib/api/orders";
import { formatDateTime } from "@/lib/utils";
import { usePageTranslation } from "@/lib/i18n/hooks";

export default function OrderDetailPage() {
  const { tp } = usePageTranslation('order-details');
  const params = useParams();
  const router = useRouter();
  const orderId = Number(params.id);

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrderById(orderId),
  });

  const handleBack = () => {
    router.back();
  };

  if (isLoading) {
    return <div className="flex justify-center py-8">{tp('loading.loading')}</div>;
  }

  if (!order) {
    return <div className="flex justify-center py-8">{tp('loading.not_found')}</div>;
  }

  return (
    <div>
      <PageHeader
        title={`${tp('page_header.title')} - ${order.order_no}`}
        description={tp('page_header.description')}
        actions={
          <Button variant="outline" onClick={handleBack}>
            {tp('actions.back')}
          </Button>
        }
      />

      {/* 订单基本信息 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-4">{tp('sections.basic_info')}</h3>
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">{tp('fields.order_no')}</dt>
              <dd className="mt-1">{order.order_no}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">{tp('fields.status')}</dt>
              <dd className="mt-1">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    order.status === "fully_processed"
                      ? "bg-green-100 text-green-800"
                      : order.status === "partially_processed"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {order.status === "fully_processed"
                    ? tp('status_values.fully_processed')
                    : order.status === "partially_processed"
                    ? tp('status_values.partially_processed')
                    : tp('status_values.not_started')}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">{tp('fields.order_date')}</dt>
              <dd className="mt-1">{formatDateTime(order.order_date)}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">{tp('fields.delivery_date')}</dt>
              <dd className="mt-1">
                {order.delivery_date ? formatDateTime(order.delivery_date) : tp('empty_states.no_data')}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">{tp('fields.total_amount')}</dt>
              <dd className="mt-1">¥{order.total_amount.toFixed(2)}</dd>
            </div>
          </dl>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-4">{tp('sections.related_info')}</h3>
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">{tp('fields.ship')}</dt>
              <dd className="mt-1">{order.ship?.name || tp('empty_states.no_data')}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">{tp('fields.company')}</dt>
              <dd className="mt-1">{order.company?.name || tp('empty_states.no_data')}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">{tp('fields.port')}</dt>
              <dd className="mt-1">{order.port?.name || tp('empty_states.no_data')}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* 订单项目列表 */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium mb-4">{tp('sections.order_items')}</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{tp('fields.product_name')}</TableHead>
              <TableHead>{tp('fields.supplier')}</TableHead>
              <TableHead>{tp('fields.quantity')}</TableHead>
              <TableHead>{tp('fields.unit_price')}</TableHead>
              <TableHead>{tp('fields.total_price')}</TableHead>
              <TableHead>{tp('fields.status')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(order.items || []).length > 0 ? (
              (order.items || []).map((item: OrderItem) => (
                <TableRow key={item.id}>
                  <TableCell>{item.product.name}</TableCell>
                  <TableCell>{item.supplier.name}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>¥{item.unit_price.toFixed(2)}</TableCell>
                  <TableCell>¥{(item.quantity * item.unit_price).toFixed(2)}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.status === "processed"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {item.status === "processed" ? tp('status_values.processed') : tp('status_values.unprocessed')}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  {tp('empty_states.no_order_items')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
} 