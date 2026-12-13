import type {
  EntityMetadata,
  EntityPermissionMetadata,
  FieldMetadata,
  FormTabMetadata,
  RelationMetadata,
} from '../interfaces/metadata.js';

export function field(
  key: string,
  label: string,
  type: FieldMetadata['type'],
  options: Partial<FieldMetadata> = {},
): FieldMetadata {
  return {
    key,
    label,
    type,
    visibleInForm: true,
    visibleInTable: false,
    searchable: false,
    sortable: false,
    filterable: false,
    exportable: true,
    importable: true,
    ...options,
  };
}

const referenceLookups = {
  schoolId: ['schools', 'name'],
  branchId: ['branches', 'name'],
  academicSessionId: ['academicSessions', 'name'],
  classId: ['classes', 'name'],
  classTeacherId: ['staff', 'fullName'],
  studentId: ['students', 'fullName'],
  staffId: ['staff', 'fullName'],
  teacherId: ['staff', 'fullName'],
  reportsToStaffId: ['staff', 'fullName'],
  assignedToStaffId: ['staff', 'fullName'],
  sectionId: ['sections', 'name'],
  subjectId: ['subjects', 'name'],
  periodId: ['periods', 'name'],
  examId: ['examinations', 'name'],
  primaryGuardianId: ['parents', 'fullName'],
  emergencyContactId: ['parents', 'fullName'],
  assignmentId: ['assignments', 'title'],
  attendanceId: ['studentAttendance', 'status'],
  leaveTypeId: ['leaveTypes', 'name'],
  publishedBy: ['users', 'displayName'],
  paymentId: ['feePayments', 'referenceNumber'],
  payrollRunId: ['payrollRuns', 'period'],
  bookId: ['books', 'title'],
  bookCopyId: ['bookCopies', 'barcode'],
  memberId: ['libraryMembers', 'membershipNumber'],
  vehicleId: ['vehicles', 'name'],
  itemId: ['inventoryItems', 'name'],
  structureId: ['feeStructures', 'name'],
  categoryId: ['feeCategories', 'name'],
  studentFeeId: ['studentFees', 'id'],
  financialYearId: ['financialYears', 'name'],
  journalEntryId: ['journalEntries', 'entryNumber'],
  accountId: ['accounts', 'code'],
  bankAccountId: ['bankAccounts', 'name'],
  payrollEntryId: ['payrollEntries', 'id'],
  bookIssueId: ['bookIssues', 'id'],
  routeId: ['transportRoutes', 'name'],
  transportRouteId: ['transportRoutes', 'name'],
  stopId: ['transportStops', 'name'],
  transportStopId: ['transportStops', 'name'],
  scholarshipId: ['scholarships', 'name'],
  discountId: ['feeDiscounts', 'name'],
  supplierId: ['suppliers', 'name'],
  purchaseOrderId: ['purchaseOrders', 'orderNumber'],
  inventoryItemId: ['inventoryItems', 'name'],
  assetCategoryId: ['assetCategories', 'name'],
  assetId: ['assets', 'name'],
  recipientId: ['users', 'displayName'],
  reportDefinitionId: ['reportDefinitions', 'name'],
  planId: ['subscriptionPlans', 'name'],
  templateId: ['documentTemplates', 'name'],
  announcementId: ['announcements', 'title'],
  notificationId: ['notifications', 'id'],
  threadId: ['messageThreads', 'subject'],
  senderId: ['users', 'displayName'],
  subscriptionId: ['subscriptions', 'id'],
  invoiceId: ['subscriptionInvoices', 'invoiceNumber'],
} as const satisfies Record<string, readonly [string, string]>;

const contextualReferenceLookups = {
  'incomeTransactions.categoryId': ['incomeCategories', 'name'],
} as const satisfies Record<string, readonly [string, string]>;

const referenceLookupFilters = {
  classTeacherId: { designation: 'Teacher' },
  teacherId: { designation: 'Teacher' },
} as const;

export function referenceNameField(key: string, label: string): FieldMetadata {
  return field(key, label, 'readonly', {
    readonly: true,
    visibleInForm: false,
    visibleInTable: true,
    importable: false,
  });
}

function referenceNameKey(key: string): string {
  return key.endsWith('Id') ? `${key.slice(0, -2)}Name` : `${key}Name`;
}

