import type { Types } from 'mongoose';

export interface AuthenticatedIdentity {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  roles: string[];
  permissions: string[];
  userId: Types.ObjectId;
  schoolId: Types.ObjectId | null;
  branchId: Types.ObjectId | null;
  academicSessionId: Types.ObjectId | null;
  isPlatformAdmin: boolean;
  roleKeys: string[];
}
