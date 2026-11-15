package com.aegis.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aegis.model.Role;
import com.aegis.model.User;
import com.aegis.repo.UserRepository;
import jakarta.annotation.PostConstruct;

@Service
public class AuthService {

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private JWTService jwtService;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@PostConstruct
	public void initDefaultUsers() {
		if (userRepository.count() == 0) {
			userRepository.save(new User("commander", passwordEncoder.encode("aegis123"), "Chief Officer Sarah Connor",
					Role.OFFICIAL, "Emergency Operations Center", "EOC-01"));
			userRepository.save(new User("responder1", passwordEncoder.encode("aegis123"), "Captain Alex Vance",
					Role.RESPONDER, "Coastal Rescue Squad", "CRS-09"));
			userRepository.save(new User("dispatcher1", passwordEncoder.encode("aegis123"), "Dispatcher Marcus Reed",
					Role.DISPATCHER, "Resource Coordination Command", "RCC-14"));
			userRepository.save(new User("admin", passwordEncoder.encode("aegis123"), "System Administrator",
					Role.ADMIN, "IT Command", "ADM-01"));
		}
	}

	@Transactional
	public Map<String, Object> register(User user) {
		Map<String, Object> response = new HashMap<>();
		if (userRepository.existsByUsername(user.getUsername())) {
			response.put("code", 400);
			response.put("message", "User with username '" + user.getUsername() + "' already exists");
			return response;
		}

		if (user.getRole() == null) {
			user.setRole(Role.RESPONDER);
		}
		user.setPassword(passwordEncoder.encode(user.getPassword()));

		User saved = userRepository.save(user);
		response.put("code", 200);
		response.put("message", "Aegis Emergency Responder Registered Successfully");
		response.put("userId", saved.getId());
		return response;
	}

	public Map<String, Object> login(String username, String password) {
		Map<String, Object> response = new HashMap<>();
		Optional<User> userOpt = userRepository.findByUsername(username);

		if (userOpt.isEmpty() || password == null || !passwordEncoder.matches(password, userOpt.get().getPassword())) {
			response.put("code", 401);
			response.put("message", "Authentication Failed: Invalid Credentials");
			return response;
		}

		User user = userOpt.get();
		String token = jwtService.generateJWT(user);

		response.put("code", 200);
		response.put("message", "Login Successful");
		response.put("jwt", token);
		response.put("user", Map.of(
				"id", user.getId(),
				"username", user.getUsername(),
				"fullName", user.getFullName(),
				"role", user.getRole(),
				"department", user.getDepartment()
		));
		return response;
	}

	public Map<String, Object> validate(String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			Map<String, String> claims = jwtService.validateJWT(token);
			response.put("code", 200);
			response.put("valid", true);
			response.put("claims", claims);
			return response;
		} catch (Exception e) {
			response.put("code", 401);
			response.put("valid", false);
			response.put("message", e.getMessage());
			return response;
		}
	}

	public List<User> getAllUsers() {
		return userRepository.findAll();
	}

	@Transactional
	public Map<String, Object> updateRole(Long id, Role role, String actorUsername) {
		Map<String, Object> response = new HashMap<>();
		Optional<User> userOpt = userRepository.findById(id);
		if (userOpt.isEmpty()) {
			response.put("code", 404);
			response.put("message", "User not found");
			return response;
		}
		User user = userOpt.get();
		if (user.getUsername().equals(actorUsername)) {
			response.put("code", 409);
			response.put("message", "You cannot change your own role");
			return response;
		}
		user.setRole(role);
		response.put("code", 200);
		response.put("message", "Role updated to " + role);
		response.put("user", userRepository.save(user));
		return response;
	}

	@Transactional
	public Map<String, Object> deleteUser(Long id, String actorUsername) {
		Map<String, Object> response = new HashMap<>();
		Optional<User> userOpt = userRepository.findById(id);
		if (userOpt.isEmpty()) {
			response.put("code", 404);
			response.put("message", "User not found");
			return response;
		}
		if (userOpt.get().getUsername().equals(actorUsername)) {
			response.put("code", 409);
			response.put("message", "You cannot delete your own account");
			return response;
		}
		userRepository.deleteById(id);
		response.put("code", 200);
		response.put("message", "User deleted");
		return response;
	}
}
