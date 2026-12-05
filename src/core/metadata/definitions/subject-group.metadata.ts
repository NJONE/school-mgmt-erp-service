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

export const subjectGroupMetadata = definePhase6Entity(
  'subjectGroups',
  'Subject Group',
  'academics',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('name', 'Subject Group Name', 'text', {
      required: true,
      searchable: true,
      sortable: true,
    }),
    classField(),
    field('status', 'Status', 'select', {
      required: true,
      defaultValue: 'active',
      filterable: true,
      options: ['active', 'inactive'].map((value) => ({ label: value, value })),
    }),
  ],
);
