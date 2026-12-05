import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const attendanceCorrectionMetadata = definePhase6Entity(
  'attendanceCorrections',
  'Attendance Correction',
  'attendance',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('studentId', 'Student', 'reference', {
      required: true,
      filterable: true,
    }),
    field('attendanceId', 'Attendance Record', 'reference', {
      required: true,
      filterable: true,
    }),
    field('previousStatus', 'Previous Status', 'text', { required: true }),
    field('newStatus', 'New Status', 'text', { required: true }),
    field('reason', 'Reason', 'textarea', { required: true, maxLength: 2000 }),
  ],
);
