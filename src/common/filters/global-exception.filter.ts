
import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
} from '@nestjs/common';

import { QueryFailedError } from 'typeorm';

import type { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        let status: number;
        let message: string | string[];

        if (exception instanceof HttpException) {
            status = exception.getStatus();

            const exceptionResponse = exception.getResponse();

            if (typeof exceptionResponse === 'string') {
                message = exceptionResponse;
            } else if (
                typeof exceptionResponse === 'object' &&
                exceptionResponse !== null &&
                'message' in exceptionResponse
            ) {
                const responseMessage = exceptionResponse.message;

                message = Array.isArray(responseMessage)
                    ? responseMessage.filter(
                        (item): item is string => typeof item === 'string',
                    )
                    : typeof responseMessage === 'string'
                        ? responseMessage
                        : exception.message;
            } else {
                message = exception.message;
            }
        } 
        else if (
            exception instanceof QueryFailedError &&
            'code' in exception.driverError &&
            exception.driverError.code === '23505'
        ) {
            status = HttpStatus.CONFLICT;
            message = 'A record with these values already exists';
        }
        else {
            status = HttpStatus.INTERNAL_SERVER_ERROR;
            message = 'Internal server error';
        }


        response.status(status).json({
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            message,
        });
    }
}
