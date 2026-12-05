import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const attendanceLeaveMappingMetadata = definePhase6Entity(
  'attendanceLeaveMappings',
  'Attendance Leave Mapping',
  'attendance',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('leaveTypeId', 'Leave Type', 'reference', {
      required: true,
      filterable: true,
    }),
    field('attendanceStatus', 'Attendance Status', 'select', {
      required: true,
      filterable: true,
      options: ['present', 'absent', 'late', 'excused'].map((value) => ({
        label: value,
        value,
      })),
    }),
  ],
);
