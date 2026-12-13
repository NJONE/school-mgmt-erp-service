import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const lessonPlanMetadata = definePhase6Entity(
  'lessonPlans',
  'Lesson Plan',
  'academics',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('title', 'Lesson Plan Title', 'text', {
      required: true,
      searchable: true,
      sortable: true,
    }),
    field('classId', 'Class', 'reference', {
      required: true,
      filterable: true,
    }),
    field('sectionId', 'Section', 'reference', { filterable: true }),
    field('subjectId', 'Subject', 'reference', {
      required: true,
      filterable: true,
    }),
    field('teacherId', 'Teacher', 'reference', {
      required: true,
      filterable: true,
      lookup: { entity: 'staff', valueField: 'id', labelField: 'firstName' },
    }),
    field('planDate', 'Plan Date', 'date', {
      required: true,
      sortable: true,
      filterable: true,
    }),
    field('content', 'Lesson Content', 'richtext', { required: true }),
  ],
);
