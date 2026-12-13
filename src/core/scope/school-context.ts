import type { Types } from 'mongoose';

export interface SchoolContext {
  schoolId: Types.ObjectId | null;
  branchId: Types.ObjectId | null;
  academicSessionId: Types.ObjectId | null;
  isPlatformAdmin: boolean;
}
