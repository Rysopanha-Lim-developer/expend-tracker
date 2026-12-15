export function errorResponse(status: number, code: string, extra?: object): Response {
  return Response.json({ error: code, ...extra }, { status });
}

export function validationErrorResponse(issues: Array<{ path: PropertyKey[]; message: string }>): Response {
  return errorResponse(400, "validation_error", {
    issues: issues.map(({ path, message }) => ({ path: path.map(String), message })),
  });
}

export async function readJson(request: Request): Promise<unknown> {
  try { return await request.json(); } catch { return undefined; }
}
