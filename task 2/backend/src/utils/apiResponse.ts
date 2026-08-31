import { Response } from 'express';

export interface ApiResponseData<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any;
}

export class ApiResponse {
  static success<T>(res: Response, data: T = {} as T, message: string = 'Operation successful', statusCode: number = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data
    });
  }

  static created<T>(res: Response, data: T = {} as T, message: string = 'Resource created successfully') {
    return res.status(201).json({
      success: true,
      message,
      data
    });
  }

  static error(res: Response, message: string = 'An error occurred', statusCode: number = 400, errors: any = null) {
    const payload: ApiResponseData = {
      success: false,
      message
    };
    if (errors) {
      payload.errors = errors;
    }
    return res.status(statusCode).json(payload);
  }

  static notFound(res: Response, message: string = 'Resource not found') {
    return res.status(404).json({
      success: false,
      message
    });
  }

  static unauthorized(res: Response, message: string = 'Unauthorized access') {
    return res.status(401).json({
      success: false,
      message
    });
  }

  static forbidden(res: Response, message: string = 'Forbidden: insufficient permissions') {
    return res.status(403).json({
      success: false,
      message
    });
  }

  static conflict(res: Response, message: string = 'Conflict: resource already exists') {
    return res.status(409).json({
      success: false,
      message
    });
  }
}
