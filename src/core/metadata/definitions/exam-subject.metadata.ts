import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const examSubjectMetadata = definePhase6Entity(
  'examSubjects',
  'Exam Subject',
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
    field('maximumMarks', 'Maximum Marks', 'decimal', {
      required: true,
      min: 0,
    }),
  ],
);
