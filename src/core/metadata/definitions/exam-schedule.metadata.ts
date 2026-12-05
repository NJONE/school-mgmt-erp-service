import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const examScheduleMetadata = definePhase6Entity(
  'examSchedules',
  'Exam Schedule',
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
    field('classId', 'Class', 'reference', {
      required: true,
      filterable: true,
    }),
    field('examDate', 'Exam Date', 'date', {
      required: true,
      sortable: true,
      filterable: true,
    }),
    field('startTime', 'Start Time', 'time', { required: true }),
    field('endTime', 'End Time', 'time', { required: true }),
  ],
);
