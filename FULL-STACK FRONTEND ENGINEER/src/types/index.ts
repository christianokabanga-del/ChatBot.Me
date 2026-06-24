export interface ApiResponse<T = unknown> {
  success: boolean
  data: T
  error?: string
  details?: { field: string; message: string }[]
  pagination?: {
    totalCount: number
    currentPage: number
    totalPages: number
    limit: number
  }
}

export interface PaginationParams {
  page?: number
  limit?: number
}
