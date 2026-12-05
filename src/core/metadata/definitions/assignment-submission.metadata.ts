import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const assignmentSubmissionMetadata = definePhase6Entity(
  'assignmentSubmissions',
  'Assignment Submission',
  'academics',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('assignmentId', 'Assignment', 'reference', {
      required: true,
      filterable: true,
    }),
    field('studentId', 'Student', 'reference', {
      required: true,
      filterable: true,
    }),
    field('submittedAt', 'Submitted At', 'datetime', {
      sortable: true,
      filterable: true,
    }),
    field('marksObtained', 'Marks Obtained', 'decimal', { min: 0 }),
    field('status', 'Status', 'select', {
      required: true,
      defaultValue: 'submitted',
      filterable: true,
      options: ['draft', 'submitted', 'late', 'graded', 'returned'].map(
        (value) => ({ label: value, value }),
      ),
    }),
  ],
);
