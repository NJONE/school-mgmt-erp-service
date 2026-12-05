import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
} from './phase6-entity.helpers.js';

export const examTypeMetadata = definePhase6Entity(
  'examTypes',
  'Exam Type',
  'examinations',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    field('name', 'Exam Type Name', 'text', {
      required: true,
      searchable: true,
      sortable: true,
    }),
    field('code', 'Exam Type Code', 'text', {
      required: true,
      unique: true,
      searchable: true,
    }),
  ],
);
