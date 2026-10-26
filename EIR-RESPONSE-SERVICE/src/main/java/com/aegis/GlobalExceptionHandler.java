package com.aegis;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;

import io.jsonwebtoken.JwtException;

@RestControllerAdvice
public class GlobalExceptionHandler {

	private Map<String, Object> baseBody(HttpStatus status, String error, String message, WebRequest request) {
		Map<String, Object> body = new LinkedHashMap<>();
		body.put("timestamp", LocalDateTime.now().toString());
		body.put("status", status.value());
		body.put("error", error);
		body.put("message", message);
		body.put("path", extractPath(request));
		return body;
	}

	private String extractPath(WebRequest request) {
		String description = request.getDescription(false); // "uri=/dispatch/create"
		return description.startsWith("uri=") ? description.substring(4) : description;
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex, WebRequest request) {
		Map<String, Object> fieldErrors = new LinkedHashMap<>();
		ex.getBindingResult().getFieldErrors()
				.forEach(fe -> fieldErrors.put(fe.getField(), fe.getDefaultMessage()));
		Map<String, Object> body = baseBody(HttpStatus.BAD_REQUEST, "Validation Failed",
				"One or more fields are invalid", request);
		body.put("fieldErrors", fieldErrors);
		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
	}

	@ExceptionHandler(AccessDeniedException.class)
	public ResponseEntity<Map<String, Object>> handleAccessDenied(AccessDeniedException ex, WebRequest request) {
		return ResponseEntity.status(HttpStatus.FORBIDDEN)
				.body(baseBody(HttpStatus.FORBIDDEN, "Forbidden",
						"You do not have permission to perform this action", request));
	}

	@ExceptionHandler(JwtException.class)
	public ResponseEntity<Map<String, Object>> handleJwt(JwtException ex, WebRequest request) {
		return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
				.body(baseBody(HttpStatus.UNAUTHORIZED, "Unauthorized",
						"Invalid or expired security token", request));
	}

	@ExceptionHandler(IllegalArgumentException.class)
	public ResponseEntity<Map<String, Object>> handleIllegalArgument(IllegalArgumentException ex, WebRequest request) {
		return ResponseEntity.status(HttpStatus.BAD_REQUEST)
				.body(baseBody(HttpStatus.BAD_REQUEST, "Bad Request", ex.getMessage(), request));
	}

	@ExceptionHandler(SecurityException.class)
	public ResponseEntity<Map<String, Object>> handleSecurity(SecurityException ex, WebRequest request) {
		return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
				.body(baseBody(HttpStatus.UNAUTHORIZED, "Unauthorized", ex.getMessage(), request));
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<Map<String, Object>> handleUnreadable(HttpMessageNotReadableException ex, WebRequest request) {
		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(baseBody(HttpStatus.BAD_REQUEST, "Bad Request",
				"Malformed request body or invalid value (check enum fields and JSON syntax)", request));
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, Object>> handleGeneral(Exception ex, WebRequest request) {
		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
				.body(baseBody(HttpStatus.INTERNAL_SERVER_ERROR, "Internal Server Error", ex.getMessage(), request));
	}
}
