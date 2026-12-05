import { field } from './helpers.js';
import { definePhase6Entity } from './phase6-entity.helpers.js';

export const gradeMetadata = definePhase6Entity(
  'grades',
  'Grade',
  'examinations',
  [
    field('id', 'Grade ID', 'readonly', {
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
    field('name', 'Grade Name', 'text', { required: true, searchable: true }),
    field('minimumPercentage', 'Minimum Percentage', 'percentage', {
      required: true,
      min: 0,
      max: 100,
    }),
    field('maximumPercentage', 'Maximum Percentage', 'percentage', {
      required: true,
      min: 0,
      max: 100,
    }),
  ],
);