export function resolveReferenceFields(
  entity: string,
  fields: FieldMetadata[],
): FieldMetadata[] {
  const resolved: FieldMetadata[] = [];
  const existingKeys = new Set(fields.map((item) => item.key));

  for (const originalField of fields) {
    if (originalField.type !== 'reference') {
      resolved.push(originalField);
      continue;
    }

    const lookupDefinition =
      contextualReferenceLookups[
        `${entity}.${originalField.key}` as keyof typeof contextualReferenceLookups
      ] ?? referenceLookups[originalField.key as keyof typeof referenceLookups];
    const lookup =
      originalField.lookup ??
      (lookupDefinition
        ? {
            entity: lookupDefinition[0],
            valueField: 'id',
            labelField: lookupDefinition[1],
          }
        : undefined);
    const fieldFilters =
      referenceLookupFilters[
        originalField.key as keyof typeof referenceLookupFilters
      ];
    const resolvedLookup =
      lookup && fieldFilters
        ? { ...lookup, filters: { ...lookup.filters, ...fieldFilters } }
        : lookup;
    resolved.push({
      ...originalField,
      ...(resolvedLookup ? { lookup: resolvedLookup } : {}),
    });

    const nameKey = referenceNameKey(originalField.key);
    if (!existingKeys.has(nameKey)) {
      resolved.push(referenceNameField(nameKey, `${originalField.label} Name`));
      existingKeys.add(nameKey);
    }
  }

  return resolved;
}

export function baseEntity(input: {
  entity: string;
  title: string;
  pluralTitle: string;
  description: string;
  module: string;
  entityType?: EntityMetadata['entityType'];
  scopes?: Partial<
    Pick<
      EntityMetadata,
      'schoolScoped' | 'branchScoped' | 'academicSessionScoped'
    >
  >;
  fields: FieldMetadata[];
  relationships?: RelationMetadata[];
  tabs: FormTabMetadata[];
  columns: string[];
  filters?: string[];
  searchFields?: string[];
  displayField?: string;
  permissions?: EntityPermissionMetadata[];
}): EntityMetadata {
  const code = input.entity;
  const resolvedFields = resolveReferenceFields(code, input.fields);
  const scope = {
    schoolScoped: true,
    branchScoped: false,
    academicSessionScoped: false,
    ...input.scopes,
  };
  return {
    entity: code,
    entityCode: code,
    title: input.title,
    pluralTitle: input.pluralTitle,
    description: input.description,
    module: input.module,
    apiEndpoint: `/entities/${code}`,
    collectionName: code.replace(
      /[A-Z]/g,
      (letter) => `_${letter.toLowerCase()}`,
    ),
    primaryKey: 'id',
    version: 1,
    schoolScoped: scope.schoolScoped,
    branchScoped: scope.branchScoped,
    academicSessionScoped: scope.academicSessionScoped,
    entityType: input.entityType ?? 'master',
    fields: resolvedFields,
    relationships: input.relationships ?? [],
    permissions: input.permissions ?? [
      { action: 'create', permission: `${code}.create` },
      { action: 'read', permission: `${code}.read` },
      { action: 'update', permission: `${code}.update` },
      { action: 'delete', permission: `${code}.delete` },
      { action: 'export', permission: `${code}.export` },
      { action: 'import', permission: `${code}.import` },
    ],
    formLayout: { tabs: input.tabs },
    tableLayout: {
      columns: input.columns.map((key) => ({ field: key })),
      pageSize: 20,
      selectable: true,
    },
    filterLayout: {
      fields: (input.filters ?? []).map((key) => ({ field: key })),
    },
    features: {
      create: true,
      read: true,
      update: true,
      delete: true,
      import: true,
      export: true,
    },
    audit: { enabled: true, trackChanges: true },
    import: {
      enabled: true,
      templateFields: resolvedFields
        .filter((item) => item.importable)
        .map((item) => item.key),
    },
    export: { enabled: true, formats: ['csv', 'xlsx', 'json'] },
    navigation: {
      label: input.pluralTitle,
      route: `/admin/${code}`,
      order: 10,
    },
    displayField:
      input.displayField ??
      resolvedFields.find((item) => item.type === 'text')?.key ??
      'id',
    searchFields: input.searchFields ?? [],
    defaultSort: {
      field: resolvedFields.find((item) => item.sortable)?.key ?? 'id',
      order: 'asc',
    },
    defaultPageSize: 20,
    maxPageSize: 100,
  };
}
