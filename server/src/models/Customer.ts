export interface IOrder {
  id: string;
  product: string;
  status: 'Interested' | 'Pending' | 'Shipped' | 'Delivered';
  followup?: string;
  notes?: string;
  added: string;
}

export interface ICustomer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  fb?: string;
  city?: string;
  division?: string;
  orders: IOrder[];
  createdAt: string | Date;
  updatedAt?: string | Date;
}

export interface IDbCustomer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  fb?: string;
  city?: string;
  division?: string;
  orders?: string; // JSON string in MySQL
  createdAt: string | Date;
  updatedAt?: string | Date;
}
