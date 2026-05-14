import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Customer } from './types';
import { CustomerForm } from './components/CustomerForm';
import { CustomerList } from './components/CustomerList';
import { Dashboard } from './components/Dashboard';
import { ExportImport } from './components/ExportImport';
import { Plus, BarChart3, Download, LogOut } from 'lucide-react';
import { apiClient } from './api/client';
import { useAuth } from './context/AuthContext';

type TabType = 'crm' | 'add' | 'export';

function CRMApp() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('crm');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const hasHydrated = useRef(false);
  const navigate = useNavigate();
  const { token, logout } = useAuth();

  // Load customers from API on mount
  useEffect(() => {
    const loadCustomers = async () => {
      try {
        setIsLoading(true);
        if (token) {
          apiClient.setToken(token);
        }
        const response = await apiClient.get<Customer[]>('/customers');
        
        if (response.error) {
          setError(response.error);
          setCustomers([]);
        } else {
          setCustomers(response.data || []);
          setError('');
        }
      } catch (err) {
        console.error('Failed to load customers:', err);
        setError('Failed to load customers');
      } finally {
        setIsLoading(false);
        hasHydrated.current = true;
      }
    };

    loadCustomers();
  }, [token]);

  const handleAddCustomer = async (customerData: Omit<Customer, 'id' | 'createdAt'>) => {
    try {
      setError('');
      
      if (editingCustomer) {
        // Update existing customer
        const response = await apiClient.put<Customer>(
          `/customers/${editingCustomer.id}`,
          customerData
        );

        if (response.error) {
          setError(response.error);
          return;
        }

        setCustomers((prev) =>
          prev.map((c) =>
            c.id === editingCustomer.id
              ? { ...c, ...customerData }
              : c
          )
        );
        setEditingCustomer(null);
      } else {
        // Add new customer
        const response = await apiClient.post<Customer>('/customers', customerData);

        if (response.error) {
          setError(response.error);
          return;
        }

        setCustomers((prev) => [response.data || { ...customerData, id: '', createdAt: '' }, ...prev]);
      }
      
      setIsFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save customer');
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) {
      return;
    }

    try {
      setError('');
      const response = await apiClient.delete(`/customers/${id}`);

      if (response.error) {
        setError(response.error);
        return;
      }

      setCustomers((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete customer');
    }
  };

  const handleImport = async (importedCustomers: Customer[]) => {
    try {
      setError('');
      const response = await apiClient.post('/customers/batch/import', {
        customers: importedCustomers,
      });

      if (response.error) {
        setError(response.error);
        return;
      }

      // Reload customers from API
      const listResponse = await apiClient.get<Customer[]>('/customers');
      if (listResponse.data) {
        setCustomers(listResponse.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import customers');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!hasHydrated.current) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-facebook text-white p-2 rounded-lg">
                <BarChart3 size={24} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Customer CRM</h1>
                <p className="text-sm text-gray-600">Manage and track your customers efficiently</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setEditingCustomer(null);
                  setIsFormOpen(true);
                }}
                className="btn btn-primary"
              >
                <Plus size={18} />
                Add Customer
              </button>
              <button
                onClick={handleLogout}
                className="btn hover:bg-red-50 text-red-600 flex items-center gap-2"
                title="Logout"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border-b border-red-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="text-sm text-red-700">{error}</div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-8 overflow-x-auto" role="tablist">
            {[
              { id: 'crm', label: 'CRM', icon: BarChart3 },
              { id: 'add', label: 'Quick Add', icon: Plus },
              { id: 'export', label: 'Import/Export', icon: Download },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as TabType)}
                className={`tab-btn ${activeTab === id ? 'tab-btn-active' : ''}`}
                role="tab"
                aria-selected={activeTab === id}
              >
                <div className="flex items-center gap-2">
                  <Icon size={18} />
                  {label}
                </div>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="text-gray-600">Loading customers...</div>
          </div>
        ) : (
          <>
            {/* CRM Tab */}
            {activeTab === 'crm' && (
              <div className="space-y-6">
                <Dashboard customers={customers} />
                <CustomerList
                  customers={customers}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </div>
            )}

            {/* Quick Add Tab */}
            {activeTab === 'add' && (
              <div className="max-w-2xl">
                <div className="card">
                  <h2 className="text-2xl font-bold mb-6 text-gray-900">Add New Customer</h2>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const name = (document.getElementById('quick-name') as HTMLInputElement).value;
                    const phone = (document.getElementById('quick-phone') as HTMLInputElement).value;
                    const email = (document.getElementById('quick-email') as HTMLInputElement).value;
                    const product = (document.getElementById('quick-product') as HTMLInputElement).value;
                    const city = (document.getElementById('quick-city') as HTMLInputElement).value;
                    const statusEl = (document.getElementById('quick-status') as HTMLSelectElement);
                    const followup = (document.getElementById('quick-followup') as HTMLInputElement).value;
                    const notes = (document.getElementById('quick-notes') as HTMLTextAreaElement).value;

                    if (!name.trim() || !phone.trim() || !product.trim()) {
                      alert('Name, phone, and product are required');
                      return;
                    }

                    handleAddCustomer({
                      name: name.trim(),
                      phone: phone.trim(),
                      email: email.trim() || undefined,
                      city: city.trim() || undefined,
                      orders: [{
                        id: Math.random().toString(36).substr(2, 9),
                        product: product.trim(),
                        status: (statusEl.value as any) || 'Interested',
                        followup: followup || undefined,
                        notes: notes.trim() || undefined,
                        added: new Date().toISOString().split('T')[0],
                      }],
                    });

                    // Clear form
                    ['quick-name', 'quick-phone', 'quick-email', 'quick-product', 'quick-city', 'quick-followup', 'quick-notes'].forEach(
                      (id) => {
                        const el = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement;
                        if (el) el.value = '';
                      }
                    );
                    statusEl.value = 'Interested';
                    setActiveTab('crm');
                  }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Name */}
                      <div className="field">
                        <label className="field-label">Full Name *</label>
                        <input
                          type="text"
                          id="quick-name"
                          placeholder="e.g. Rahim Hossain"
                          className="field-input"
                        />
                      </div>

                      {/* Phone */}
                      <div className="field">
                        <label className="field-label">Phone *</label>
                        <input
                          type="tel"
                          id="quick-phone"
                          placeholder="01711000001"
                          className="field-input"
                        />
                      </div>

                      {/* Email */}
                      <div className="field">
                        <label className="field-label">Email</label>
                        <input
                          type="email"
                          id="quick-email"
                          placeholder="email@gmail.com"
                          className="field-input"
                        />
                      </div>

                      {/* Product */}
                      <div className="field">
                        <label className="field-label">Product / Interest *</label>
                        <input
                          type="text"
                          id="quick-product"
                          placeholder="e.g. Saree, Panjabi"
                          className="field-input"
                        />
                      </div>

                      {/* City */}
                      <div className="field">
                        <label className="field-label">City</label>
                        <input
                          type="text"
                          id="quick-city"
                          placeholder="Dhaka"
                          className="field-input"
                        />
                      </div>

                      {/* Status */}
                      <div className="field">
                        <label className="field-label">Status</label>
                        <select id="quick-status" className="field-input">
                          <option>Interested</option>
                          <option>Pending</option>
                          <option>Shipped</option>
                          <option>Delivered</option>
                        </select>
                      </div>

                      {/* Follow-up Date */}
                      <div className="field">
                        <label className="field-label">Follow-up Date</label>
                        <input
                          type="date"
                          id="quick-followup"
                          className="field-input"
                        />
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="field mt-4">
                      <label className="field-label">Notes</label>
                      <textarea
                        id="quick-notes"
                        placeholder="Any notes about this customer..."
                        className="field-input resize-none"
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-3 mt-6">
                      <button
                        type="button"
                        onClick={() => {
                          ['quick-name', 'quick-phone', 'quick-email', 'quick-product', 'quick-city', 'quick-followup', 'quick-notes'].forEach(
                            (id) => {
                              const el = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement;
                              if (el) el.value = '';
                            }
                          );
                          const statusEl = document.getElementById('quick-status') as HTMLSelectElement;
                          if (statusEl) statusEl.value = 'Interested';
                        }}
                        className="btn"
                      >
                        Clear
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary flex-1"
                      >
                        <Plus size={18} />
                        Add Customer
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Export/Import Tab */}
            {activeTab === 'export' && (
              <ExportImport customers={customers} onImport={handleImport} />
            )}
          </>
        )}
      </main>

      {/* Customer Form Modal */}
      <CustomerForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingCustomer(null);
        }}
        onAdd={handleAddCustomer}
        initialData={editingCustomer}
      />
    </div>
  );
}

export default CRMApp;
