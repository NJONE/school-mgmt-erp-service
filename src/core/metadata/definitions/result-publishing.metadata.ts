import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const resultPublishingMetadata = definePhase6Entity(
  'resultPublishing',
  'Result Publishing',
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
    field('publishedAt', 'Published At', 'datetime', {
      sortable: true,
      filterable: true,
    }),
    field('publishedBy', 'Published By', 'reference', { required: true }),
    field('status', 'Status', 'select', {
      required: true,
      defaultValue: 'draft',
      filterable: true,
      options: ['draft', 'published', 'reversed'].map((value) => ({
        label: value,
        value,
      })),
    }),
  ],
);
