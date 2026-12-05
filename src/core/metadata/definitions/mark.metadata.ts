import { field } from './helpers.js';
import { definePhase6Entity } from './phase6-entity.helpers.js';

export const markMetadata = definePhase6Entity(
  'marks',
  'Mark',
  'examinations',
  [
    field('id', 'Mark ID', 'readonly', {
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
    }),
    field('studentId', 'Student', 'reference', {
      required: true,
      filterable: true,
    }),
    field('examId', 'Examination', 'reference', {
      required: true,
      filterable: true,
    }),
    field('subjectId', 'Subject', 'reference', {
      required: true,
      filterable: true,
    }),
    field('marksObtained', 'Marks Obtained', 'decimal', {
      required: true,
      min: 0,
      precision: 6,
      scale: 2,
    }),
    field('maximumMarks', 'Maximum Marks', 'decimal', {
      required: true,
      min: 0,
      precision: 6,
      scale: 2,
    }),
  ],
);
