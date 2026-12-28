import {
  loginUser,
  refreshTokens,
  registerUser,
  revokeTokens,
} from '@/controllers/auth.controller';
import { loginSchema, refreshSchema, registerSchema } from '@/validation/auth.schema';
import { asyncHandler, validateRequest } from '@chatapp/common';
import { requireAuth } from '@/middleware/require-auth';

import { Router } from 'express';

export const authRouter: Router = Router();

authRouter.post('/register', validateRequest({ body: registerSchema }), asyncHandler(registerUser));
authRouter.post('/login', validateRequest({ body: loginSchema }), asyncHandler(loginUser));
authRouter.post('/refresh', validateRequest({ body: refreshSchema }), asyncHandler(refreshTokens));
authRouter.post('/revoke', requireAuth, asyncHandler(revokeTokens));
