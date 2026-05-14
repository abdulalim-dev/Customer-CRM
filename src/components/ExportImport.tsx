import React, { useRef } from 'react';
import type { Customer } from '../types';
import { Download, Upload } from 'lucide-react';

interface ExportImportProps {
  customers: Customer[];
  onImport: (customers: Customer[]) => void;
}

export const ExportImport: React.FC<ExportImportProps> = ({
  customers,
  onImport,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertPhoneToFB = (phone: string): string => {
    let p = phone.replace(/\D/g, '');
    if (p.startsWith('880')) return p;
    if (p.startsWith('0')) return '880' + p.slice(1);
    return '880' + p;
  };

  const exportFBCSV = () => {
    if (customers.length === 0) {
      alert('No customers to export');
      return;
    }

    const headers = ['phone', 'email', 'fn', 'ln', 'ct', 'st', 'country', 'zip'];
    const rows = customers.map((c) => {
      const [firstName, ...lastNameParts] = c.name.split(' ');
      return [
        convertPhoneToFB(c.phone),
        c.email || '',
        firstName || '',
        lastNameParts.join(' ') || '',
        c.city || '',
        c.division || '',
        'BD',
        '',
      ];
    });

    const csv = [
      headers.map((h) => `"${h}"`).join(','),
      ...rows.map((r) => r.map((v) => `"${v}"`).join(',')),
    ].join('\n');

    downloadCSV(csv, 'fb_custom_audience.csv');
  };

  const exportFullCSV = () => {
    if (customers.length === 0) {
      alert('No customers to export');
      return;
    }

    const headers = [
      'name',
      'phone',
      'email',
      'fb',
      'city',
      'division',
      'product',
      'status',
      'followup',
      'notes',
      'order_added',
      'customer_added',
    ];

    // Flatten orders - one row per order
    const rows: string[][] = [];
    customers.forEach((c) => {
      if (c.orders.length === 0) {
        // Customer with no orders
        rows.push([
          c.name,
          c.phone,
          c.email || '',
          c.fb || '',
          c.city || '',
          c.division || '',
          '',
          '',
          '',
          '',
          '',
          c.createdAt,
        ]);
      } else {
        // One row per order
        c.orders.forEach((order) => {
          rows.push([
            c.name,
            c.phone,
            c.email || '',
            c.fb || '',
            c.city || '',
            c.division || '',
            order.product,
            order.status,
            order.followup || '',
            order.notes || '',
            order.added,
            c.createdAt,
          ]);
        });
      }
    });

    const csv = [
      headers.map((h) => `"${h}"`).join(','),
      ...rows.map((r) => r.map((v) => `"${v}"`).join(',')),
    ].join('\n');

    downloadCSV(csv, 'crm_export.csv');
  };

  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const csv = event.target?.result as string;
      const lines = csv.split('\n').filter((line) => line.trim());
      if (lines.length < 2) {
        alert('CSV file is empty');
        return;
      }

      const headers = lines[0]
        .split(',')
        .map((h) => h.replace(/"/g, '').trim().toLowerCase());

      // Group rows by phone to combine orders for same customer
      const customerMap = new Map<string, { data: any; orders: any[] }>();

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i]
          .split(',')
          .map((v) => v.replace(/"/g, '').trim());
        const obj: any = {};

        headers.forEach((header, idx) => {
          obj[header] = values[idx] || '';
        });

        if (obj.name && obj.phone) {
          const phone = obj.phone;

          if (!customerMap.has(phone)) {
            customerMap.set(phone, {
              data: {
                name: obj.name,
                phone: obj.phone,
                email: obj.email || undefined,
                fb: obj.fb || undefined,
                city: obj.city || undefined,
                division: obj.division || undefined,
              },
              orders: [],
            });
          }

          // Add order if product exists
          if (obj.product) {
            const order = {
              id: Math.random().toString(36).substr(2, 9),
              product: obj.product,
              status: (['Interested', 'Pending', 'Shipped', 'Delivered'].includes(
                obj.status
              )
                ? obj.status
                : 'Interested') as const,
              followup: obj.followup || undefined,
              notes: obj.notes || undefined,
              added: obj.order_added || new Date().toISOString().split('T')[0],
            };
            customerMap.get(phone)!.orders.push(order);
          }
        }
      }

      const importedCustomers: Customer[] = [];

      customerMap.forEach(({ data, orders }) => {
        const customer: Customer = {
          id: Math.random().toString(36).substr(2, 9),
          ...data,
          orders: orders.length > 0 ? orders : [],
          createdAt: new Date().toISOString().split('T')[0],
        };

        // Only import if customer has at least one order
        if (customer.orders.length > 0) {
          importedCustomers.push(customer);
        }
      });

      if (importedCustomers.length > 0) {
        onImport(importedCustomers);
        alert(`${importedCustomers.length} customers with ${importedCustomers.reduce((sum, c) => sum + c.orders.length, 0)} orders imported successfully!`);
      } else {
        alert('No valid customers found in CSV');
      }
    };

    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Facebook CSV Export */}
      <div className="card">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Facebook Custom Audiences CSV
          </h3>
          <p className="text-sm text-gray-600">
            Phone numbers auto-converted to 880XXXXXXXXXX format. Upload this to Ads Manager → Audiences
            → Custom Audience → Customer List.
          </p>
        </div>
        <button
          onClick={exportFBCSV}
          className="btn btn-primary"
        >
          <Download size={16} />
          Download FB Upload CSV
        </button>
      </div>

      {/* Full CRM Export */}
      <div className="card">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Full CRM Export</h3>
          <p className="text-sm text-gray-600">
            Export all customer data including notes and follow-up dates.
          </p>
        </div>
        <button
          onClick={exportFullCSV}
          className="btn"
        >
          <Download size={16} />
          Download Full CRM CSV
        </button>
      </div>

      {/* Import */}
      <div className="card">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Import from CSV</h3>
          <p className="text-sm text-gray-600 mb-3">
            Upload a CSV with columns: name, phone, email, product, status, city, division, followup, notes. 
            Multiple rows with the same phone number will be combined into a single customer with multiple orders.
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleImport}
          className="text-sm text-gray-600 mb-4 block w-full"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn"
        >
          <Upload size={16} />
          Select CSV File
        </button>
      </div>
    </div>
  );
};
