import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class MongoDuplicateKeyFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    if (exception?.code === 11000) {
      const ctx = host.switchToHttp();
      const response = ctx.getResponse<Response>();
      const request = ctx.getRequest<Request>();
      const field = Object.keys(exception.keyPattern ?? {})[0];
      const conflict = new ConflictException(
        field ? `A record with this ${field} already exists.` : 'A record with this unique value already exists.',
      );
      response.status(409).json({
        statusCode: 409,
        message: conflict.message,
        error: 'Conflict',
        path: request.url,
      });
      return;
    }

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception?.getStatus?.() ?? 500;
    const body = exception?.getResponse?.() ?? {
      statusCode: status,
      message: 'Internal server error',
      error: 'Internal Server Error',
    };
    response.status(status).json(
      typeof body === 'string' ? { statusCode: status, message: body } : body,
    );
  }
}
