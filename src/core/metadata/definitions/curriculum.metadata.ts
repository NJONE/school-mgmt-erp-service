import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const curriculumMetadata = definePhase6Entity(
  'curriculum',
  'Curriculum',
  'academics',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('name', 'Curriculum Name', 'text', {
      required: true,
      searchable: true,
      sortable: true,
    }),
    field('classId', 'Class', 'reference', {
      required: true,
      filterable: true,
    }),
    field('subjectId', 'Subject', 'reference', {
      required: true,
      filterable: true,
    }),
    field('description', 'Description', 'richtext'),
  ],
);
