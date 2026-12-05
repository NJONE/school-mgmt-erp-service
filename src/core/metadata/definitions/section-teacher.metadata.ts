import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
  classField,
} from './phase6-entity.helpers.js';

export const sectionTeacherMetadata = definePhase6Entity(
  'sectionTeachers',
  'Section Teacher',
  'academics',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    classField(),
    field('sectionId', 'Section', 'reference', {
      required: true,
      filterable: true,
    }),
    field('teacherId', 'Teacher', 'reference', {
      required: true,
      filterable: true,
    }),
    field('isClassTeacher', 'Class Teacher', 'boolean', {
      defaultValue: false,
      filterable: true,
    }),
  ],
);
