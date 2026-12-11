export interface Todo {
  readonly id: number;
  readonly description: string;
  readonly completed: boolean;
}

export interface TodoStats {
  readonly total: number;
  readonly completed: number;
  readonly pending: number;
}
