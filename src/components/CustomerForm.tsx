import React, { useState, useEffect } from 'react';
import type { Customer, Order } from '../types';
import { DIVISIONS, STATUSES } from '../types';
import { X, Plus, Trash2 } from 'lucide-react';

interface CustomerFormProps {
  onAdd: (customer: Omit<Customer, 'id' | 'createdAt'>) => void;
  isOpen: boolean;
  onClose: () => void;
  initialData?: Customer | null;
}

export const CustomerForm: React.FC<CustomerFormProps> = ({
  onAdd,
  isOpen,
  onClose,
  initialData,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    fb: '',
    city: '',
    division: '',
    orders: [] as Order[],
  });

  const [currentOrder, setCurrentOrder] = useState({
    product: '',
    status: 'Interested' as const,
    followup: '',
    notes: '',
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        phone: initialData.phone,
        email: initialData.email || '',
        fb: initialData.fb || '',
        city: initialData.city || '',
        division: initialData.division || '',
        orders: initialData.orders || [],
      });
    } else {
      setFormData({
        name: '',
        phone: '',
        email: '',
        fb: '',
        city: '',
        division: '',
        orders: [],
      });
    }
    setCurrentOrder({
      product: '',
      status: 'Interested',
      followup: '',
      notes: '',
    });
    setError('');
  }, [initialData, isOpen]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleOrderChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setCurrentOrder((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const addOrder = () => {
    if (!currentOrder.product.trim()) {
      setError('Product name is required');
      return;
    }

    const newOrder: Order = {
      ...currentOrder,
      id: Math.random().toString(36).substr(2, 9),
      product: currentOrder.product.trim(),
      notes: currentOrder.notes.trim(),
      added: new Date().toISOString().split('T')[0],
    };

    setFormData((prev) => ({
      ...prev,
      orders: [...prev.orders, newOrder],
    }));

    setCurrentOrder({
      product: '',
      status: 'Interested',
      followup: '',
      notes: '',
    });
    setError('');
  };

  const removeOrder = (orderId: string) => {
    setFormData((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== orderId),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError('Full name is required');
      return;
    }

    if (!formData.phone.trim()) {
      setError('Phone number is required');
      return;
    }

    if (formData.orders.length === 0) {
      setError('Add at least one order/product');
      return;
    }

    onAdd({
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      fb: formData.fb.trim(),
      city: formData.city.trim(),
      division: formData.division,
      orders: formData.orders,
    });

    setFormData({
      name: '',
      phone: '',
      email: '',
      fb: '',
      city: '',
      division: '',
      orders: [],
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {initialData ? 'Edit Customer' : 'Add New Customer'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Customer Info Section */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-4">Customer Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="field">
                <label className="field-label">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Rahim Hossain"
                  className="field-input"
                  required
                />
              </div>

              {/* Phone */}
              <div className="field">
                <label className="field-label">Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="01711000001"
                  className="field-input"
                  required
                />
              </div>

              {/* Email */}
              <div className="field">
                <label className="field-label">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="email@gmail.com"
                  className="field-input"
                />
              </div>

              {/* Facebook */}
              <div className="field">
                <label className="field-label">Facebook Profile Link</label>
                <input
                  type="url"
                  name="fb"
                  value={formData.fb}
                  onChange={handleChange}
                  placeholder="facebook.com/username"
                  className="field-input"
                />
              </div>

              {/* City */}
              <div className="field">
                <label className="field-label">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Dhaka"
                  className="field-input"
                />
              </div>

              {/* Division */}
              <div className="field">
                <label className="field-label">Division</label>
                <select
                  name="division"
                  value={formData.division}
                  onChange={handleChange}
                  className="field-input"
                >
                  <option value="">Select Division</option>
                  {DIVISIONS.map((div) => (
                    <option key={div} value={div}>
                      {div}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Orders Section */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-4">Orders/Products</h3>

            {/* Add Order Form */}
            <div className="space-y-3 mb-4 bg-white p-4 rounded border border-blue-100">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Product */}
                <div className="field">
                  <label className="field-label">Product / Interest *</label>
                  <input
                    type="text"
                    name="product"
                    value={currentOrder.product}
                    onChange={handleOrderChange}
                    placeholder="e.g. Saree, Panjabi"
                    className="field-input"
                  />
                </div>

                {/* Status */}
                <div className="field">
                  <label className="field-label">Status *</label>
                  <select
                    name="status"
                    value={currentOrder.status}
                    onChange={handleOrderChange}
                    className="field-input"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Follow-up Date */}
                <div className="field">
                  <label className="field-label">Follow-up Date</label>
                  <input
                    type="date"
                    name="followup"
                    value={currentOrder.followup}
                    onChange={handleOrderChange}
                    className="field-input"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="field">
                <label className="field-label">Notes</label>
                <textarea
                  name="notes"
                  value={currentOrder.notes}
                  onChange={handleOrderChange}
                  placeholder="Notes about this order..."
                  className="field-input resize-none"
                  rows={2}
                />
              </div>

              <button
                type="button"
                onClick={addOrder}
                className="btn btn-primary w-full"
              >
                <Plus size={16} />
                Add Order
              </button>
            </div>

            {/* Orders List */}
            {formData.orders.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-700">Added Orders ({formData.orders.length})</h4>
                {formData.orders.map((order, idx) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between bg-white p-3 rounded border border-gray-200"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-sm text-gray-900">
                        {idx + 1}. {order.product}
                      </div>
                      <div className="text-xs text-gray-500">
                        Status: {order.status} | Added: {order.added}
                      </div>
                      {order.notes && (
                        <div className="text-xs text-gray-600 mt-1">Note: {order.notes}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeOrder(order.id)}
                      className="ml-2 p-1 hover:bg-red-50 text-red-600 rounded transition"
                      title="Delete order"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <div className="text-sm text-red-600 font-medium">{error}</div>}

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              <Plus size={16} />
              {initialData ? 'Save Changes' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
