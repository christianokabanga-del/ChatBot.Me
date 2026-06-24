import ApiResponse from '../../utils/ApiResponse';

const mockJson = jest.fn();
const mockStatus = jest.fn().mockReturnValue({ json: mockJson });
const mockRes: any = { status: mockStatus };

describe('ApiResponse', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return success response', () => {
    ApiResponse.success(mockRes, { id: 1, name: 'test' });
    expect(mockStatus).toHaveBeenCalledWith(200);
    expect(mockJson).toHaveBeenCalledWith({
      success: true,
      data: { id: 1, name: 'test' },
    });
  });

  it('should return success with custom status code', () => {
    ApiResponse.success(mockRes, { id: 1 }, 201);
    expect(mockStatus).toHaveBeenCalledWith(201);
  });

  it('should return error response', () => {
    ApiResponse.error(mockRes, 'Something went wrong', 400);
    expect(mockStatus).toHaveBeenCalledWith(400);
    expect(mockJson).toHaveBeenCalledWith({
      success: false,
      error: 'Something went wrong',
    });
  });

  it('should return error with default 500', () => {
    ApiResponse.error(mockRes, 'Internal error');
    expect(mockStatus).toHaveBeenCalledWith(500);
  });

  it('should return paginated response', () => {
    ApiResponse.paginated(mockRes, [1, 2, 3], 30, 1, 10);
    expect(mockStatus).toHaveBeenCalledWith(200);
    expect(mockJson).toHaveBeenCalledWith({
      success: true,
      data: [1, 2, 3],
      pagination: {
        totalCount: 30,
        currentPage: 1,
        totalPages: 3,
        limit: 10,
      },
    });
  });
});
