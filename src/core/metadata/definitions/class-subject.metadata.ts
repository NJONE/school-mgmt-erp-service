import { field } from './helpers.js';
import {
  definePhase6Entity,
  commonId,
  schoolField,
  branchField,
  academicSessionField,
  classField,
  subjectField,
  referenceNameField,
} from './phase6-entity.helpers.js';

export const classSubjectMetadata = definePhase6Entity(
  'classSubjects',
  'Class Subject',
  'academics',
  [
    commonId(),
    schoolField(),
    referenceNameField('schoolName', 'School Name'),
    branchField(),
    referenceNameField('branchName', 'Branch Name'),
    academicSessionField(),
    referenceNameField('academicSessionName', 'Academic Session Name'),
    classField(),
    referenceNameField('className', 'Class Name'),
    subjectField(),
    referenceNameField('subjectName', 'Subject Name'),
    field('isCompulsory', 'Compulsory', 'boolean', {
      defaultValue: true,
      filterable: true,
    }),
  ],
  [
    'schoolId',
    'schoolName',
    'branchId',
    'branchName',
    'academicSessionId',
    'academicSessionName',
    'classId',
    'className',
    'subjectId',
    'subjectName',
    'isCompulsory',
  ],
);
