import { HttpInterceptorFn } from '@angular/common/http';
import { readXsrfToken } from '../utils/xsrf-token';

const unsafeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const xsrfToken = unsafeMethods.has(req.method.toUpperCase())
    ? readXsrfToken(document.cookie)
    : null;

  const clonedRequest = req.clone({
    withCredentials: true,
    setHeaders: xsrfToken ? { 'X-XSRF-TOKEN': xsrfToken } : {}
  });

  return next(clonedRequest);
};
