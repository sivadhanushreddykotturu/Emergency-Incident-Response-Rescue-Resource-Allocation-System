package com.aegis.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Optional;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aegis.dto.ApiResponse;
import com.aegis.model.Resource;
import com.aegis.model.ResourceStatus;
import com.aegis.service.ResourceService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/resources")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class ResourceController {

	@Autowired
	private ResourceService resourceService;

	@Value("${service.instance.name:EIR-RESOURCE-SERVICE}")
	private String instanceName;

	@Value("${server.port:8003}")
	private String serverPort;

	@PostMapping
	@PreAuthorize("hasAnyRole('ADMIN','OFFICIAL','DISPATCHER')")
	public ResponseEntity<ApiResponse<Resource>> registerResource(@Valid @RequestBody Resource resource) {
		Resource saved = resourceService.registerResource(resource);
		return ResponseEntity.status(HttpStatus.CREATED)
				.body(ApiResponse.success(HttpStatus.CREATED.value(), "Rescue Resource Asset Registered Successfully", saved));
	}

	@GetMapping
	public ResponseEntity<ApiResponse<List<Resource>>> getAllResources() {
		return ResponseEntity.ok(ApiResponse.success("Resources retrieved successfully", resourceService.getAllResources()));
	}

	@GetMapping("/{id}")
	public ResponseEntity<ApiResponse<Resource>> getResourceById(@PathVariable("id") Long id) {
		return resourceService.getResourceById(id)
				.map(res -> ResponseEntity.ok(ApiResponse.success("Resource found", res)))
				.orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
						.body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Resource not found")));
	}

	@GetMapping("/available")
	public ResponseEntity<ApiResponse<List<Resource>>> getAvailableResources(
			@RequestParam(value = "type", required = false) String type,
			@RequestParam(value = "zone", required = false) String zone) {
		return ResponseEntity.ok(
				ApiResponse.success("Available resources retrieved", resourceService.getAvailableResources(type, zone)));
	}

	@PutMapping("/{id}/allocate")
	@PreAuthorize("hasAnyRole('ADMIN','OFFICIAL','DISPATCHER')")
	public ResponseEntity<ApiResponse<Resource>> allocateResource(
			@PathVariable("id") Long id,
			@RequestParam("incidentId") Long incidentId) {
		return resourceService.allocateResource(id, incidentId)
				.map(res -> ResponseEntity.ok(ApiResponse.success("Resource allocated to incident #" + incidentId, res)))
				.orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
						.body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Resource not found")));
	}

	@PutMapping("/{id}/release")
	@PreAuthorize("hasAnyRole('ADMIN','OFFICIAL','DISPATCHER')")
	public ResponseEntity<ApiResponse<Resource>> releaseResource(@PathVariable("id") Long id) {
		return resourceService.releaseResource(id)
				.map(res -> ResponseEntity.ok(ApiResponse.success("Resource released and marked AVAILABLE", res)))
				.orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
						.body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Resource not found")));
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

	@DeleteMapping("/{id}")
	@PreAuthorize("hasAnyRole('ADMIN','OFFICIAL')")
	public ResponseEntity<ApiResponse<Void>> deleteResource(@PathVariable("id") Long id) {
		Optional<Resource> existing = resourceService.getResourceById(id);
		if (existing.isEmpty()) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND)
					.body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Resource not found"));
		}
		if (existing.get().getStatus() == ResourceStatus.ALLOCATED) {
			return ResponseEntity.status(HttpStatus.CONFLICT)
					.body(ApiResponse.error(HttpStatus.CONFLICT.value(), "Resource is allocated to a mission; release it before deleting"));
		}
		resourceService.deleteResource(id);
		return ResponseEntity.ok(ApiResponse.success("Resource deleted", null));
	}
}
