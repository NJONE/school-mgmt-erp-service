import { describe, expect, it } from 'vitest';
import { metadataModelRegistry } from '../../src/core/crud/metadata-model-registry.js';
import { initialEntityMetadata } from '../../src/core/metadata/definitions/index.js';
import { MetadataRegistryService } from '../../src/core/metadata/registry/metadata-registry.js';

describe('MetadataRegistryService', () => {
  it('validates class numeric fields without disabling existing constraints', () => {
    const ClassModel = metadataModelRegistry.get('classes')!;
    const payload = {
      schoolId: '6b0c43b0eebfcd950d018050',
      branchId: '6b0c43b158fdb322240433c1',
      name: 'KG 1',
      code: 'KG1',
      displayOrder: '1',
      description: 'Kindergarten class for Boys & Girls',
      status: 'active',
    };

    const valid = new ClassModel(payload);
    expect(valid.validateSync()).toBeUndefined();
    expect(valid.get('displayOrder')).toBe(1);

    const invalidOrder = new ClassModel({ ...payload, displayOrder: -1 });
    expect(invalidOrder.validateSync()?.errors.displayOrder?.kind).toBe('min');

    const missingOrder = new ClassModel({
      ...payload,
      displayOrder: undefined,
    });
    expect(missingOrder.validateSync()?.errors.displayOrder?.kind).toBe(
      'required',
    );

    const invalidStatus = new ClassModel({ ...payload, status: 'unknown' });
    expect(invalidStatus.validateSync()?.errors.status?.kind).toBe('enum');
  });

  it('registers and validates the initial entity metadata set', () => {
    const registry = new MetadataRegistryService();
    registry.registerMany(initialEntityMetadata);

    expect(registry.validateAll()).toEqual({ valid: true, errors: [] });
    expect(registry.listEntities().length).toBeGreaterThan(40);
    expect(registry.listModules()).toContain('academics');
    expect(
      registry.getByModule('academics').map(({ entityCode }) => entityCode),
    ).toEqual([
      'classes',
      'sections',
      'subjects',
      'academicSessions',
      'periods',
      'timetableEntries',
      'subjectGroups',
      'classSubjects',
      'sectionTeachers',
      'teacherSubjects',
      'teacherAssignments',
      'timetables',
      'curriculum',
      'lessonPlans',
      'homework',
      'assignments',
      'assignmentSubmissions',
    ]);
  });

  it('registers the Phase 6 academic, attendance, and examination entities', () => {
    const registry = new MetadataRegistryService();
    registry.registerMany(initialEntityMetadata);

    const entityCodes = registry
      .listEntities()
      .map(({ entityCode }) => entityCode);
    for (const entityCode of [
      'studentAttendance',
      'staffAttendance',
      'attendanceRules',
      'examinations',
      'marks',
      'grades',
      'results',
      'reportCards',
      'resultPublishing',
    ]) {
      expect(entityCodes).toContain(entityCode);
    }
  });

  it('limits teacher lookups to staff designated as teachers', () => {
    const teacherReferences = initialEntityMetadata.flatMap((metadata) =>
      metadata.fields.filter(
        ({ key }) => key === 'teacherId' || key === 'classTeacherId',
      ),
    );

    expect(teacherReferences.length).toBeGreaterThan(0);
    for (const field of teacherReferences) {
      expect(field.lookup).toMatchObject({
        entity: 'staff',
        labelField: 'fullName',
        filters: { designation: 'Teacher' },
      });
    }
  });

  it('exposes class subject reference ids and names in table metadata', () => {
    const metadata = initialEntityMetadata.find(
      ({ entityCode }) => entityCode === 'classSubjects',
    )!;
    const columns = metadata.tableLayout.columns.map(({ field }) => field);

    expect(columns).toEqual(
      expect.arrayContaining([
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
      ]),
    );
    for (const fieldKey of [
      'schoolName',
      'branchName',
      'academicSessionName',
      'className',
      'subjectName',
    ]) {
      expect(metadata.fields.find(({ key }) => key === fieldKey)).toMatchObject(
        {
          readonly: true,
          visibleInForm: false,
          visibleInTable: true,
        },
      );
    }
  });

  it('adds reference name fields across the entity catalog', () => {
    for (const metadata of initialEntityMetadata) {
      for (const reference of metadata.fields.filter(
        ({ type }) => type === 'reference',
      )) {
        const nameKey = reference.key.endsWith('Id')
          ? `${reference.key.slice(0, -2)}Name`
          : `${reference.key}Name`;

        expect(
          metadata.fields.find(({ key }) => key === nameKey),
          `${metadata.entityCode}.${reference.key}`,
        ).toMatchObject({
          readonly: true,
          visibleInForm: false,
          visibleInTable: true,
          importable: false,
        });
      }
    }
  });

  it('registers the Phase 7 fees, finance, payroll, library, transport, and inventory entities', () => {
    const registry = new MetadataRegistryService();
    registry.registerMany(initialEntityMetadata);

    expect(registry.listModules()).toEqual(
      expect.arrayContaining([
        'fees',
        'finance',
        'payroll',
        'library',
        'transport',
        'inventory',
      ]),
    );

    for (const entityCode of [
      'feePayments',
      'financialYears',
      'payrollRuns',
      'books',
      'transportRoutes',
      'inventoryItems',
    ]) {
      expect(registry.getByEntityCode(entityCode)?.entityCode).toBe(entityCode);
    }
  });

  it('registers the Phase 8 communication, report, subscription, and document entities', () => {
    const registry = new MetadataRegistryService();
    registry.registerMany(initialEntityMetadata);

    expect(registry.listModules()).toEqual(
      expect.arrayContaining([
        'communications',
        'reports',
        'subscriptions',
        'documents',
      ]),
    );

    for (const entityCode of [
      'notifications',
      'messageThreads',
      'reportSchedules',
      'subscriptions',
      'subscriptionInvoices',
      'documentGenerationJobs',
    ]) {
      expect(registry.getByEntityCode(entityCode)?.entityCode).toBe(entityCode);
    }
  });

  it('registers the five Phase 5 management entities once', () => {
    const registry = new MetadataRegistryService();
    registry.registerMany(initialEntityMetadata);

    expect(
      ['students', 'parents', 'staff', 'schools', 'branches'].map(
        (entityCode) => registry.getByEntityCode(entityCode)?.entityCode,
      ),
    ).toEqual(['students', 'parents', 'staff', 'schools', 'branches']);
  });

  it('rejects duplicate entity codes without partially registering the batch', () => {
    const registry = new MetadataRegistryService();

    expect(() =>
      registry.registerMany([
        initialEntityMetadata[0]!,
        initialEntityMetadata[0]!,
      ]),
    ).toThrow('Duplicate entity code');
    expect(registry.listEntities()).toHaveLength(0);
  });

  it('rejects duplicate field keys and invalid layout field references', () => {
    const student = structuredClone(
      initialEntityMetadata.find(
        ({ entityCode }) => entityCode === 'students',
      )!,
    );
    student.fields.push({ ...student.fields[0]! });

    const registry = new MetadataRegistryService();
    expect(() => registry.register(student)).toThrow('duplicate field key');

    const invalidLayout = structuredClone(
      initialEntityMetadata.find(
        ({ entityCode }) => entityCode === 'students',
      )!,
    );
    invalidLayout.tableLayout.columns[0]!.field = 'unapprovedField';
    expect(() => registry.register(invalidLayout)).toThrow(
      'table layout references unknown field',
    );
  });

  it('rejects missing and invalid computed field configurations', () => {
    const student = structuredClone(
      initialEntityMetadata.find(
        ({ entityCode }) => entityCode === 'students',
      )!,
    );
    const fullName = student.fields.find(({ key }) => key === 'fullName')!;
    const config = fullName.computedConfig!;

    delete fullName.computedConfig;
    expect(() => new MetadataRegistryService().register(student)).toThrow(
      'computed field requires computedConfig',
    );

    fullName.computedConfig = { ...config, fields: ['missing'] };
    expect(() => new MetadataRegistryService().register(student)).toThrow(
      'computed field references invalid source field "missing"',
    );

    fullName.computedConfig = { ...config, fields: ['fullName'] };
    expect(() => new MetadataRegistryService().register(student)).toThrow(
      'computed field references invalid source field "fullName"',
    );

    fullName.computedConfig = { ...config, fields: [] };
    expect(() => new MetadataRegistryService().register(student)).toThrow(
      'Invalid metadata',
    );

    fullName.type = 'text';
    fullName.computedConfig = config;
    expect(() => new MetadataRegistryService().register(student)).toThrow(
      'computedConfig requires a computed field',
    );
  });

  it('rejects lookups whose display or value fields are absent from the target entity', () => {
    const metadata = structuredClone(initialEntityMetadata);
    const students = metadata.find(
      ({ entityCode }) => entityCode === 'students',
    )!;
    const classField = students.fields.find(({ key }) => key === 'classId')!;
    classField.lookup!.labelField = 'missingName';

    expect(() => new MetadataRegistryService().registerMany(metadata)).toThrow(
      'has no field "missingName"',
    );
  });

  it('keeps returned module lists independent from the registry cache', () => {
    const registry = new MetadataRegistryService();
    registry.registerMany(initialEntityMetadata);
    const results = registry.getByModule('academics');
    results.pop();

    expect(registry.getByModule('academics')).toHaveLength(17);
  });
});
