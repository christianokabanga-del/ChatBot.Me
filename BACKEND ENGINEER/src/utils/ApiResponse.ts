import { Response } from 'express';

class ApiResponse {
  static success(res: Response, data: unknown, statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      data,
    });
  }

  static paginated(res: Response, data: unknown, totalCount: number, page: number, limit: number) {
    return res.status(200).json({
      success: true,
      data,
      pagination: {
        totalCount,
        currentPage: page,
        totalPages: Math.ceil(totalCount / limit),
        limit,
      },
    });
  }

  static error(res: Response, message: string, statusCode = 500) {
    return res.status(statusCode).json({
      success: false,
      error: message,
    });
  }
}

export default ApiResponse;
