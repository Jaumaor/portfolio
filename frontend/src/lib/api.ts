/**
 * Cliente HTTP do back-end. Em dev o Vite faz proxy de /api para o FastAPI;
 * em produção front e back ficam no mesmo domínio (Vercel), então a base é vazia.
 * VITE_API_URL permite apontar para outro host se necessário.
 */
const API_BASE = import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function postJson<TBody, TResponse>(path: string, body: TBody): Promise<TResponse> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const detail =
      data && typeof data === 'object' && 'detail' in data && typeof data.detail === 'string'
        ? data.detail
        : 'Não foi possível concluir a requisição. Tente novamente em instantes.';
    throw new ApiError(detail, response.status);
  }

  return data as TResponse;
}
