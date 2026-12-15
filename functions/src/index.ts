import { randomInt } from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

initializeApp();
const db = getFirestore();

type PaymentMethod = 'cod' | 'easypaisa' | 'jazzcash' | 'pickup';
interface RequestedItem {
  productId: string;
  quantity: number;
  expectedPrice: number;
}

function requiredString(value: unknown, label: string, maxLength: number): string {
  if (typeof value !== 'string' || value.trim().length === 0 || value.trim().length > maxLength) {
    throw new HttpsError('invalid-argument', `${label} is required and must be at most ${maxLength} characters.`);
  }
  return value.trim();
}

export const createCustomerOrder = onCall(
  { region: 'asia-south1', maxInstances: 5 },
  async (request) => {
    if (!request.data || typeof request.data !== 'object' || Array.isArray(request.data)) {
      throw new HttpsError('invalid-argument', 'Invalid order request.');
    }
    const input = request.data as Record<string, unknown>;
    const requestId = requiredString(input.requestId, 'Order request ID', 64);
    if (!/^[a-zA-Z0-9_-]{16,64}$/.test(requestId)) {
      throw new HttpsError('invalid-argument', 'Invalid order request ID.');
    }
    const customerName = requiredString(input.customerName, 'Customer name', 100);
    const customerPhone = requiredString(input.customerPhone, 'Customer phone', 30);
    if (customerPhone.length < 7) {
      throw new HttpsError('invalid-argument', 'Enter a valid customer phone number.');
    }
    const deliveryAddress = requiredString(input.deliveryAddress, 'Delivery address', 300);
    const paymentMethod = input.paymentMethod as PaymentMethod;
    if (!['cod', 'easypaisa', 'jazzcash', 'pickup'].includes(paymentMethod)) {
      throw new HttpsError('invalid-argument', 'Unsupported payment method.');
    }
    const notes = typeof input.notes === 'string' ? input.notes.trim().slice(0, 1000) : '';
    if (!Array.isArray(input.items) || input.items.length < 1 || input.items.length > 20) {
      throw new HttpsError('invalid-argument', 'An order must contain between 1 and 20 item lines.');
    }

    const requestedItems: RequestedItem[] = input.items.map((raw: unknown) => {
      if (!raw || typeof raw !== 'object') {
        throw new HttpsError('invalid-argument', 'Invalid order item.');
      }
      const item = raw as Record<string, unknown>;
      const productId = requiredString(item.productId, 'Product ID', 128);
      if (!/^[a-zA-Z0-9_-]+$/.test(productId)) {
        throw new HttpsError('invalid-argument', 'Invalid product ID.');
      }
      if (!Number.isInteger(item.quantity) || Number(item.quantity) < 1 || Number(item.quantity) > 20) {
        throw new HttpsError('invalid-argument', 'Each item quantity must be between 1 and 20.');
      }
      if (typeof item.expectedPrice !== 'number' || !Number.isFinite(item.expectedPrice) || item.expectedPrice < 0) {
        throw new HttpsError('invalid-argument', 'Invalid displayed product price.');
      }
      return { productId, quantity: Number(item.quantity), expectedPrice: item.expectedPrice };
    });

    // Merge duplicate product rows before checking inventory and calculating totals.
    const merged = new Map<string, RequestedItem>();
    for (const item of requestedItems) {
      const current = merged.get(item.productId);
      if (current) current.quantity += item.quantity;
      else merged.set(item.productId, { ...item });
    }
    const items = [...merged.values()];
    if (items.some((item) => item.quantity > 20)) {
      throw new HttpsError('invalid-argument', 'Combined quantity for a product cannot exceed 20.');
    }

    const orderId = `ord_${requestId}`;
    const orderRef = db.collection('orders').doc(orderId);

    const result = await db.runTransaction(async (transaction) => {
      // Reusing the same request ID makes retries idempotent and prevents duplicate stock reservations.
      const existingOrderSnapshot = await transaction.get(orderRef);
      if (existingOrderSnapshot.exists) {
        const existingOrder = existingOrderSnapshot.data()!;
        return {
          orderId,
          orderNumber: String(existingOrder.orderNumber),
          totalAmount: Number(existingOrder.totalAmount),
          deliveryFee: Number(existingOrder.deliveryFee),
        };
      }

      const orderNumber = `A2Z-${randomInt(10000, 100000)}`;
      const productData: Array<{ productId: string; name: string; price: number; quantity: number; brand: string }> = [];
      const stockUpdates: Array<{ ref: FirebaseFirestore.DocumentReference; remaining: number }> = [];
      let subtotal = 0;

      // All reads happen before the order write, so the prices come from Firestore, not the browser.
      for (const item of items) {
        const productRef = db.collection('products').doc(item.productId);
        const productSnapshot = await transaction.get(productRef);
        if (!productSnapshot.exists) {
          throw new HttpsError('failed-precondition', 'A selected product is not available. Please refresh the catalog.');
        }
        const product = productSnapshot.data()!;
        const price = Number(product.price);
        if (!Number.isFinite(price) || price < 0 || product.stockStatus === 'Out of Stock') {
          throw new HttpsError('failed-precondition', `${String(product.name || 'A selected product')} is currently unavailable.`);
        }
        if (!Number.isInteger(product.stockQuantity) || product.stockQuantity < item.quantity) {
          throw new HttpsError('failed-precondition', `Only ${Number(product.stockQuantity) || 0} unit(s) remain for ${String(product.name || 'this product')}.`);
        }
        if (Math.abs(item.expectedPrice - price) > 0.01) {
          throw new HttpsError('failed-precondition', `The price of ${String(product.name || 'a selected product')} has changed. Refresh the page and try again.`);
        }
        subtotal += price * item.quantity;
        stockUpdates.push({ ref: productRef, remaining: product.stockQuantity - item.quantity });
        productData.push({
          productId: item.productId,
          name: String(product.name || 'Product').slice(0, 200),
          price,
          quantity: item.quantity,
          brand: String(product.brand || '').slice(0, 100),
        });
      }

      const deliveryFee = paymentMethod === 'pickup' || subtotal > 25000 ? 0 : 350;
      const totalAmount = subtotal + deliveryFee;
      const order = {
        id: orderId,
        orderNumber,
        customerName,
        customerPhone,
        customerEmail: '',
        city: 'Skardu',
        deliveryAddress,
        paymentMethod,
        paymentStatus: 'pending',
        status: 'pending',
        items: productData,
        subtotal,
        deliveryFee,
        totalAmount,
        notes,
        createdAt: new Date().toISOString(),
      };

      for (const stock of stockUpdates) {
        transaction.update(stock.ref, {
          stockQuantity: stock.remaining,
          stockStatus: stock.remaining === 0 ? 'Out of Stock' : stock.remaining <= 2 ? 'Limited Stock' : 'In Stock',
          inStock: stock.remaining > 0,
          updatedAt: new Date().toISOString(),
        });
      }
      transaction.create(orderRef, order);
      return { orderId, orderNumber, totalAmount, deliveryFee };
    });

    return result;
  },
);


