import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
  classField,
  subjectField,
} from './phase6-entity.helpers.js';

export const teacherSubjectMetadata = definePhase6Entity(
  'teacherSubjects',
  'Teacher Subject',
  'academics',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('teacherId', 'Teacher', 'reference', {
      required: true,
      filterable: true,
      lookup: { entity: 'staff', valueField: 'id', labelField: 'firstName' },
    }),
    subjectField(),
    classField(),
  ],
  ['teacherName', 'subjectName', 'className']
);
