export interface Order {
  id: string;
  product: string;
  status: 'Interested' | 'Pending' | 'Shipped' | 'Delivered';
  followup?: string;
  notes?: string;
  added: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  fb?: string;
  city?: string;
  division?: string;
  orders: Order[];
  createdAt: string;
}

export const DIVISIONS = [
  'Dhaka',
  'Chittagong',
  'Rajshahi',
  'Sylhet',
  'Khulna',
  'Barisal',
  'Rangpur',
  'Mymensingh'
];

export const STATUSES: Array<Customer['status']> = [
  'Interested',
  'Pending',
  'Shipped',
  'Delivered'
];
