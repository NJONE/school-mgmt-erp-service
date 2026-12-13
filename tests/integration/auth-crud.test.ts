import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { metadataModelRegistry } from '../../src/core/crud/metadata-model-registry.js';
import { UserModel } from '../../src/modules/users/models/user.model.js';

let mongo: MongoMemoryServer;
let schoolId: mongoose.Types.ObjectId;
let secondSchoolId: mongoose.Types.ObjectId;
let branchId: mongoose.Types.ObjectId;
let accessToken: string;
let refreshToken: string;

const app = createApp({
  API_PREFIX: '/api/v1',
  CORS_ORIGINS: 'http://localhost:4200',
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
  JWT_ACCESS_SECRET: 'test-access-secret-at-least-32-characters',
  JWT_REFRESH_SECRET: 'test-refresh-secret-at-least-32-characters',
  JWT_ACCESS_EXPIRY: '15m',
  JWT_REFRESH_EXPIRY: '7d',
});

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

beforeEach(async () => {
  await mongoose.connection.db?.dropDatabase();
  schoolId = new mongoose.Types.ObjectId();
  secondSchoolId = new mongoose.Types.ObjectId();
  branchId = new mongoose.Types.ObjectId();
  await metadataModelRegistry.get('schools')!.collection.insertMany([
    {
      _id: schoolId,
      code: 'TEST',
      name: 'Test Academy',
      deletedAt: null,
    },
    {
      _id: secondSchoolId,
      code: 'OTHER',
      name: 'Other Academy',
      deletedAt: null,
    },
  ]);

  await UserModel.create({
    schoolId,
    branchId,
    email: 'admin@test.edu',
    passwordHash: await bcrypt.hash('StrongPassword123!', 4),
    displayName: 'Test Administrator',
    avatarUrl: 'https://example.test/admin.png',
    status: 'active',
    permissions: [
      'students.create',
      'students.read',
      'students.update',
      'students.delete',
      'schools.read',
      'branches.read',
      'branches.create',
      'users.create',
    ],
    roleKeys: ['SchoolAdmin'],
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

async function login(): Promise<void> {
  const response = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'admin@test.edu', password: 'StrongPassword123!' });
  expect(response.status).toBe(200);
  accessToken = response.body.data.accessToken;
  refreshToken = response.body.data.refreshToken;
}

describe('authentication and school-scoped CRUD', () => {
  it('creates and updates a class with a numeric display order', async () => {
    await UserModel.updateOne(
      { email: 'admin@test.edu' },
      {
        $set: {
          schoolId,
          branchId,
          permissions: ['classes.create', 'classes.update'],
        },
      },
    );
    await login();

    const created = await request(app)
      .post('/api/v1/entities/classes')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        schoolId: schoolId.toString(),
        branchId: branchId.toString(),
        name: 'KG 1',
        code: 'KG1',
        displayOrder: '1',
        description: 'Kindergarten class for Boys & Girls',
        status: 'active',
      });
    expect(created.status, JSON.stringify(created.body)).toBe(201);
    expect(created.body.data).toMatchObject({
      schoolId: schoolId.toString(),
      branchId: branchId.toString(),
      displayOrder: 1,
    });

    const updated = await request(app)
      .patch(`/api/v1/entities/classes/${created.body.data.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ displayOrder: '2' });
    expect(updated.status, JSON.stringify(updated.body)).toBe(200);
    expect(updated.body.data.displayOrder).toBe(2);
  });

  it('returns the login user profile in the identity', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@test.edu', password: 'StrongPassword123!' });

    expect(response.status).toBe(200);
    expect(response.body.data.identity).toMatchObject({
      id: expect.any(String),
      name: 'Test Administrator',
      email: 'admin@test.edu',
      avatarUrl: 'https://example.test/admin.png',
      roles: ['SchoolAdmin'],
      permissions: [
        'students.create',
        'students.read',
        'students.update',
        'students.delete',
        'schools.read',
        'branches.read',
        'branches.create',
        'users.create',
      ],
    });
  });

  it('keeps school and branch access within the authenticated school', async () => {
    await login();

    const schools = await request(app)
      .get('/api/v1/entities/schools')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(schools.status).toBe(200);
    expect(schools.body.data).toHaveLength(1);
    expect(schools.body.data[0].id).toBe(schoolId.toString());

    const created = await request(app)
      .post('/api/v1/entities/branches')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        schoolId: secondSchoolId.toString(),
        code: 'MAIN',
        name: 'Main Campus',
        phone: '+15550000000',
        address: '1 School Road',
        city: 'Test City',
        country: 'US',
        status: 'active',
      });
    expect(created.status, JSON.stringify(created.body)).toBe(201);
    expect(created.body.data.schoolId).toBe(schoolId.toString());

    const branches = await request(app)
      .get('/api/v1/entities/branches')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(branches.status).toBe(200);
    expect(branches.body.data).toHaveLength(1);
    expect(branches.body.data[0].schoolId).toBe(schoolId.toString());
  });

  it('returns class subject reference ids and names for the UI table', async () => {
    const schoolId = new mongoose.Types.ObjectId();
    const branchId = new mongoose.Types.ObjectId();
    const academicSessionId = new mongoose.Types.ObjectId();
    const classId = new mongoose.Types.ObjectId();
    const subjectId = new mongoose.Types.ObjectId();
    const references = [
      ['schools', { _id: schoolId, name: 'Greenfield School' }],
      ['branches', { _id: branchId, name: 'Main Branch' }],
      ['academicSessions', { _id: academicSessionId, name: '2026-2027' }],
      ['classes', { _id: classId, name: 'Grade 5' }],
      ['subjects', { _id: subjectId, name: 'Mathematics' }],
    ] as const;
    for (const [entity, document] of references) {
      await metadataModelRegistry.get(entity)!.collection.insertOne({
        deletedAt: null,
        ...document,
      });
    }
    await metadataModelRegistry.get('classSubjects')!.collection.insertOne({
      schoolId,
      branchId,
      academicSessionId,
      classId,
      subjectId,
      isCompulsory: true,
      deletedAt: null,
    });
    await UserModel.updateOne(
      { email: 'admin@test.edu' },
      {
        $set: {
          schoolId,
          branchId,
          academicSessionId,
          permissions: ['classSubjects.read'],
        },
      },
    );
    await login();

    const response = await request(app)
      .get('/api/v1/entities/classSubjects')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status, JSON.stringify(response.body)).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]).toMatchObject({
      schoolId: schoolId.toString(),
      schoolName: 'Greenfield School',
      branchId: branchId.toString(),
      branchName: 'Main Branch',
      academicSessionId: academicSessionId.toString(),
      academicSessionName: '2026-2027',
      classId: classId.toString(),
      className: 'Grade 5',
      subjectId: subjectId.toString(),
      subjectName: 'Mathematics',
    });
  });

  it('returns computed names for lookup options and reference labels', async () => {
    const teacherId = new mongoose.Types.ObjectId();
    const otherTeacherId = new mongoose.Types.ObjectId();
    const studentId = new mongoose.Types.ObjectId();
    await metadataModelRegistry.get('staff')!.collection.insertMany([
      {
        _id: teacherId,
        schoolId,
        branchId,
        firstName: '  Ada ',
        middleName: ' M. ',
        lastName: ' Lovelace ',
        designation: 'Teacher',
        deletedAt: null,
      },
      {
        _id: otherTeacherId,
        schoolId,
        branchId,
        firstName: 'Grace',
        lastName: 'Hopper',
        designation: 'Teacher',
        deletedAt: null,
      },
    ]);
    await metadataModelRegistry.get('teacherSubjects')!.collection.insertOne({
      schoolId,
      branchId,
      teacherId,
      deletedAt: null,
    });
    await metadataModelRegistry.get('students')!.collection.insertOne({
      _id: studentId,
      schoolId,
      branchId,
      firstName: 'Amina',
      lastName: 'Khan',
      deletedAt: null,
    });
    await metadataModelRegistry.get('scholarships')!.collection.insertOne({
      schoolId,
      branchId,
      studentId,
      deletedAt: null,
    });
    await UserModel.updateOne(
      { email: 'admin@test.edu' },
      {
        $set: {
          permissions: [
            'staff.read',
            'staff.update',
            'teacherSubjects.read',
            'scholarships.read',
          ],
        },
      },
    );
    await login();

    const staff = await request(app)
      .get('/api/v1/entities/staff')
      .query({
        fields: 'id,fullName',
        filters: JSON.stringify({ designation: 'Teacher' }),
      })
      .set('Authorization', `Bearer ${accessToken}`);
    expect(staff.status, JSON.stringify(staff.body)).toBe(200);
    expect(staff.body.data).toEqual(
      expect.arrayContaining([
        { id: teacherId.toString(), fullName: 'Ada M. Lovelace' },
        { id: otherTeacherId.toString(), fullName: 'Grace Hopper' },
      ]),
    );

    const teacherSubjects = await request(app)
      .get('/api/v1/entities/teacherSubjects')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(teacherSubjects.status, JSON.stringify(teacherSubjects.body)).toBe(
      200,
    );
    expect(teacherSubjects.body.data[0].teacherName).toBe('Ada M. Lovelace');

    const scholarships = await request(app)
      .get('/api/v1/entities/scholarships')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(scholarships.status, JSON.stringify(scholarships.body)).toBe(200);
    expect(scholarships.body.data[0].studentName).toBe('Amina Khan');

    const updated = await request(app)
      .patch(`/api/v1/entities/staff/${teacherId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ firstName: 'Augusta', fullName: 'Ignored' });
    expect(updated.status, JSON.stringify(updated.body)).toBe(200);
    expect(updated.body.data.fullName).toBe('Augusta M. Lovelace');

    const detail = await request(app)
      .get(`/api/v1/entities/staff/${teacherId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(detail.status, JSON.stringify(detail.body)).toBe(200);
    expect(detail.body.data.fullName).toBe('Augusta M. Lovelace');
  });

  it('logs in and refreshes tokens with rotation', async () => {
    await login();

    const refreshed = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken });
    expect(refreshed.status, JSON.stringify(refreshed.body)).toBe(200);
    expect(refreshed.body.data.accessToken).toBeTruthy();

    const reused = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken });
    expect(reused.status).toBe(401);

    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${refetchedAccess(refreshed)}`);
    expect(me.status).toBe(200);
  });

  it('creates, lists, updates, soft-deletes, and isolates students', async () => {
    await login();
    const academicSessionId = new mongoose.Types.ObjectId();
    const classId = new mongoose.Types.ObjectId();
    const created = await request(app)
      .post('/api/v1/entities/students')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        schoolId: secondSchoolId.toString(),
        admissionNumber: 'ADM-1001',
        firstName: 'Amina',
        lastName: 'Khan',
        fullName: 'Amina Khan',
        dateOfBirth: '2012-04-10',
        gender: 'female',
        admissionDate: '2026-01-10',
        academicSessionId: academicSessionId.toString(),
        classId: classId.toString(),
        mobileNumber: '+15550000001',
        studentStatus: 'active',
      });
    expect(created.status, JSON.stringify(created.body)).toBe(201);
    expect(created.body.data.fullName).toBe('Amina Khan');

    const list = await request(app)
      .get(
        '/api/v1/entities/students?page=1&pageSize=20&filters=' +
          encodeURIComponent(JSON.stringify({ studentStatus: 'active' })),
      )
      .set('Authorization', `Bearer ${accessToken}`);
    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(1);

    const recordId = created.body.data.id;
    const updated = await request(app)
      .patch(`/api/v1/entities/students/${recordId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ remarks: 'Updated by school admin' });
    expect(updated.status, JSON.stringify(updated.body)).toBe(200);

    await UserModel.create({
      schoolId: secondSchoolId,
      email: 'other@test.edu',
      passwordHash: await bcrypt.hash('StrongPassword123!', 4),
      displayName: 'Other Administrator',
      status: 'active',
      permissions: ['students.read', 'students.delete'],
    });
    const otherLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'other@test.edu', password: 'StrongPassword123!' });
    const crossSchool = await request(app)
      .get(`/api/v1/entities/students/${recordId}`)
      .set('Authorization', `Bearer ${otherLogin.body.data.accessToken}`);
    expect(crossSchool.status).toBe(404);

    const injection = await request(app)
      .get(
        '/api/v1/entities/students?filters=' +
          encodeURIComponent(
            JSON.stringify({ studentStatus: { $ne: 'inactive' } }),
          ),
      )
      .set('Authorization', `Bearer ${accessToken}`);
    expect(injection.status).toBe(400);

    const deleted = await request(app)
      .delete(`/api/v1/entities/students/${recordId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(deleted.status).toBe(200);

    const deletedLookup = await request(app)
      .get(`/api/v1/entities/students/${recordId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(deletedLookup.status).toBe(404);
  });
});

function refetchedAccess(response: request.Response): string {
  return response.body.data.accessToken;
}
