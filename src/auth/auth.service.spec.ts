import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUser = {
    id: '123',
    email: 'test@example.com',
    password: '$2b$10$abcdefghijklmnopqrstuvwxyz',
  };

  const mockUsersService = {
    findByEmail: jest.fn(),
    create: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('test-token'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('signup', () => {
    it('should create a new user and return access token', async () => {
      const signupInput = { email: 'test@example.com', password: 'password' };
      mockUsersService.create.mockResolvedValue(mockUser);

      const result = await service.signup(signupInput);

      expect(result).toHaveProperty('access_token', 'test-token');
      expect(mockUsersService.create).toHaveBeenCalledWith(
        signupInput.email,
        signupInput.password,
      );
      expect(mockJwtService.sign).toHaveBeenCalledWith({ sub: mockUser.id });
    });
  });

  describe('login', () => {
    it('should return access token for valid credentials', async () => {
      const loginInput = { email: 'test@example.com', password: 'password' };
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      jest.spyOn(service, 'validateUser').mockResolvedValue(mockUser as any);

      const result = await service.login(loginInput);

      expect(result).toHaveProperty('access_token', 'test-token');
    });

    it('should throw UnauthorizedException for invalid credentials', async () => {
      const loginInput = { email: 'test@example.com', password: 'wrong' };
      jest.spyOn(service, 'validateUser').mockResolvedValue(null);

      await expect(service.login(loginInput)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
