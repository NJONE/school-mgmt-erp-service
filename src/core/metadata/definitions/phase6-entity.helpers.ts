import { baseEntity, field } from './helpers.js';
import type { EntityMetadata } from '../interfaces/metadata.js';

type Phase6Field = EntityMetadata['fields'][number];

const referenceLookups = {
  tenantId: {
    entity: 'tenants',
    valueField: 'id',
    labelField: 'name',
  },
  schoolId: {
    entity: 'schools',
    valueField: 'id',
    labelField: 'name',
  },
  branchId: {
    entity: 'branches',
    valueField: 'id',
    labelField: 'name',
  },
  academicSessionId: {
    entity: 'academicSessions',
    valueField: 'id',
    labelField: 'name',
  },
  studentId: {
    entity: 'students',
    valueField: 'id',
    labelField: 'fullName',
  },
  staffId: {
    entity: 'staff',
    valueField: 'id',
    labelField: 'fullName',
  },
  teacherId: {
    entity: 'staff',
    valueField: 'id',
    labelField: 'fullName',
  },
  classId: {
    entity: 'classes',
    valueField: 'id',
    labelField: 'name',
  },
  sectionId: {
    entity: 'sections',
    valueField: 'id',
    labelField: 'name',
  },
  subjectId: {
    entity: 'subjects',
    valueField: 'id',
    labelField: 'name',
  },
  periodId: {
    entity: 'periods',
    valueField: 'id',
    labelField: 'name',
  },
  examId: {
    entity: 'examinations',
    valueField: 'id',
    labelField: 'name',
  },
  assignmentId: {
    entity: 'assignments',
    valueField: 'id',
    labelField: 'title',
  },
  attendanceId: {
    entity: 'studentAttendance',
    valueField: 'id',
    labelField: 'status',
  },
  leaveTypeId: {
    entity: 'leaveTypes',
    valueField: 'id',
    labelField: 'name',
  },
  publishedBy: {
    entity: 'users',
    valueField: 'id',
    labelField: 'displayName',
  },
} satisfies Record<string, NonNullable<Phase6Field['lookup']>>;

function referenceFields(fields: Phase6Field[]): Phase6Field[] {
  const resolvedFields = [...fields];
  const existingKeys = new Set(fields.map((item) => item.key));

  for (const originalField of fields) {
    if (originalField.type !== 'reference') continue;

    const lookup =
      originalField.lookup ??
      referenceLookups[originalField.key as keyof typeof referenceLookups];
    if (!lookup) {
      throw new Error(
        `Missing lookup configuration for reference field "${originalField.key}"`,
      );
    }

    const fieldIndex = resolvedFields.indexOf(originalField);
    resolvedFields[fieldIndex] = { ...originalField, lookup };

    const nameKey = `${originalField.key.replace(/Id$/, '')}Name`;
    if (!existingKeys.has(nameKey)) {
      resolvedFields.push(
        referenceNameField(nameKey, `${originalField.label} Name`),
      );
      existingKeys.add(nameKey);
    }
  }

  return resolvedFields;
}

export function commonId() {
  return field('id', 'Record ID', 'readonly', {
    readonly: true,
    visibleInForm: false,
  });
}

export function tenantIdField() {
  return field('tenantId', 'Tenant', 'reference', {
    readonly: true,
    visibleInForm: false,
    filterable: true,
    lookup: { entity: 'tenants', valueField: 'id', labelField: 'name' },
  });
}

export function schoolField() {
  return field('schoolId', 'School', 'reference', {
    required: true,
    filterable: true,
    lookup: { entity: 'schools', valueField: 'id', labelField: 'name' },
  });
}

export function branchField() {
  return field('branchId', 'Branch', 'reference', {
    filterable: true,
    lookup: { entity: 'branches', valueField: 'id', labelField: 'name' },
  });
}

export function academicSessionField() {
  return field('academicSessionId', 'Academic Session', 'reference', {
    required: true,
    lookup: {
      entity: 'academicSessions',
      valueField: 'id',
      labelField: 'name',
    },
    filterable: true,
  });
}

export function classField() {
  return field('classId', 'Class', 'reference', {
    required: true,
    lookup: { entity: 'classes', valueField: 'id', labelField: 'name' },
    filterable: true,
  });
}

export function subjectField() {
  return field('subjectId', 'Subject', 'reference', {
    required: true,
    lookup: { entity: 'subjects', valueField: 'id', labelField: 'name' },
    filterable: true,
  });
}

export function referenceNameField(key: string, label: string) {
  return field(key, label, 'readonly', {
    readonly: true,
    visibleInForm: false,
    visibleInTable: true,
    importable: false,
  });
}

export function definePhase6Entity(
  entity: string,
  title: string,
  module: string,
  fields: EntityMetadata['fields'][number][],
  columns?: string[],
): EntityMetadata {
  const resolvedFields = referenceFields(fields);
  const tableColumns = resolvedFields
    .filter((item) =>
      [
        'code',
        'name',
        'title',
        'studentId',
        'staffId',
        'examId',
        'status',
        'date',
        'marksObtained',
        'grade',
        'classId',
        'sectionId',
        'subjectId',
        'periodId',
        'dayOfWeek',
      ].includes(item.key),
    )
    .map((item) => item.key);
  if (tableColumns.length === 0) {
    tableColumns.push(
      ...resolvedFields
        .slice(4, 7)
        .map((item) => item.key)
        .filter((key) => key !== 'id'),
    );
  }
  return baseEntity({
    entity,
    title,
    pluralTitle: `${title}s`,
    description: `${title} records scoped to tenant, school, branch, and academic session where applicable.`,
    module,
    scopes: {
      schoolScoped: true,
      branchScoped: true,
      academicSessionScoped: true,
    },
    fields: resolvedFields,
    tabs: [
      {
        title: 'Details',
        sections: [
          {
            title: 'Record',
            columns: 2,
            fields: resolvedFields
              .filter(
                (item) =>
                  !['id', 'tenantId', 'createdAt', 'updatedAt'].includes(
                    item.key,
                  ) && item.visibleInForm !== false,
              )
              .map((item) => ({ field: item.key })),
          },
        ],
      },
    ],
    columns:
      columns ??
      (tableColumns.length > 0
        ? tableColumns
        : resolvedFields
            .filter((item) => item.key !== 'id')
            .slice(0, 3)
            .map((item) => item.key)),
    filters: resolvedFields
      .filter((item) => item.filterable)
      .map((item) => item.key),
    searchFields: resolvedFields
      .filter((item) => item.searchable)
      .map((item) => item.key),
    displayField:
      resolvedFields.find((item) => item.searchable)?.key ??
      resolvedFields.find((item) => item.key !== 'id')?.key ??
      'id',
  });
}