export const updateAdminOrderStatus = onCall(
  { region: 'asia-south1', maxInstances: 5 },
  async (request) => {
    if (request.auth?.token.admin !== true) {
      throw new HttpsError('permission-denied', 'Administrator authorization is required.');
    }
    const orderId = requiredString(request.data?.orderId, 'Order ID', 128);
    const nextStatus = request.data?.status;
    const allowedStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (typeof nextStatus !== 'string' || !allowedStatuses.includes(nextStatus)) {
      throw new HttpsError('invalid-argument', 'Invalid order status.');
    }

    await db.runTransaction(async (transaction) => {
      const orderRef = db.collection('orders').doc(orderId);
      const orderSnapshot = await transaction.get(orderRef);
      if (!orderSnapshot.exists) {
        throw new HttpsError('not-found', 'Order was not found.');
      }
      const order = orderSnapshot.data()!;
      const currentStatus = String(order.status || 'pending');
      const validTransition = currentStatus === nextStatus
        || (currentStatus === 'pending' && ['confirmed', 'cancelled'].includes(nextStatus))
        || (currentStatus === 'confirmed' && ['shipped', 'cancelled'].includes(nextStatus))
        || (currentStatus === 'shipped' && nextStatus === 'delivered');
      if (!validTransition) {
        throw new HttpsError('failed-precondition', `Order cannot move from ${currentStatus} to ${nextStatus}.`);
      }

      const restockItems = nextStatus === 'cancelled' && currentStatus !== 'cancelled'
        ? (Array.isArray(order.items) ? order.items : []) as Array<{ productId: string; quantity: number }>
        : [];
      const stockDocs: Array<{ ref: FirebaseFirestore.DocumentReference; quantity: number; stockStatus: string }> = [];
      for (const item of restockItems) {
        if (!item || typeof item.productId !== 'string' || !Number.isInteger(item.quantity) || item.quantity < 1) {
          throw new HttpsError('failed-precondition', 'Order item data is invalid; manual inventory review is required.');
        }
        const productRef = db.collection('products').doc(item.productId);
        const productSnapshot = await transaction.get(productRef);
        if (!productSnapshot.exists) {
          throw new HttpsError('failed-precondition', `Product ${item.productId} no longer exists; manual inventory review is required.`);
        }
        const product = productSnapshot.data()!;
        const restoredQuantity = Number(product.stockQuantity || 0) + item.quantity;
        stockDocs.push({
          ref: productRef,
          quantity: restoredQuantity,
          stockStatus: restoredQuantity <= 2 ? 'Limited Stock' : 'In Stock',
        });
      }

      for (const stock of stockDocs) {
        transaction.update(stock.ref, {
          stockQuantity: stock.quantity,
          stockStatus: stock.stockStatus,
          inStock: true,
          updatedAt: new Date().toISOString(),
        });
      }
      transaction.update(orderRef, {
        status: nextStatus,
        updatedAt: new Date().toISOString(),
        ...(restockItems.length > 0 ? { inventoryRestockedAt: new Date().toISOString() } : {}),
      });
    });

    return { success: true };
  },
);
