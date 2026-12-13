import type { FilterQuery } from 'mongoose';
import type { EntityMetadata } from '../metadata/interfaces/metadata.js';
import { AppError } from '../errors/app-error.js';
import type { SchoolContext } from './school-context.js';

export function scopeFilter(
  context: SchoolContext,
  metadata: Pick<
    EntityMetadata,
    'entityCode' | 'schoolScoped' | 'branchScoped' | 'academicSessionScoped'
  >,
): FilterQuery<Record<string, unknown>> {
  if (context.isPlatformAdmin) return {};
  if (!context.schoolId) {
    throw new AppError('School context is required', 403);
  }
  if (metadata.entityCode === 'schools') {
    return { _id: context.schoolId };
  }

  const filter: FilterQuery<Record<string, unknown>> = {};
  if (metadata.schoolScoped) filter.schoolId = context.schoolId;
  if (metadata.branchScoped && context.branchId) {
    filter.branchId = context.branchId;
  }
  if (metadata.academicSessionScoped && context.academicSessionId) {
    filter.academicSessionId = context.academicSessionId;
  }
  return filter;
}
