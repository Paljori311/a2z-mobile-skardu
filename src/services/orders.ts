import { auth } from './firebase';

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

type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

async function readApiResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data && typeof data.error === 'string'
        ? data.error
        : `Request failed (${response.status}). Please try again.`;

    throw new Error(message);
  }

  return data as T;
}

/** Creates an order through the trusted Vercel API. */
export async function createCustomerOrder(
  input: CreateCustomerOrderInput,
): Promise<CreateCustomerOrderResult> {
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  return readApiResponse<CreateCustomerOrderResult>(response);
}

/** Updates an order using a server-verified Firebase administrator token. */
export async function updateAdminOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Please sign in again to update this order.');
  }

  const idToken = await user.getIdToken();

  const response = await fetch('/api/admin/order-status', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ orderId, status }),
  });

  await readApiResponse<{ success: boolean }>(response);
}
