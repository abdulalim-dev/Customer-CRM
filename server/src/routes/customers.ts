import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getPool } from '../config/db';
import { ICustomer, IOrder } from '../models/Customer';

const router = Router();

// Helper to parse orders JSON
const parseOrders = (ordersData: string | IOrder[]): IOrder[] => {
  if (!ordersData) return [];
  if (Array.isArray(ordersData)) return ordersData;
  try {
    return JSON.parse(ordersData);
  } catch {
    return [];
  }
};

// Helper to serialize orders to JSON
const serializeOrders = (orders: IOrder[]): string => {
  return JSON.stringify(orders);
};

export const customerRoutes = (): Router => {
  // Apply auth middleware to all customer routes
  router.use(authMiddleware);

  // GET all customers
  router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
      const pool = getPool();
      const [rows] = await pool.query('SELECT * FROM customers ORDER BY createdAt DESC');
      
      const customers = (rows as any[]).map(row => ({
        ...row,
        orders: parseOrders(row.orders || '[]'),
      }));
      
      res.json(customers);
    } catch (error) {
      console.error('Get customers error:', error);
      res.status(500).json({ error: 'Failed to fetch customers' });
    }
  });

  // GET single customer
  router.get('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
      const pool = getPool();
      const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
      
      if ((rows as any[]).length === 0) {
        res.status(404).json({ error: 'Customer not found' });
        return;
      }
      
      const row = (rows as any[])[0];
      const customer = {
        ...row,
        orders: parseOrders(row.orders || '[]'),
      };
      
      res.json(customer);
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
      const now = new Date().toISOString();

      const pool = getPool();
      await pool.query(
        `INSERT INTO customers (id, name, phone, email, fb, city, division, orders, createdAt, updatedAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          customerId,
          name,
          phone,
          email || '',
          fb || '',
          city || '',
          division || '',
          serializeOrders(orders),
          now,
          now,
        ]
      );

      const customer: ICustomer = {
        id: customerId,
        name,
        phone,
        email: email || '',
        fb: fb || '',
        city: city || '',
        division: division || '',
        orders,
        createdAt: now,
        updatedAt: now,
      };

      res.status(201).json(customer);
    } catch (error) {
      console.error('Create customer error:', error);
      res.status(500).json({ error: 'Failed to create customer' });
    }
  });

  // PUT update customer
  router.put('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, phone, email, fb, city, division, orders } = req.body;

      const pool = getPool();
      
      // Check if customer exists
      const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
      if ((rows as any[]).length === 0) {
        res.status(404).json({ error: 'Customer not found' });
        return;
      }

      const updates: string[] = [];
      const values: any[] = [];

      if (name) {
        updates.push('name = ?');
        values.push(name);
      }
      if (phone) {
        updates.push('phone = ?');
        values.push(phone);
      }
      if (email !== undefined) {
        updates.push('email = ?');
        values.push(email);
      }
      if (fb !== undefined) {
        updates.push('fb = ?');
        values.push(fb);
      }
      if (city !== undefined) {
        updates.push('city = ?');
        values.push(city);
      }
      if (division !== undefined) {
        updates.push('division = ?');
        values.push(division);
      }
      if (orders) {
        updates.push('orders = ?');
        values.push(serializeOrders(orders));
      }

      if (updates.length > 0) {
        updates.push('updatedAt = ?');
        values.push(new Date().toISOString());
        values.push(req.params.id);

        await pool.query(
          `UPDATE customers SET ${updates.join(', ')} WHERE id = ?`,
          values
        );
      }

      // Fetch updated customer
      const [updatedRows] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
      const row = (updatedRows as any[])[0];
      const customer = {
        ...row,
        orders: parseOrders(row.orders || '[]'),
      };

      res.json(customer);
    } catch (error) {
      console.error('Update customer error:', error);
      res.status(500).json({ error: 'Failed to update customer' });
    }
  });

  // DELETE customer
  router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
      const pool = getPool();
      const [result] = await pool.query('DELETE FROM customers WHERE id = ?', [req.params.id]);

      if ((result as any).affectedRows === 0) {
        res.status(404).json({ error: 'Customer not found' });
        return;
      }

      res.json({ success: true, message: 'Customer deleted' });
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

      const pool = getPool();
      const now = new Date().toISOString();

      const inserted: ICustomer[] = [];

      for (const c of customersToImport) {
        const customerId = c.id || Math.random().toString(36).substr(2, 9);
        const customerData = {
          ...c,
          id: customerId,
          orders: serializeOrders(c.orders || []),
          createdAt: now,
          updatedAt: now,
        };

        await pool.query(
          `INSERT INTO customers (id, name, phone, email, fb, city, division, orders, createdAt, updatedAt) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            customerId,
            c.name,
            c.phone,
            c.email || '',
            c.fb || '',
            c.city || '',
            c.division || '',
            customerData.orders,
            now,
            now,
          ]
        );

        inserted.push({
          ...c,
          id: customerId,
          createdAt: now,
          updatedAt: now,
        });
      }

      res.status(201).json({
        success: true,
        count: inserted.length,
        customers: inserted,
      });
    } catch (error) {
      console.error('Batch import error:', error);
      res.status(500).json({ error: 'Failed to import customers' });
    }
  });

  return router;
};
