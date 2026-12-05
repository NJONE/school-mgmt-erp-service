import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  tenantIdField,
  schoolField,
  branchField,
  academicSessionField,
} from './phase6-entity.helpers.js';

export const attendanceRuleMetadata = definePhase6Entity(
  'attendanceRules',
  'Attendance Rule',
  'attendance',
  [
    commonId(),
    tenantIdField(),
    schoolField(),
    branchField(),
    academicSessionField(),
    field('name', 'Rule Name', 'text', {
      required: true,
      searchable: true,
      sortable: true,
    }),
    field('minimumPercentage', 'Minimum Percentage', 'percentage', {
      required: true,
      min: 0,
      max: 100,
    }),
    field('lateThresholdMinutes', 'Late Threshold Minutes', 'integer', {
      min: 0,
    }),
  ],
);
