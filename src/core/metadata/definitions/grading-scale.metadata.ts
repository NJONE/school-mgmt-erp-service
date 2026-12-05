import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
} from './phase6-entity.helpers.js';

export const gradingScaleMetadata = definePhase6Entity(
  'gradingScales',
  'Grading Scale',
  'examinations',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    field('name', 'Grading Scale Name', 'text', {
      required: true,
      searchable: true,
      sortable: true,
    }),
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
