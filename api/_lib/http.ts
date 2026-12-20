export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}


export async function readJsonObject(request: Request): Promise<Record<string, unknown>> {
  const MAX_BODY_SIZE = 32 * 1024;

  const contentLength = request.headers.get('content-length');

  if (contentLength !== null) {
    const declaredSize = Number(contentLength);

    if (!Number.isSafeInteger(declaredSize) || declaredSize < 0) {
      throw new ApiError('Invalid Content-Length header.', 400);
    }

    if (declaredSize > MAX_BODY_SIZE) {
      throw new ApiError('Request is too large.', 413);
    }
  }

  if (!request.body) {
    throw new ApiError('Invalid request body.', 400);
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalSize = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalSize += value.byteLength;

      if (totalSize > MAX_BODY_SIZE) {
        await reader.cancel();
        throw new ApiError('Request is too large.', 413);
      }

      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Invalid JSON request.', 400);
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalSize);
  let offset = 0;

  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let data: unknown;

  try {
    const json = new TextDecoder('utf-8', { fatal: true }).decode(body);
    data = JSON.parse(json);
  } catch {
    throw new ApiError('Invalid JSON request.', 400);
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ApiError('Invalid request body.', 400);
  }

  return data as Record<string, unknown>;
}


export function requiredString(
  value: unknown,
  label: string,
  maxLength: number,
): string {
  if (
    typeof value !== 'string' ||
    value.trim().length === 0 ||
    value.trim().length > maxLength
  ) {
    throw new ApiError(
      `${label} is required and must be at most ${maxLength} characters.`,
      400,
    );
  }

  return value.trim();
}

export function handleApiError(error: unknown): Response {
  if (error instanceof ApiError) {
    return Response.json(
      { error: error.message },
      { status: error.status },
    );
  }

  console.error('API request failed:', error);

  return Response.json(
    { error: 'An unexpected server error occurred. Please try again.' },
    { status: 500 },
  );
}
