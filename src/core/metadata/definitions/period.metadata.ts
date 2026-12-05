import { field } from './helpers.js';
import { definePhase6Entity } from './phase6-entity.helpers.js';

export const periodMetadata = definePhase6Entity(
  'periods',
  'Period',
  'academics',
  [
    field('id', 'Period ID', 'readonly', {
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
    field('name', 'Period Name', 'text', { required: true, searchable: true }),
    field('startTime', 'Start Time', 'time', { required: true }),
    field('endTime', 'End Time', 'time', { required: true }),
    field('status', 'Status', 'select', {
      defaultValue: 'active',
      filterable: true,
      options: ['active', 'inactive'].map((value) => ({ label: value, value })),
    }),
  ],
);
