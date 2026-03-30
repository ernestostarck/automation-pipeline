export class HttpError extends Error {
  constructor(status, message, code = null) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function badRequest(message, code = "BAD_REQUEST") {
  return new HttpError(400, message, code);
}

export function unauthorized(message = "No autenticado") {
  return new HttpError(401, message, "UNAUTHORIZED");
}
