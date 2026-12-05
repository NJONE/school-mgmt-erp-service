import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const homeworkMetadata = definePhase6Entity(
  'homework',
  'Homework',
  'academics',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('title', 'Homework Title', 'text', {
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
    field('dueDate', 'Due Date', 'date', {
      required: true,
      sortable: true,
      filterable: true,
    }),
    field('instructions', 'Instructions', 'richtext'),
  ],
);
