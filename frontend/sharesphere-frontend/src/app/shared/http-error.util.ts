import { HttpErrorResponse } from '@angular/common/http';

export function describeHttpError(err: unknown): string {
  if (!err) return 'Unknown error';

  if (err instanceof HttpErrorResponse) {
    // Prefer backend JSON message
    const message =
      (typeof err.error === 'string' && err.error) ||
      (err.error && typeof err.error === 'object' && (err.error.message || err.error.error)) ||
      err.message;

    return `${err.status || 0} ${err.statusText || ''}`.trim() + (message ? `: ${message}` : '');
  }

  if (err instanceof Error) return err.message;
  return String(err);
}

