const typeKey = "__type";

interface TypeTagged {
  [typeKey]: string;
}

export interface SerializedError extends TypeTagged {
  [typeKey]: "error";
  message: string;
}

export function isSerializedError(value: unknown): value is SerializedError {
  return typeof value === "object" && value !== null && typeKey in value && value[typeKey] === "error";
}

export async function catchAndSerializeErrors<T>(fn: () => PromiseLike<T>): Promise<T | SerializedError> {
  try {
    return await fn();
  } catch (err) {
    return {
      [typeKey]: "error",
      message:
        typeof err === "object" && err !== null && "message" in err && typeof err.message === "string"
          ? err.message
          : "An unknown error occurred",
    };
  }
}
