import { field } from './helpers.js';
import { definePhase6Entity } from './phase6-entity.helpers.js';

export const resultMetadata = definePhase6Entity(
  'results',
  'Result',
  'examinations',
  [
    field('id', 'Result ID', 'readonly', {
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
    field('academicSessionId', 'Academic Session', 'reference', {
      required: true,
      filterable: true,
      lookup: {
        entity: 'academicSessions',
        valueField: 'id',
        labelField: 'name',
      },
    }),
    field('studentId', 'Student', 'reference', {
      required: true,
      filterable: true,
      lookup: { entity: 'students', valueField: 'id', labelField: 'fullName' },
    }),
    field('examId', 'Examination', 'reference', {
      required: true,
      filterable: true,
    }),
    field('percentage', 'Percentage', 'percentage', {
      required: true,
      min: 0,
      max: 100,
    }),
    field('grade', 'Grade', 'text', { required: true, filterable: true }),
    field('status', 'Status', 'select', {
      required: true,
      defaultValue: 'draft',
      filterable: true,
      options: ['draft', 'published', 'withheld'].map((value) => ({
        label: value,
        value,
      })),
    }),
  ],
);
