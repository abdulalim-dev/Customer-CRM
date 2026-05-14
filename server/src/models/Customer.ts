import mongoose, { Schema, Document } from 'mongoose';
import { IOrder } from './Order';

export interface ICustomer extends Document {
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

const orderSchema = new Schema(
  {
    id: { type: String, required: true },
    product: { type: String, required: true },
    status: {
      type: String,
      enum: ['Interested', 'Pending', 'Shipped', 'Delivered'],
      default: 'Interested',
    },
    followup: String,
    notes: String,
    added: { type: String, required: true },
  },
  { _id: false }
);

const customerSchema = new Schema<ICustomer>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: String,
    fb: String,
    city: String,
    division: String,
    orders: [orderSchema],
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const Customer = mongoose.model<ICustomer>('Customer', customerSchema);
