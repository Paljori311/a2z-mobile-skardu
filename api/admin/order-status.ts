import { adminAuth, adminDb } from '../_lib/firebase-admin.js';
import {
  ApiError,
  handleApiError,
  readJsonObject,
  requiredString,
} from '../_lib/http.js';

const allowedStatuses = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
] as const;

type OrderStatus = (typeof allowedStatuses)[number];

const MAX_RESTOCK_QUANTITY = Number.MAX_SAFE_INTEGER;

export async function POST(request: Request): Promise<Response> {
  try {
    if (request.method !== 'POST') {
      throw new ApiError('Method not allowed.', 405);
    }

    const authorization = request.headers.get('authorization');

    if (!authorization?.startsWith('Bearer ')) {
      throw new ApiError('Authentication is required.', 401);
    }

    const idToken = authorization.slice(7).trim();

    if (!idToken) {
      throw new ApiError('Authentication is required.', 401);
    }

    let decodedToken;

    try {
      decodedToken = await adminAuth.verifyIdToken(idToken, true);
    } catch {
      throw new ApiError(
        'Your session is invalid, expired, or revoked. Please sign in again.',
        401,
      );
    }

    if (decodedToken.admin !== true) {
      throw new ApiError('Administrator authorization is required.', 403);
    }

    const input = await readJsonObject(request);
    const orderId = requiredString(input.orderId, 'Order ID', 68);

    if (!/^ord_[a-zA-Z0-9_-]{16,64}$/.test(orderId)) {
      throw new ApiError('Invalid order ID.', 400);
    }

    const nextStatus = input.status;

    if (
      typeof nextStatus !== 'string' ||
      !allowedStatuses.includes(nextStatus as OrderStatus)
    ) {
      throw new ApiError('Invalid order status.', 400);
    }

    await adminDb.runTransaction(async (transaction) => {
      const orderRef = adminDb.collection('orders').doc(orderId);
      const orderSnapshot = await transaction.get(orderRef);

      if (!orderSnapshot.exists) {
        throw new ApiError('Order was not found.', 404);
      }

      const order = orderSnapshot.data()!;
      const currentStatus = String(order.status || 'pending');

      const validTransition =
        currentStatus === nextStatus ||
        (currentStatus === 'pending' &&
          ['confirmed', 'cancelled'].includes(nextStatus)) ||
        (currentStatus === 'confirmed' &&
          ['shipped', 'cancelled'].includes(nextStatus)) ||
        (currentStatus === 'shipped' && nextStatus === 'delivered');

      if (!validTransition) {
        throw new ApiError(
          `Order cannot move from ${currentStatus} to ${nextStatus}.`,
          409,
        );
      }

      let restockItems: Array<{
        productId: string;
        quantity: number;
      }> = [];

      if (nextStatus === 'cancelled' && currentStatus !== 'cancelled') {
        if (!Array.isArray(order.items) || order.items.length === 0) {
          throw new ApiError(
            'Order items are missing; manual inventory review is required.',
            409,
          );
        }

        restockItems = order.items as Array<{
          productId: string;
          quantity: number;
        }>;
      }

      const quantitiesByProduct = new Map<string, number>();

      for (const item of restockItems) {
        if (
          !item ||
          typeof item.productId !== 'string' ||
          !/^[a-zA-Z0-9_-]+$/.test(item.productId) ||
          !Number.isSafeInteger(item.quantity) ||
          item.quantity < 1
        ) {
          throw new ApiError(
            'Order item data is invalid; manual inventory review is required.',
            409,
          );
        }

        const combinedQuantity =
          (quantitiesByProduct.get(item.productId) || 0) + item.quantity;

        if (!Number.isSafeInteger(combinedQuantity)) {
          throw new ApiError(
            'Restock quantity is invalid; manual inventory review is required.',
            409,
          );
        }

        quantitiesByProduct.set(item.productId, combinedQuantity);
      }

      const stockDocs: Array<{
        ref: FirebaseFirestore.DocumentReference;
        quantity: number;
        stockStatus: string;
        inStock: boolean;
      }> = [];

      // Complete every product read before performing transaction writes.
      for (const [productId, quantity] of quantitiesByProduct) {
        const productRef = adminDb.collection('products').doc(productId);
        const productSnapshot = await transaction.get(productRef);

        if (!productSnapshot.exists) {
          throw new ApiError(
            'A product no longer exists; manual inventory review is required.',
            409,
          );
        }

        const product = productSnapshot.data()!;
        const currentStock = product.stockQuantity;

        if (
          !Number.isSafeInteger(currentStock) ||
          currentStock < 0
        ) {
          throw new ApiError(
            'Product stock data is invalid; manual inventory review is required.',
            409,
          );
        }

        const restoredQuantity = currentStock + quantity;

        if (
          !Number.isSafeInteger(restoredQuantity) ||
          restoredQuantity > MAX_RESTOCK_QUANTITY
        ) {
          throw new ApiError(
            'Restored stock exceeds the supported numeric range.',
            409,
          );
        }

        stockDocs.push({
          ref: productRef,
          quantity: restoredQuantity,
          stockStatus:
            restoredQuantity === 0
              ? 'Out of Stock'
              : restoredQuantity <= 2
                ? 'Limited Stock'
                : 'In Stock',
          inStock: restoredQuantity > 0,
        });
      }

      const now = new Date().toISOString();

      for (const stock of stockDocs) {
        transaction.update(stock.ref, {
          stockQuantity: stock.quantity,
          stockStatus: stock.stockStatus,
          inStock: stock.inStock,
          updatedAt: now,
        });
      }

      transaction.update(orderRef, {
        status: nextStatus,
        updatedAt: now,
        ...(restockItems.length > 0
          ? { inventoryRestockedAt: now }
          : {}),
      });
    });

    return Response.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
