import { field } from './helpers.js';
import { definePhase6Entity } from './phase6-entity.helpers.js';

export const timetableEntryMetadata = definePhase6Entity(
  'timetableEntries',
  'Timetable Entry',
  'academics',
  [
    field('id', 'Entry ID', 'readonly', {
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
    }),
    field('branchId', 'Branch', 'reference', { filterable: true }),
    field('academicSessionId', 'Academic Session', 'reference', {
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
    field('subjectId', 'Subject', 'reference', {
      required: true,
      filterable: true,
    }),
    field('teacherId', 'Teacher', 'reference', {
      required: true,
      filterable: true,
    }),
    field('periodId', 'Period', 'reference', { required: true }),
    field('dayOfWeek', 'Day of Week', 'integer', {
      required: true,
      min: 1,
      max: 7,
      filterable: true,
    }),
  ],
);
