import type { RequestHandler } from 'express';

export const schoolScopeMiddleware: RequestHandler = (
  request,
  _response,
  next,
) => {
  if (!request.identity) {
    next();
    return;
  }

  request.schoolContext = {
    schoolId: request.identity.schoolId,
    branchId: request.identity.branchId,
    academicSessionId: request.identity.academicSessionId,
    isPlatformAdmin: request.identity.isPlatformAdmin,
  };
  next();
};
