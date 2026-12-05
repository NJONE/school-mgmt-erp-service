import { field } from './helpers.js';
import { definePhase6Entity } from './phase6-entity.helpers.js';

export const examinationMetadata = definePhase6Entity(
  'examinations',
  'Examination',
  'examinations',
  [
    field('id', 'Exam ID', 'readonly', {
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
    field('name', 'Examination Name', 'text', {
      required: true,
      searchable: true,
      sortable: true,
    }),
    field('code', 'Examination Code', 'text', {
      required: true,
      unique: true,
      searchable: true,
    }),
    field('startDate', 'Start Date', 'date', {
      required: true,
      filterable: true,
    }),
    field('endDate', 'End Date', 'date', { required: true, filterable: true }),
    field('status', 'Status', 'select', {
      required: true,
      defaultValue: 'draft',
      filterable: true,
      options: ['draft', 'scheduled', 'ongoing', 'completed', 'published'].map(
        (value) => ({ label: value, value }),
      ),
    }),
  ],
);
