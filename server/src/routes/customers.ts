import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { mockDbUtils } from '../config/mockDb';

const router = Router();

// Try to load MongoDB models, fall back to mock DB if not available
let Customer: any = null;
let useMongoDB = false;

try {
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState === 1) {
    Customer = require('../models/Customer').Customer;
    useMongoDB = true;
  }
} catch (e) {
  // MongoDB not available, use mock DB
}

export const customerRoutes = (): Router => {
  // Apply auth middleware to all customer routes
  router.use(authMiddleware);

  // GET all customers
  router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
      if (useMongoDB) {
        const customers = await Customer.find().sort({ createdAt: -1 });
        res.json(customers);
      } else {
        // Use mock database
        const customers = mockDbUtils.findAll().sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        res.json(customers);
      }
    } catch (error) {
      console.error('Get customers error:', error);
      res.status(500).json({ error: 'Failed to fetch customers' });
    }
  });

  // GET single customer
  router.get('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
      if (useMongoDB) {
        const customer = await Customer.findOne({ id: req.params.id });
        if (!customer) {
          res.status(404).json({ error: 'Customer not found' });
          return;
        }
        res.json(customer);
      } else {
        const customer = mockDbUtils.findById(req.params.id);
        if (!customer) {
          res.status(404).json({ error: 'Customer not found' });
          return;
        }
        res.json(customer);
      }
    } catch (error) {
      console.error('Get customer error:', error);
      res.status(500).json({ error: 'Failed to fetch customer' });
    }
  });

  // POST create customer
  router.post('/', async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, phone, email, fb, city, division, orders } = req.body;

      // Validate required fields
      if (!name || !phone) {
        res.status(400).json({ error: 'Name and phone are required' });
        return;
      }

      if (!orders || orders.length === 0) {
        res.status(400).json({ error: 'At least one order is required' });
        return;
      }

      const customerId = Math.random().toString(36).substr(2, 9);

      if (useMongoDB) {
        const customer = new Customer({
          id: customerId,
          name,
          phone,
          email,
          fb,
          city,
          division,
          orders,
        });
        await customer.save();
        res.status(201).json(customer);
      } else {
        const customer = {
          id: customerId,
          name,
          phone,
          email: email || '',
          fb: fb || '',
          city: city || '',
          division: division || '',
          orders,
          createdAt: new Date(),
          updatedAt: new Date()
        } as any;
        mockDbUtils.create(customer);
        res.status(201).json(customer);
      }
    } catch (error) {
      console.error('Create customer error:', error);
      res.status(500).json({ error: 'Failed to create customer' });
    }
  });

  // PUT update customer
  router.put('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, phone, email, fb, city, division, orders } = req.body;

      if (useMongoDB) {
        const customer = await Customer.findOne({ id: req.params.id });
        if (!customer) {
          res.status(404).json({ error: 'Customer not found' });
          return;
        }

        if (name) customer.name = name;
        if (phone) customer.phone = phone;
        if (email !== undefined) customer.email = email;
        if (fb !== undefined) customer.fb = fb;
        if (city !== undefined) customer.city = city;
        if (division !== undefined) customer.division = division;
        if (orders) customer.orders = orders;

        await customer.save();
        res.json(customer);
      } else {
        const updates: any = {};
        if (name) updates.name = name;
        if (phone) updates.phone = phone;
        if (email !== undefined) updates.email = email;
        if (fb !== undefined) updates.fb = fb;
        if (city !== undefined) updates.city = city;
        if (division !== undefined) updates.division = division;
        if (orders) updates.orders = orders;

        const customer = mockDbUtils.update(req.params.id, updates);
        if (!customer) {
          res.status(404).json({ error: 'Customer not found' });
          return;
        }
        res.json(customer);
      }
    } catch (error) {
      console.error('Update customer error:', error);
      res.status(500).json({ error: 'Failed to update customer' });
    }
  });

  // DELETE customer
  router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
      if (useMongoDB) {
        const result = await Customer.deleteOne({ id: req.params.id });
        if (result.deletedCount === 0) {
          res.status(404).json({ error: 'Customer not found' });
          return;
        }
        res.json({ success: true, message: 'Customer deleted' });
      } else {
        const deleted = mockDbUtils.delete(req.params.id);
        if (!deleted) {
          res.status(404).json({ error: 'Customer not found' });
          return;
        }
        res.json({ success: true, message: 'Customer deleted' });
      }
    } catch (error) {
      console.error('Delete customer error:', error);
      res.status(500).json({ error: 'Failed to delete customer' });
    }
  });

  // POST batch import customers
  router.post('/batch/import', async (req: Request, res: Response): Promise<void> => {
    try {
      const { customers: customersToImport } = req.body;

      if (!Array.isArray(customersToImport)) {
        res.status(400).json({ error: 'Expected array of customers' });
        return;
      }

      if (useMongoDB) {
        const inserted = await Customer.insertMany(customersToImport);
        res.status(201).json({
          success: true,
          count: inserted.length,
          customers: inserted,
        });
      } else {
        const inserted = customersToImport.map((c: any) => ({
          ...c,
          id: c.id || Math.random().toString(36).substr(2, 9),
          createdAt: new Date(),
          updatedAt: new Date()
        }));
        inserted.forEach(c => mockDbUtils.create(c));
        res.status(201).json({
          success: true,
          count: inserted.length,
          customers: inserted,
        });
      }
    } catch (error) {
      console.error('Batch import error:', error);
      res.status(500).json({ error: 'Failed to import customers' });
    }
  });

  return router;
};
