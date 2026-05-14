import React, { useState, useMemo } from 'react';
import type { Customer } from '../types';
import { STATUSES } from '../types';
import { Edit2, Trash2, Search, ChevronDown, ChevronUp } from 'lucide-react';

interface CustomerListProps {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (id: string) => void;
}

const STATUS_COLORS = {
  Delivered: 'badge-delivered',
  Pending: 'badge-pending',
  Shipped: 'badge-shipped',
  Interested: 'badge-interested',
};

export const CustomerList: React.FC<CustomerListProps> = ({
  customers,
  onEdit,
  onDelete,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [expandedCustomers, setExpandedCustomers] = useState<Set<string>>(new Set());

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesSearch =
        !searchQuery ||
        customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.phone.includes(searchQuery) ||
        customer.orders.some((o) =>
          o.product.toLowerCase().includes(searchQuery.toLowerCase())
        );

      const matchesStatus =
        !statusFilter ||
        customer.orders.some((o) => o.status === statusFilter);

      return matchesSearch && matchesStatus;
    });
  }, [customers, searchQuery, statusFilter]);

  const toggleExpanded = (customerId: string) => {
    const newExpanded = new Set(expandedCustomers);
    if (newExpanded.has(customerId)) {
      newExpanded.delete(customerId);
    } else {
      newExpanded.add(customerId);
    }
    setExpandedCustomers(newExpanded);
  };

  if (customers.length === 0) {
    return (
      <div className="card text-center py-12">
        <div className="text-gray-400 mb-4">
          <svg
            className="w-16 h-16 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M17 20h5v-2a3 3 0 00-5.856-1.487M15 10a3 3 0 11-6 0 3 3 0 016 0zM6 20h12a6 6 0 00-6-6 6 6 0 00-6 6z"
            />
          </svg>
        </div>
        <p className="text-gray-600">No customers yet. Add one to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filter */}
      <div className="flex gap-4 mb-6 flex-col sm:flex-row">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, phone or product..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="field-input w-full pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="field-input"
        >
          <option value="">All Status</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {/* Customer List */}
      <div className="space-y-3">
        {filteredCustomers.length === 0 ? (
          <div className="card text-center py-8 text-gray-500">
            No customers match your search criteria
          </div>
        ) : (
          filteredCustomers.map((customer) => {
            const isExpanded = expandedCustomers.has(customer.id);
            const totalOrders = customer.orders.length;
            const deliveredOrders = customer.orders.filter(
              (o) => o.status === 'Delivered'
            ).length;

            return (
              <div
                key={customer.id}
                className="card overflow-hidden border border-gray-200 hover:border-gray-300 transition"
              >
                {/* Customer Header */}
                <div
                  className="flex items-center justify-between p-4 hover:bg-gray-50 cursor-pointer transition"
                  onClick={() => toggleExpanded(customer.id)}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <button
                        className="text-gray-400 hover:text-gray-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpanded(customer.id);
                        }}
                      >
                        {isExpanded ? (
                          <ChevronUp size={18} />
                        ) : (
                          <ChevronDown size={18} />
                        )}
                      </button>
                      <div>
                        <h3 className="font-semibold text-gray-900">{customer.name}</h3>
                        <p className="text-sm text-gray-500">
                          {customer.phone} {customer.email && `• ${customer.email}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mr-4">
                    <div className="text-right text-sm">
                      <div className="font-semibold text-gray-900">{totalOrders}</div>
                      <div className="text-gray-500">Orders</div>
                    </div>
                    <div className="text-right text-sm">
                      <div className="font-semibold text-green-600">{deliveredOrders}</div>
                      <div className="text-gray-500">Delivered</div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div
                    className="flex gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => onEdit(customer)}
                      className="btn btn-sm hover:bg-blue-50"
                      title="Edit"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            'Are you sure you want to delete this customer and all their orders?'
                          )
                        ) {
                          onDelete(customer.id);
                        }
                      }}
                      className="btn btn-sm hover:bg-red-50 text-red-600"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Orders Details */}
                {isExpanded && customer.orders.length > 0 && (
                  <div className="border-t border-gray-200 bg-gray-50">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-200 bg-gray-100">
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">
                              Product
                            </th>
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">
                              Status
                            </th>
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">
                              Follow-up
                            </th>
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">
                              Added
                            </th>
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">
                              Notes
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {customer.orders.map((order) => (
                            <tr
                              key={order.id}
                              className="border-b border-gray-200 hover:bg-white transition"
                            >
                              <td className="py-3 px-4 text-gray-900">
                                {order.product}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`badge ${
                                    STATUS_COLORS[
                                      order.status as keyof typeof STATUS_COLORS
                                    ]
                                  }`}
                                >
                                  {order.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-gray-500 text-xs">
                                {order.followup || '—'}
                              </td>
                              <td className="py-3 px-4 text-gray-500 text-xs">
                                {order.added}
                              </td>
                              <td className="py-3 px-4 text-gray-600 text-xs max-w-xs truncate">
                                {order.notes || '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* No Orders Message */}
                {isExpanded && customer.orders.length === 0 && (
                  <div className="border-t border-gray-200 bg-gray-50 p-4 text-center text-gray-500">
                    No orders added yet
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

