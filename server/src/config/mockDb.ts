// Mock in-memory database for testing without MongoDB
import { ICustomer } from '../models/Customer';

interface MockDatabase {
  customers: any[];
}

export const mockDb: MockDatabase = {
  customers: [
    {
      id: '1',
      name: 'Ahmed Hassan',
      phone: '03001234567',
      email: 'ahmed@example.com',
      fb: 'ahmed.hassan',
      city: 'Karachi',
      division: 'Sindh',
      orders: [
        {
          id: '1-1',
          product: 'Product A',
          status: 'Interested' as const,
          followup: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          notes: 'Interested in buying',
          added: new Date().toISOString()
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ]
};

export const mockDbUtils = {
  findAll: () => mockDb.customers,
  findById: (id: string) => mockDb.customers.find(c => c.id === id),
  create: (customer: any) => {
    mockDb.customers.push(customer);
    return customer;
  },
  update: (id: string, updates: any) => {
    const customer = mockDb.customers.find(c => c.id === id);
    if (customer) {
      Object.assign(customer, updates);
      customer.updatedAt = new Date();
    }
    return customer;
  },
  delete: (id: string) => {
    const index = mockDb.customers.findIndex(c => c.id === id);
    if (index !== -1) {
      mockDb.customers.splice(index, 1);
      return true;
    }
    return false;
  }
};
