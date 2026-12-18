type ActionState<T> =
  | {
      success: false;
      errors: Record<string, string[]>;
      data?: Partial<T>;
      message?: string;
    }
  | {
      success: true;
      data?: Partial<T>;
      message?: string;
      userId?: string;
      fromAPI?: boolean;
    };

type DirectAction = {
  success: boolean;
  message?: string;
};

export { type ActionState, type DirectAction };
