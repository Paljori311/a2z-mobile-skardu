import { createHash, randomInt } from 'node:crypto';
import { adminDb } from './_lib/firebase-admin.js';
import {
  ApiError,
  handleApiError,
  readJsonObject,
  requiredString,
} from './_lib/http.js';

type PaymentMethod = 'cod' | 'easypaisa' | 'jazzcash' | 'pickup';

interface RequestedItem {
  productId: string;
  quantity: number;
  expectedPrice: number;
}

export async function POST(request: Request): Promise<Response> {
  try {
    if (request.method !== 'POST') {
      throw new ApiError('Method not allowed.', 405);
    }

    const input = await readJsonObject(request);

    const requestId = requiredString(input.requestId, 'Order request ID', 64);

    if (!/^[a-zA-Z0-9_-]{16,64}$/.test(requestId)) {
      throw new ApiError('Invalid order request ID.', 400);
    }

    const customerName = requiredString(input.customerName, 'Customer name', 100);
    const customerPhone = requiredString(input.customerPhone, 'Customer phone', 30);

    if (customerPhone.length < 7) {
      throw new ApiError('Enter a valid customer phone number.', 400);
    }

    const deliveryAddress = requiredString(input.deliveryAddress, 'Delivery address', 300);
    const paymentMethod = input.paymentMethod as PaymentMethod;

    if (!['cod', 'easypaisa', 'jazzcash', 'pickup'].includes(paymentMethod)) {
      throw new ApiError('Unsupported payment method.', 400);
    }

    const notes = typeof input.notes === 'string'
      ? input.notes.trim().slice(0, 1000)
      : '';

    if (!Array.isArray(input.items) || input.items.length < 1 || input.items.length > 20) {
      throw new ApiError('An order must contain between 1 and 20 item lines.', 400);
    }

    const requestedItems: RequestedItem[] = input.items.map((raw: unknown) => {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        throw new ApiError('Invalid order item.', 400);
      }

      const item = raw as Record<string, unknown>;
      const productId = requiredString(item.productId, 'Product ID', 128);

      if (!/^[a-zA-Z0-9_-]+$/.test(productId)) {
        throw new ApiError('Invalid product ID.', 400);
      }

      if (
        !Number.isInteger(item.quantity) ||
        Number(item.quantity) < 1 ||
        Number(item.quantity) > 20
      ) {
        throw new ApiError('Each item quantity must be between 1 and 20.', 400);
      }

      if (
        typeof item.expectedPrice !== 'number' ||
        !Number.isSafeInteger(item.expectedPrice) ||
        item.expectedPrice < 0
      ) {
        throw new ApiError('Invalid displayed product price.', 400);
      }

      return {
        productId,
        quantity: Number(item.quantity),
        expectedPrice: item.expectedPrice,
      };
    });

    // Merge duplicate product rows before inventory checks.
    const merged = new Map<string, RequestedItem>();

    for (const item of requestedItems) {
      const current = merged.get(item.productId);

      if (current) {
        if (current.expectedPrice !== item.expectedPrice) {
          throw new ApiError(
            'Conflicting prices found for the same product.',
            400,
          );
        }

        current.quantity += item.quantity;
      } else {
        merged.set(item.productId, { ...item });
      }
    }

    const items = [...merged.values()];

    if (items.some((item) => item.quantity > 20)) {
      throw new ApiError('Combined quantity for a product cannot exceed 20.', 400);
    }
    const requestFingerprint = createHash('sha256')
      .update(JSON.stringify({
        customerName,
        customerPhone,
        deliveryAddress,
        paymentMethod,
        notes,
        items: [...items].sort((a, b) =>
          a.productId.localeCompare(b.productId)
        ),
      }))
      .digest('hex');
    const orderId = `ord_${requestId}`;
    const orderRef = adminDb.collection('orders').doc(orderId);

    const result = await adminDb.runTransaction(async (transaction) => {
      // Repeated requests with the same ID must not reserve stock again.
      const existingOrderSnapshot = await transaction.get(orderRef);

      if (existingOrderSnapshot.exists) {
        const existingOrder = existingOrderSnapshot.data()!;

        if (existingOrder.requestFingerprint !== requestFingerprint) {
          throw new ApiError(
            'This order request ID has already been used for a different order.',
            409,
          );
        }

        return {
          orderId,
          orderNumber: String(existingOrder.orderNumber),
          totalAmount: Number(existingOrder.totalAmount),
          deliveryFee: Number(existingOrder.deliveryFee),
        };
      }

      const orderNumber = `A2Z-${randomInt(10000, 100000)}`;

      const productData: Array<{
        productId: string;
        name: string;
        price: number;
        quantity: number;
        brand: string;
      }> = [];

      const stockUpdates: Array<{
        ref: FirebaseFirestore.DocumentReference;
        remaining: number;
      }> = [];

      let subtotal = 0;

      // All product reads happen before writes in this transaction.
      for (const item of items) {
        const productRef = adminDb.collection('products').doc(item.productId);
        const productSnapshot = await transaction.get(productRef);

        if (!productSnapshot.exists) {
          throw new ApiError(
            'A selected product is not available. Please refresh the catalog.',
            409,
          );
        }

        const product = productSnapshot.data()!;
        const price = product.price;

        if (
          typeof price !== 'number' ||
          !Number.isSafeInteger(price) ||
          price < 0 ||
          product.stockStatus === 'Out of Stock'
        ) {
          throw new ApiError(
            `${String(product.name || 'A selected product')} is currently unavailable.`,
            409,
          );
        }

        if (
          !Number.isSafeInteger(product.stockQuantity) ||
          product.stockQuantity < item.quantity
        ) {
          throw new ApiError(
            `Only ${Number(product.stockQuantity) || 0} unit(s) remain for ${String(product.name || 'this product')}.`,
            409,
          );
        }

        if (Math.abs(item.expectedPrice - price) > 0.01) {
          throw new ApiError(
            `The price of ${String(product.name || 'a selected product')} has changed. Refresh the page and try again.`,
            409,
          );
        }

        subtotal += price * item.quantity;

        if (!Number.isSafeInteger(subtotal)) {
          throw new ApiError('Order amount is too large.', 400);
        }

        stockUpdates.push({
          ref: productRef,
          remaining: product.stockQuantity - item.quantity,
        });

        productData.push({
          productId: item.productId,
          name: String(product.name || 'Product').slice(0, 200),
          price,
          quantity: item.quantity,
          brand: String(product.brand || '').slice(0, 100),
        });
      }

      const deliveryFee = paymentMethod === 'pickup' || subtotal > 25000
        ? 0
        : 350;

      const totalAmount = subtotal + deliveryFee;

      if (!Number.isSafeInteger(totalAmount)) {
        throw new ApiError('Order total is too large.', 400);
      }
      const now = new Date().toISOString();

      const order = {
        id: orderId,
        requestFingerprint,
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
        createdAt: now,
      };

      for (const stock of stockUpdates) {
        transaction.update(stock.ref, {
          stockQuantity: stock.remaining,
          stockStatus: stock.remaining === 0
            ? 'Out of Stock'
            : stock.remaining <= 2
              ? 'Limited Stock'
              : 'In Stock',
          inStock: stock.remaining > 0,
          updatedAt: now,
        });
      }

      transaction.create(orderRef, order);

      return { orderId, orderNumber, totalAmount, deliveryFee };
    });

    return Response.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
