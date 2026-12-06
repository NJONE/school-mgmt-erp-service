import { baseEntity, field } from './helpers.js';
import type { EntityMetadata } from '../interfaces/metadata.js';

export { referenceNameField } from './helpers.js';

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

export function definePhase6Entity(
  entity: string,
  title: string,
  module: string,
  fields: EntityMetadata['fields'][number][],
  columns?: string[],
): EntityMetadata {
  const tableColumns = fields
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
      ...fields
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
    fields,
    tabs: [
      {
        title: 'Details',
        sections: [
          {
            title: 'Record',
            columns: 2,
            fields: fields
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
        : fields
            .filter((item) => item.key !== 'id')
            .slice(0, 3)
            .map((item) => item.key)),
    filters: fields.filter((item) => item.filterable).map((item) => item.key),
    searchFields: fields
      .filter((item) => item.searchable)
      .map((item) => item.key),
    displayField:
      fields.find((item) => item.searchable)?.key ??
      fields.find((item) => item.key !== 'id')?.key ??
      'id',
  });
}
