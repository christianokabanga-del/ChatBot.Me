import AppError from '../../utils/AppError';

describe('AppError', () => {
  it('should create an error with status code', () => {
    const error = new AppError('Not found', 404);
    expect(error.message).toBe('Not found');
    expect(error.statusCode).toBe(404);
    expect(error.isOperational).toBe(true);
  });

  it('should create an error with 500 status', () => {
    const error = new AppError('Server error', 500);
    expect(error.statusCode).toBe(500);
  });

  it('should be instance of Error', () => {
    const error = new AppError('Test', 400);
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
  });
});
