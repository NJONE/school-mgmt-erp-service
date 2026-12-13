import type { FilterQuery, Model } from 'mongoose';
import type { Types } from 'mongoose';
import type { EntityMetadata } from '../metadata/interfaces/metadata.js';
import { metadataRegistry } from '../metadata/registry/index.js';
import { AppError } from '../errors/app-error.js';
import type { SchoolContext } from '../scope/school-context.js';
import { scopeFilter } from '../scope/scope-filter.js';
import { escapeRegex } from '../utilities/escape-regex.js';
import { parseListQuery } from './query-parser.js';
import { metadataModelRegistry } from './metadata-model-registry.js';

export class GenericCrudService {
  async create(
    metadata: EntityMetadata,
    payload: Record<string, unknown>,
    context: SchoolContext,
  ): Promise<Record<string, unknown>> {
    const model = this.requireModel(metadata.entityCode);
    const data = this.allowlistedPayload(
      metadata,
      payload,
      context.isPlatformAdmin,
    );
    this.stripScopeAndIdentityFields(data, context.isPlatformAdmin);
    const scoped = this.applyScopeToCreate(metadata, data, context);
    const document = await model.create(scoped);
    return this.enrichReferences(metadata, this.serialize(document));
  }

  async getById(
    metadata: EntityMetadata,
    id: string,
    context: SchoolContext,
  ): Promise<Record<string, unknown> | null> {
    const model = this.requireModel(metadata.entityCode);
    const document = await model
      .findOne({
        _id: id,
        deletedAt: null,
        ...scopeFilter(context, metadata),
      })
      .lean();
    return document
      ? this.enrichReferences(metadata, this.serialize(document))
      : null;
  }

  async list(
    metadata: EntityMetadata,
    query: Record<string, unknown>,
    context: SchoolContext,
  ): Promise<{
    data: Record<string, unknown>[];
    meta: Record<string, number>;
  }> {
    const model = this.requireModel(metadata.entityCode);
    const parsed = parseListQuery(query, metadata);
    const filter: FilterQuery<Record<string, unknown>> = {
      deletedAt: null,
      ...scopeFilter(context, metadata),
      ...parsed.filters,
    };
    if (parsed.search && metadata.searchFields.length > 0) {
      const regex = new RegExp(escapeRegex(parsed.search), 'i');
      filter.$or = metadata.searchFields
        .filter(
          (key) =>
            metadata.fields.find((field) => field.key === key)?.searchable,
        )
        .map((key) => ({ [key]: regex }));
    }

    const skip = (parsed.page - 1) * parsed.pageSize;
    const projectionFields = parsed.fields?.length
      ? this.includeComputedSources(metadata, parsed.fields)
      : parsed.fields;
    const projection = projectionFields
      ? Object.fromEntries(projectionFields.map((field) => [field, 1]))
      : undefined;
    const [documents, totalRecords] = await Promise.all([
      model
        .find(filter, projection)
        .sort({ [parsed.sortBy]: parsed.sortOrder })
        .skip(skip)
        .limit(parsed.pageSize)
        .lean(),
      model.countDocuments(filter),
    ]);
    const data = documents.map((document) => this.serialize(document));
    for (const record of data) {
      this.computeFields(metadata, record, parsed.fields);
      if (parsed.fields?.length) {
        for (const field of projectionFields ?? []) {
          if (!parsed.fields.includes(field)) delete record[field];
        }
      }
    }
    await this.enrichReferenceList(metadata, data);
    return {
      data,
      meta: {
        page: parsed.page,
        pageSize: parsed.pageSize,
        totalRecords,
        totalPages: Math.ceil(totalRecords / parsed.pageSize),
      },
    };
  }

  async update(
    metadata: EntityMetadata,
    id: string,
    payload: Record<string, unknown>,
    context: SchoolContext,
  ): Promise<Record<string, unknown> | null> {
    const model = this.requireModel(metadata.entityCode);
    const data = this.allowlistedPayload(
      metadata,
      payload,
      context.isPlatformAdmin,
    );
    this.stripScopeAndIdentityFields(data, context.isPlatformAdmin);
    const document = await model
      .findOneAndUpdate(
        { _id: id, deletedAt: null, ...scopeFilter(context, metadata) },
        { $set: data },
        { new: true, runValidators: true },
      )
      .lean();
    return document
      ? this.enrichReferences(metadata, this.serialize(document))
      : null;
  }

