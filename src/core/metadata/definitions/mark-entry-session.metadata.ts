import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const markEntrySessionMetadata = definePhase6Entity(
  'markEntrySessions',
  'Mark Entry Session',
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
    field('subjectId', 'Subject', 'reference', {
      required: true,
      filterable: true,
    }),
    field('status', 'Status', 'select', {
      required: true,
      defaultValue: 'open',
      filterable: true,
      options: ['open', 'locked', 'submitted', 'approved'].map((value) => ({
        label: value,
        value,
      })),
    }),
  ],
);
