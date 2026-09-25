package com.aegis.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aegis.dto.DispatchRequest;
import com.aegis.model.DispatchMission;
import com.aegis.service.DispatchService;
import com.aegis.service.JWTService;

@RestController
@RequestMapping("/dispatch")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class DispatchController {

	@Autowired
	private DispatchService dispatchService;

	@Autowired
	private JWTService jwtService;

	@PostMapping("/create")
	public ResponseEntity<Object> createDispatch(
			@RequestBody DispatchRequest request,
			@RequestHeader(value = "Token", required = false) String tokenHeader,
			@RequestHeader(value = "Authorization", required = false) String authHeader) {
		Map<String, String> userClaims = null;
		String token = tokenHeader != null ? tokenHeader : authHeader;
		if (token != null && !token.trim().isEmpty()) {
			try {
				userClaims = jwtService.validateJWT(token);
			} catch (Exception e) {
				Map<String, Object> err = new HashMap<>();
				err.put("code", 401);
				err.put("message", "JWT Authentication Failed: " + e.getMessage());
				return ResponseEntity.status(401).body(err);
			}
		}

		Map<String, Object> result = dispatchService.executeDispatch(request, userClaims);
		int code = (int) result.getOrDefault("code", 200);
		return ResponseEntity.status(code).body(result);
	}

	@GetMapping("/missions")
	public ResponseEntity<List<DispatchMission>> getAllMissions() {
		return ResponseEntity.ok(dispatchService.getAllMissions());
	}

	@GetMapping("/missions/{id}")
	public ResponseEntity<Object> getMissionById(@PathVariable("id") Long id) {
		return dispatchService.getMissionById(id)
				.map(m -> ResponseEntity.ok((Object) m))
				.orElseGet(() -> ResponseEntity.status(404).body(Map.of("code", 404, "message", "Mission not found")));
	}

	@PutMapping("/missions/{id}/complete")
	public ResponseEntity<Object> completeMission(
			@PathVariable("id") Long id,
			@RequestParam(value = "remarks", required = false) String remarks) {
		return dispatchService.completeMission(id, remarks)
				.map(m -> ResponseEntity.ok((Object) Map.of("code", 200, "message", "Mission marked completed and resource released", "mission", m)))
				.orElseGet(() -> ResponseEntity.status(404).body(Map.of("code", 404, "message", "Mission not found")));
	}
}
