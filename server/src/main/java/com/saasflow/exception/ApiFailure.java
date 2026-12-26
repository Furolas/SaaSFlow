package com.saasflow.exception;

public class ApiFailure extends RuntimeException {
    public final int status;
    public final String code;
    public ApiFailure(int status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }
    public static ApiFailure forbidden() { return new ApiFailure(403, "FORBIDDEN", "Permission denied"); }
    public static ApiFailure missing() { return new ApiFailure(404, "NOT_FOUND", "Resource not found"); }
    public static ApiFailure invalid() { return new ApiFailure(400, "INVALID_REQUEST", "Invalid request"); }
    public static ApiFailure unauthorized() { return new ApiFailure(401, "UNAUTHORIZED", "Invalid credentials or session"); }
}
