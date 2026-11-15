package com.aegis.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aegis.dto.ApiResponse;
import com.aegis.model.Role;
import com.aegis.model.User;
import com.aegis.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class AuthController {

	@Autowired
	private AuthService authService;

	@PostMapping("/register")
	public ResponseEntity<ApiResponse<Object>> register(@Valid @RequestBody User user) {
		Map<String, Object> result = authService.register(user);
		int code = (int) result.get("code");
		Object data = result.containsKey("userId") ? Map.of("userId", result.get("userId")) : null;
		return ResponseEntity.status(code).body(new ApiResponse<>(code, (String) result.get("message"), data));
	}

	@PostMapping("/login")
	public ResponseEntity<ApiResponse<Object>> login(@RequestBody Map<String, String> credentials) {
		String username = credentials.get("username");
		String password = credentials.get("password");
		Map<String, Object> result = authService.login(username, password);
		int code = (int) result.get("code");

		Map<String, Object> data = new HashMap<>();
		if (result.containsKey("jwt")) {
			data.put("jwt", result.get("jwt"));
		}
		if (result.containsKey("user")) {
			data.put("user", result.get("user"));
		}

		return ResponseEntity.status(code)
				.body(new ApiResponse<>(code, (String) result.get("message"), data.isEmpty() ? null : data));
	}

	@GetMapping("/validate")
	public ResponseEntity<ApiResponse<Object>> validate(
			@RequestHeader(value = "Authorization", required = false) String authHeader,
			@RequestHeader(value = "Token", required = false) String tokenHeader) {
		String token = (authHeader != null && !authHeader.isBlank()) ? authHeader : tokenHeader;
		Map<String, Object> result = authService.validate(token);
		int code = (int) result.get("code");
		String message = result.containsKey("message") ? (String) result.get("message") : "Token is valid";
		return ResponseEntity.status(code).body(new ApiResponse<>(code, message, result.get("claims")));
	}

	@GetMapping("/users")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<ApiResponse<List<User>>> getUsers() {
		List<User> users = authService.getAllUsers();
		return ResponseEntity.ok(new ApiResponse<>(200, "Users retrieved successfully", users));
	}

	@PutMapping("/users/{id}/role")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<ApiResponse<Object>> updateRole(@PathVariable("id") Long id, @RequestParam("role") Role role) {
		Map<String, Object> result = authService.updateRole(id, role, SecurityContextHolder.getContext().getAuthentication().getName());
		int code = (int) result.get("code");
		return ResponseEntity.status(code).body(new ApiResponse<>(code, (String) result.get("message"), result.get("user")));
	}

	@DeleteMapping("/users/{id}")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<ApiResponse<Object>> deleteUser(@PathVariable("id") Long id) {
		Map<String, Object> result = authService.deleteUser(id, SecurityContextHolder.getContext().getAuthentication().getName());
		int code = (int) result.get("code");
		return ResponseEntity.status(code).body(new ApiResponse<>(code, (String) result.get("message"), null));
	}
}
