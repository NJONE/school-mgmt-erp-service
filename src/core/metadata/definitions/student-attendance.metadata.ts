import { field } from './helpers.js';
import { definePhase6Entity } from './phase6-entity.helpers.js';

export const studentAttendanceMetadata = definePhase6Entity(
  'studentAttendance',
  'Student Attendance',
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
    field('academicSessionId', 'Academic Session', 'reference', {
      required: true,
      filterable: true,
    }),
    field('studentId', 'Student', 'reference', {
      required: true,
      filterable: true,
    }),
    field('classId', 'Class', 'reference', {
      required: true,
      filterable: true,
    }),
    field('sectionId', 'Section', 'reference', {
      required: true,
      filterable: true,
    }),
    field('date', 'Attendance Date', 'date', {
      required: true,
      sortable: true,
      filterable: true,
    }),
    field('status', 'Status', 'select', {
      required: true,
      filterable: true,
      options: ['present', 'absent', 'late', 'excused'].map((value) => ({
        label: value,
        value,
      })),
    }),
    field('remarks', 'Remarks', 'textarea', { maxLength: 1000 }),
  ],
);
