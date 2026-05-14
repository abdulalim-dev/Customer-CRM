import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
  id: string;
  product: string;
  status: 'Interested' | 'Pending' | 'Shipped' | 'Delivered';
  followup?: string;
  notes?: string;
  added: string;
}

const orderSchema = new Schema<IOrder>(
  {
    id: { type: String, required: true, unique: true },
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

export const OrderModel = mongoose.model<IOrder>('Order', orderSchema);
