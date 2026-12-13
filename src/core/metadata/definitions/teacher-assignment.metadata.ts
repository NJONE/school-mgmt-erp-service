import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const teacherAssignmentMetadata = definePhase6Entity(
  'teacherAssignments',
  'Teacher Assignment',
  'academics',
  [
    commonId(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('teacherId', 'Teacher', 'reference', {
      required: true,
      filterable: true,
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
  ],
);
