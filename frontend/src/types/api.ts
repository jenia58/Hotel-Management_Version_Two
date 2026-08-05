export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface PaginatedApiSuccess<T> {
  success: true;
  message: string;
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
