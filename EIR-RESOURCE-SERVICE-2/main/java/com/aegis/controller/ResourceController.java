package com.aegis.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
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

import com.aegis.model.Resource;
import com.aegis.service.JWTService;
import com.aegis.service.ResourceService;

@RestController
@RequestMapping("/resources")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class ResourceController {

	@Autowired
	private ResourceService resourceService;

	@Autowired
	private JWTService jwtService;

	@Value("${service.instance.name:EIR-RESOURCE-SERVICE}")
	private String instanceName;

	@Value("${server.port:8003}")
	private String serverPort;

	@PostMapping
	public ResponseEntity<Object> registerResource(
			@RequestBody Resource resource,
			@RequestHeader(value = "Token", required = false) String tokenHeader,
			@RequestHeader(value = "Authorization", required = false) String authHeader) {
		String token = tokenHeader != null ? tokenHeader : authHeader;
		if (token != null && !token.trim().isEmpty()) {
			try {
				jwtService.validateJWT(token);
			} catch (Exception e) {
				Map<String, Object> err = new HashMap<>();
				err.put("code", 401);
				err.put("message", "JWT Authentication Failed: " + e.getMessage());
				return ResponseEntity.status(401).body(err);
			}
		}

		Resource saved = resourceService.registerResource(resource);
		Map<String, Object> response = new HashMap<>();
		response.put("code", 200);
		response.put("message", "Rescue Resource Asset Registered Successfully");
		response.put("resource", saved);
		return ResponseEntity.ok(response);
	}

	@GetMapping
	public ResponseEntity<List<Resource>> getAllResources() {
		return ResponseEntity.ok(resourceService.getAllResources());
	}

	@GetMapping("/{id}")
	public ResponseEntity<Object> getResourceById(@PathVariable("id") Long id) {
		return resourceService.getResourceById(id)
				.map(res -> ResponseEntity.ok((Object) res))
				.orElseGet(() -> ResponseEntity.status(404).body(Map.of("code", 404, "message", "Resource not found")));
	}

	@GetMapping("/available")
	public ResponseEntity<List<Resource>> getAvailableResources(
			@RequestParam(value = "type", required = false) String type,
			@RequestParam(value = "zone", required = false) String zone) {
		return ResponseEntity.ok(resourceService.getAvailableResources(type, zone));
	}

	@PutMapping("/{id}/allocate")
	public ResponseEntity<Object> allocateResource(
			@PathVariable("id") Long id,
			@RequestParam("incidentId") Long incidentId) {
		return resourceService.allocateResource(id, incidentId)
				.map(res -> ResponseEntity.ok((Object) Map.of("code", 200, "message", "Resource allocated to incident #" + incidentId, "resource", res)))
				.orElseGet(() -> ResponseEntity.status(404).body(Map.of("code", 404, "message", "Resource not found")));
	}

	@PutMapping("/{id}/release")
	public ResponseEntity<Object> releaseResource(@PathVariable("id") Long id) {
		return resourceService.releaseResource(id)
				.map(res -> ResponseEntity.ok((Object) Map.of("code", 200, "message", "Resource released and marked AVAILABLE", "resource", res)))
				.orElseGet(() -> ResponseEntity.status(404).body(Map.of("code", 404, "message", "Resource not found")));
	}

	@GetMapping("/health")
	public ResponseEntity<Map<String, Object>> healthCheck() {
		Map<String, Object> health = new HashMap<>();
		health.put("status", "UP");
		health.put("service", "EIR-RESOURCE-SERVICE");
		health.put("instance", instanceName);
		health.put("port", serverPort);
		health.put("message", "Aegis Resource Service responding from port " + serverPort);
		return ResponseEntity.ok(health);
	}
}
