import { getFunctions, httpsCallable, connectFunctionsEmulator } from 'firebase/functions';
import app from './firebase';

export interface CreateCustomerOrderInput {
  requestId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  paymentMethod: 'cod' | 'easypaisa' | 'jazzcash' | 'pickup';
  items: Array<{ productId: string; quantity: number; expectedPrice: number }>;
  notes?: string;
}

export interface CreateCustomerOrderResult {
  orderId: string;
  orderNumber: string;
  totalAmount: number;
  deliveryFee: number;
}

const functions = getFunctions(app, 'asia-south1');
if (import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
  connectFunctionsEmulator(functions, '127.0.0.1', 5001);
}
const createOrderCallable = httpsCallable<CreateCustomerOrderInput, CreateCustomerOrderResult>(
  functions,
  'createCustomerOrder',
);

/** Creates an order through the trusted server function; the browser never chooses final prices. */
export async function createCustomerOrder(
  input: CreateCustomerOrderInput,
): Promise<CreateCustomerOrderResult> {
  const result = await createOrderCallable(input);
  return result.data;
}


const updateOrderStatusCallable = httpsCallable<{ orderId: string; status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' }, { success: boolean }>(
  functions,
  'updateAdminOrderStatus',
);

export async function updateAdminOrderStatus(
  orderId: string,
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled',
): Promise<void> {
  await updateOrderStatusCallable({ orderId, status });
}
