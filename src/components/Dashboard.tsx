import React from 'react';
import type { Customer } from '../types';
import { Users, CheckCircle, Clock, ShoppingBag } from 'lucide-react';

interface DashboardProps {
  customers: Customer[];
}

export const Dashboard: React.FC<DashboardProps> = ({ customers }) => {
  const totalCustomers = customers.length;
  
  // Calculate order statistics
  const totalOrders = customers.reduce((sum, c) => sum + c.orders.length, 0);
  const deliveredOrders = customers.reduce(
    (sum, c) => sum + c.orders.filter((o) => o.status === 'Delivered').length,
    0
  );
  const activeOrders = customers.reduce(
    (sum, c) =>
      sum +
      c.orders.filter((o) => o.status === 'Pending' || o.status === 'Shipped')
        .length,
    0
  );

  const stats = [
    {
      icon: Users,
      label: 'Total Customers',
      value: totalCustomers,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: ShoppingBag,
      label: 'Total Orders',
      value: totalOrders,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      icon: Clock,
      label: 'Active Orders',
      value: activeOrders,
      color: 'bg-yellow-50 text-yellow-600',
    },
    {
      icon: CheckCircle,
      label: 'Delivered',
      value: deliveredOrders,
      color: 'bg-green-50 text-green-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <div key={idx} className={`${stat.color} rounded-lg p-6 flex items-start gap-4`}>
            <Icon size={24} className="mt-1" />
            <div>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-sm font-medium opacity-75">{stat.label}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