  async softDelete(
    metadata: EntityMetadata,
    id: string,
    context: SchoolContext,
  ): Promise<boolean> {
    const model = this.requireModel(metadata.entityCode);
    const result = await model.updateOne(
      { _id: id, deletedAt: null, ...scopeFilter(context, metadata) },
      { $set: { deletedAt: new Date() } },
    );
    return result.modifiedCount === 1;
  }

  async count(
    metadata: EntityMetadata,
    query: Record<string, unknown>,
    context: SchoolContext,
  ): Promise<number> {
    const model = this.requireModel(metadata.entityCode);
    const parsed = parseListQuery(query, metadata);
    return model.countDocuments({
      deletedAt: null,
      ...scopeFilter(context, metadata),
      ...parsed.filters,
    });
  }

  private requireModel(entityCode: string): Model<Record<string, unknown>> {
    const model = metadataModelRegistry.get(entityCode);
    if (!model) throw new AppError('Entity is not registered', 404);
    return model;
  }

  private allowlistedPayload(
    metadata: EntityMetadata,
    payload: Record<string, unknown>,
    isPlatformAdmin = false,
  ): Record<string, unknown> {
    const allowed = new Set(
      metadata.fields
        .filter(
          (field) =>
            (!field.readonly || isPlatformAdmin) &&
            !field.hidden &&
            !field.sensitive &&
            field.key !== 'id',
        )
        .map((field) => field.key),
    );
    const data: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(payload)) {
      if (
        [
          'schoolId',
          'branchId',
          'academicSessionId',
          'id',
          'createdAt',
          'updatedAt',
        ].includes(key)
      ) {
        if (isPlatformAdmin && allowed.has(key)) data[key] = value;
        continue;
      }
      const field = metadata.fields.find((candidate) => candidate.key === key);
      if (field?.readonly || field?.hidden) {
        continue;
      }
      if (field?.sensitive) {
        throw new AppError(`Field "${key}" is not allowed`, 400);
      }
      if (!allowed.has(key)) {
        throw new AppError(`Field "${key}" is not allowed`, 400);
      }
      if (
        key.startsWith('$') ||
        (typeof value === 'object' && value !== null && key === '$where')
      ) {
        throw new AppError('MongoDB operators are not allowed', 400);
      }
      data[key] = value;
    }
    return data;
  }

  private stripScopeAndIdentityFields(
    data: Record<string, unknown>,
    isPlatformAdmin: boolean,
  ): void {
    if (!isPlatformAdmin) {
      delete data.schoolId;
      delete data.branchId;
      delete data.academicSessionId;
    }
    delete data.id;
    delete data.createdAt;
    delete data.updatedAt;
  }

  private applyScopeToCreate(
    metadata: EntityMetadata,
    data: Record<string, unknown>,
    context: SchoolContext,
  ): Record<string, unknown> {
    if (!context.isPlatformAdmin) {
      if (!context.schoolId)
        throw new AppError('School context is required', 403);
      if (metadata.entityCode === 'schools') {
        throw new AppError(
          'Only platform administrators may create schools',
          403,
        );
      }
    } else if (
      metadata.schoolScoped &&
      metadata.entityCode !== 'schools' &&
      !data.schoolId &&
      !context.schoolId
    ) {
      throw new AppError('Platform administrators must specify schoolId', 400);
    }
    if (metadata.entityCode === 'schools') return data;
    if (context.schoolId) data.schoolId = context.schoolId;
    if (context.branchId) data.branchId = context.branchId;
    if (context.academicSessionId)
      data.academicSessionId = context.academicSessionId;
    return data;
  }

  private serialize(
    document: Record<string, unknown>,
  ): Record<string, unknown> {
    const source =
      typeof (document as { toObject?: () => Record<string, unknown> })
        .toObject === 'function'
        ? (document as { toObject: () => Record<string, unknown> }).toObject()
        : document;
    const result = { ...source };
    const id = result._id as Types.ObjectId | undefined;
    if (id) result.id = id.toString();
    delete result._id;
    delete result.deletedAt;
    delete result.passwordHash;
    delete result.refreshToken;
    delete result.otp;
    return result;
  }

  private async enrichReferences(
    metadata: EntityMetadata,
    record: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    this.computeFields(metadata, record);
    await this.enrichReferenceList(metadata, [record]);
    return record;
  }

  private async enrichReferenceList(
    metadata: EntityMetadata,
    records: Record<string, unknown>[],
  ): Promise<void> {
    const lookups = metadata.fields.filter(
      (field) =>
        field.lookup &&
        metadata.fields.some(
          (candidate) =>
            candidate.key === this.referenceNameKey(field.key) &&
            candidate.type === 'readonly',
        ) &&
        records.some((record) => record[field.key]),
    );
    if (lookups.length === 0 || records.length === 0) return;

    const groups = new Map<string, typeof lookups>();
    for (const field of lookups) {
      const entity = field.lookup!.entity;
      const fields = groups.get(entity) ?? [];
      fields.push(field);
      groups.set(entity, fields);
    }

    await Promise.all(
      [...groups.entries()].map(async ([entity, fields]) => {
        const model = this.requireModel(entity);
        const targetMetadata = metadataRegistry.getByEntityCode(entity);
        if (!targetMetadata)
          throw new AppError('Entity is not registered', 404);
        const ids = new Set<string>();
        for (const field of fields) {
          for (const record of records) {
            const value = record[field.key];
            if (value !== undefined && value !== null) ids.add(String(value));
          }
        }
        if (ids.size === 0) return;

        const labelFields = [
          ...new Set(fields.map((field) => field.lookup!.labelField)),
        ];
        const valueFields = [
          ...new Set(fields.map((field) => field.lookup!.valueField)),
        ];
        const selectedFields = this.includeComputedSources(targetMetadata, [
          ...new Set(
            [...labelFields, ...valueFields].filter((field) => field !== 'id'),
          ),
        ]);
        const references = await model
          .find(
            { _id: { $in: [...ids] }, deletedAt: null },
            Object.fromEntries(selectedFields.map((field) => [field, 1])),
          )
          .lean();
        for (const reference of references) {
          this.computeFields(targetMetadata, reference, labelFields);
        }
        const byId = new Map(
          references.map((reference) => [
            String(reference._id),
            reference as Record<string, unknown>,
          ]),
        );

        for (const record of records) {
          for (const field of fields) {
            const referenceId = record[field.key];
            const reference = referenceId
              ? byId.get(String(referenceId))
              : undefined;
            const nameField = this.referenceNameKey(field.key);
            record[nameField] = reference?.[field.lookup!.labelField] ?? null;
          }
        }
      }),
    );
  }

  private includeComputedSources(
    metadata: EntityMetadata,
    fields: string[],
  ): string[] {
    const selected = new Set(fields);
    for (const field of metadata.fields) {
      if (selected.has(field.key) && field.computedConfig) {
        for (const source of field.computedConfig.fields) selected.add(source);
      }
    }
    return [...selected];
  }

  private computeFields(
    metadata: EntityMetadata,
    record: Record<string, unknown>,
    selectedFields?: string[],
  ): void {
    for (const field of metadata.fields) {
      const config = field.computedConfig;
      if (!config || (selectedFields && !selectedFields.includes(field.key)))
        continue;
      const values = config.fields.map((key) => {
        const value = record[key];
        const text = value == null ? '' : String(value);
        return config.trim ? text.trim() : text;
      });
      record[field.key] = (
        config.skipEmpty ? values.filter((value) => value !== '') : values
      ).join(config.separator);
    }
  }

  private referenceNameKey(referenceKey: string): string {
    return `${referenceKey.replace(/Id$/, '')}Name`;
  }
}
