import { field } from './helpers.js';
import { definePhase6Entity } from './phase6-entity.helpers.js';

export const staffAttendanceMetadata = definePhase6Entity(
  'staffAttendance',
  'Staff Attendance',
  'attendance',
  [
    field('id', 'Attendance ID', 'readonly', {
      readonly: true,
      visibleInForm: false,
    }),
    field('tenantId', 'Tenant', 'reference', {
      readonly: true,
      visibleInForm: false,
    }),
    field('schoolId', 'School', 'reference', {
      required: true,
      filterable: true,
      lookup: { entity: 'schools', valueField: 'id', labelField: 'name' },
    }),
    field('branchId', 'Branch', 'reference', { filterable: true }),
    field('staffId', 'Staff', 'reference', {
      required: true,
      filterable: true,
    }),
    field('date', 'Attendance Date', 'date', {
      required: true,
      sortable: true,
      filterable: true,
    }),
    field('checkIn', 'Check In', 'datetime'),
    field('checkOut', 'Check Out', 'datetime'),
    field('status', 'Status', 'select', {
      required: true,
      filterable: true,
      options: ['present', 'absent', 'late', 'leave'].map((value) => ({
        label: value,
        value,
      })),
    }),
  ],
);
