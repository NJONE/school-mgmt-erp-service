import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const examRegistrationMetadata = definePhase6Entity(
  'examRegistrations',
  'Exam Registration',
  'examinations',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('examId', 'Examination', 'reference', {
      required: true,
      filterable: true,
    }),
    field('studentId', 'Student', 'reference', {
      required: true,
      filterable: true,
    }),
    field('registrationNumber', 'Registration Number', 'text', {
      required: true,
      searchable: true,
    }),
    field('status', 'Status', 'select', {
      required: true,
      defaultValue: 'registered',
      filterable: true,
      options: ['registered', 'present', 'absent', 'cancelled'].map(
        (value) => ({ label: value, value }),
      ),
    }),
  ],
);
