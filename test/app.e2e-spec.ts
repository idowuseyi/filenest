import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Authentication Flow', () => {
    const testEmail = `test-${Date.now()}@example.com`;
    const testPassword = 'SecurePassword123!';

    it('should signup a new user', () => {
      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: `
            mutation {
              signup(signupInput: { email: "${testEmail}", password: "${testPassword}" }) {
                access_token
              }
            }
          `,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.signup).toHaveProperty('access_token');
          authToken = res.body.data.signup.access_token;
        });
    });

    it('should login with valid credentials', () => {
      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: `
            mutation {
              login(loginInput: { email: "${testEmail}", password: "${testPassword}" }) {
                access_token
              }
            }
          `,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.login).toHaveProperty('access_token');
        });
    });

    it('should get current user with valid token', () => {
      return request(app.getHttpServer())
        .post('/graphql')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          query: `
            query {
              me {
                id
                email
              }
            }
          `,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.me).toHaveProperty('email', testEmail);
        });
    });

    it('should reject unauthorized requests to protected queries', () => {
      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: `
            query {
              me {
                id
                email
              }
            }
          `,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.errors).toBeDefined();
        });
    });
  });
});
