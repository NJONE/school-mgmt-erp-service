import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const timetableMetadata = definePhase6Entity(
  'timetables',
  'Timetable',
  'academics',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('name', 'Timetable Name', 'text', {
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
    field('effectiveDate', 'Effective Date', 'date', {
      required: true,
      sortable: true,
      filterable: true,
    }),
    field('status', 'Status', 'select', {
      required: true,
      defaultValue: 'draft',
      filterable: true,
      options: ['draft', 'active', 'inactive'].map((value) => ({
        label: value,
        value,
      })),
    }),
  ],
);
