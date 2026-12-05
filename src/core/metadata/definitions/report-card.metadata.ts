import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const reportCardMetadata = definePhase6Entity(
  'reportCards',
  'Report Card',
  'examinations',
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
    field('examId', 'Examination', 'reference', {
      required: true,
      filterable: true,
    }),
    field('classId', 'Class', 'reference', {
      required: true,
      filterable: true,
    }),
    field('percentage', 'Percentage', 'percentage', {
      required: true,
      min: 0,
      max: 100,
    }),
    field('status', 'Status', 'select', {
      required: true,
      defaultValue: 'draft',
      filterable: true,
      options: ['draft', 'generated', 'published'].map((value) => ({
        label: value,
        value,
      })),
    }),
  ],
);
