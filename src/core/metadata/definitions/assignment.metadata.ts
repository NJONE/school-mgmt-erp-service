import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const assignmentMetadata = definePhase6Entity(
  'assignments',
  'Assignment',
  'academics',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('title', 'Assignment Title', 'text', {
      required: true,
      searchable: true,
      sortable: true,
    }),
    field('classId', 'Class', 'reference', {
      required: true,
      filterable: true,
    }),
    field('sectionId', 'Section', 'reference', {
      required: true,
      filterable: true,
    }),
    field('subjectId', 'Subject', 'reference', {
      required: true,
      filterable: true,
    }),
    field('totalMarks', 'Total Marks', 'decimal', { required: true, min: 0 }),
    field('dueDate', 'Due Date', 'date', {
      required: true,
      sortable: true,
      filterable: true,
    }),
  ],
  ['title', 'className', 'sectionName', 'subjectName'],  
);
