import type { SchoolContext } from '../core/scope/school-context.js';
import type { AuthenticatedIdentity } from '../core/authentication/identity.js';

declare global {
  namespace Express {
    interface Request {
      schoolContext?: SchoolContext;
      identity?: AuthenticatedIdentity;
      id?: string | number;
    }
  }
}

export {};
