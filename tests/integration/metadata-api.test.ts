import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';

const app = createApp({
  API_PREFIX: '/api/v1',
  CORS_ORIGINS: '*',
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
});

describe('metadata API', () => {
  it('allows Swagger UI to fetch the OpenAPI document from browser origins', async () => {
    const response = await request(app)
      .get('/openapi.json')
      .set('Origin', 'https://school.example.com');

    expect(response.status).toBe(200);
    expect(response.body.info.title).toBe('School Management ERP API');
    expect(response.headers['access-control-allow-origin']).toBe(
      'https://school.example.com',
    );
  });

  it('serves Swagger UI and the OpenAPI document', async () => {
    const docs = await request(app).get('/api-docs/');
    const spec = await request(app).get('/openapi.json');

    expect(docs.status).toBe(200);
    expect(docs.text).toContain('Swagger UI');
    expect(spec.status).toBe(200);
    expect(spec.body.info.title).toBe('School Management ERP API');
    expect(spec.body.paths['/api/v1/auth/login']).toBeDefined();
    expect(
      spec.body.paths['/api/v1/entities/{entity}/{id}'].patch,
    ).toBeDefined();
    expect(spec.body.components.securitySchemes.bearerAuth.scheme).toBe(
      'bearer',
    );
  });

  it('serves health and readiness endpoints', async () => {
    const health = await request(app).get('/health');
    const readiness = await request(app).get('/ready');

    expect(health.status).toBe(200);
    expect(health.body.data.status).toBe('ok');
    expect(readiness.status).toBe(200);
    expect(readiness.body.data.status).toBe('ready');
  });

  it('returns registered metadata and its UI layouts', async () => {
    const metadata = await request(app).get('/api/v1/metadata/students');
    const form = await request(app).get('/api/v1/metadata/students/form');
    const table = await request(app).get('/api/v1/metadata/students/table');
    const filters = await request(app).get('/api/v1/metadata/students/filters');

    expect(metadata.status).toBe(200);
    expect(
      metadata.body.data.fields.map(({ key }: { key: string }) => key),
    ).toContain('admissionNumber');
    expect(
      form.body.data.tabs.map(({ title }: { title: string }) => title),
    ).toEqual([
      'Personal Information',
      'Admission Details',
      'Parent Information',
      'Address',
      'Medical Information',
      'Academic Information',
      'Transport',
      'Documents',
    ]);
    expect(
      table.body.data.columns.map(({ field }: { field: string }) => field),
    ).toEqual([
      'admissionNumber',
      'photo',
      'fullName',
      'classId',
      'sectionId',
      'gender',
      'dateOfBirth',
      'mobileNumber',
      'studentStatus',
    ]);
    expect(
      filters.body.data.fields.map(({ field }: { field: string }) => field),
    ).toEqual([
      'academicSessionId',
      'classId',
      'sectionId',
      'gender',
      'studentStatus',
      'admissionDate',
      'search',
    ]);
  });

  it.each([
    ['students', ['firstName', 'middleName', 'lastName']],
    ['staff', ['firstName', 'middleName', 'lastName']],
    ['parents', ['firstName', 'lastName']],
  ])('exposes the %s computed name recipe', async (entity, fields) => {
    const response = await request(app).get(`/api/v1/metadata/${entity}`);
    const fullName = response.body.data.fields.find(
      ({ key }: { key: string }) => key === 'fullName',
    );

    expect(response.status).toBe(200);
    expect(fullName).toMatchObject({
      type: 'computed',
      readonly: true,
      importable: false,
      searchable: false,
      sortable: false,
      computedConfig: {
        operation: 'concat',
        fields,
        separator: ' ',
        trim: true,
        skipEmpty: true,
      },
    });
    expect(response.body.data.import.templateFields).not.toContain('fullName');
    expect(response.body.data.searchFields).not.toContain('fullName');
  });

  it('returns the registered modules and a clear 404 for unknown entities', async () => {
    const modules = await request(app).get('/api/v1/metadata/modules');
    const missing = await request(app).get('/api/v1/metadata/notRegistered');

    expect(modules.body.data).toContain('academics');
    expect(missing.status).toBe(404);
    expect(missing.body.success).toBe(false);
    expect(missing.body.requestId).toBeTruthy();
  });
});
