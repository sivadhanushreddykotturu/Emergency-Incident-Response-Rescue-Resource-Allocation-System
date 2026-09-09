package com.aegis.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aegis.model.User;
import com.aegis.service.AuthService;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class AuthController {

	@Autowired
	private AuthService authService;

	@PostMapping("/register")
	public Map<String, Object> register(@RequestBody User user) {
		return authService.register(user);
	}

	@PostMapping("/login")
	public Map<String, Object> login(@RequestBody Map<String, String> credentials) {
		String username = credentials.get("username");
		String password = credentials.get("password");
		return authService.login(username, password);
	}

	@GetMapping("/validate")
	public Map<String, Object> validate(@RequestHeader(value = "Token", required = false) String tokenHeader,
	                                    @RequestHeader(value = "Authorization", required = false) String authHeader) {
		String token = tokenHeader != null ? tokenHeader : authHeader;
		return authService.validate(token);
	}

	@GetMapping("/users")
	public List<User> getUsers() {
		return authService.getAllUsers();
	}
}
