package com.aegis.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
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
import com.aegis.model.DisasterType;
import com.aegis.model.Incident;
import com.aegis.model.IncidentStatus;
import com.aegis.model.SeverityLevel;
import com.aegis.service.IncidentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/incidents")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class IncidentController {

	@Autowired
	private IncidentService incidentService;

	@SuppressWarnings("unchecked")
	private Map<String, String> currentUserClaims() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		if (auth != null && auth.getDetails() instanceof Map) {
			return (Map<String, String>) auth.getDetails();
		}
		return null;
	}

	@PostMapping
	public ResponseEntity<ApiResponse<Incident>> reportIncident(@Valid @RequestBody Incident incident) {
		Incident saved = incidentService.reportIncident(incident, currentUserClaims());
		return ResponseEntity.status(HttpStatus.CREATED)
				.body(ApiResponse.success(HttpStatus.CREATED.value(), "Emergency Incident Logged Successfully", saved));
	}

	@GetMapping
	public ResponseEntity<ApiResponse<List<Incident>>> getAllIncidents() {
		return ResponseEntity.ok(ApiResponse.success("OK", incidentService.getAllIncidents()));
	}

	@GetMapping("/{id}")
	public ResponseEntity<ApiResponse<Incident>> getIncidentById(@PathVariable("id") Long id) {
		return incidentService.getIncidentById(id)
				.map(inc -> ResponseEntity.ok(ApiResponse.success("OK", inc)))
				.orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
						.body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Incident not found")));
	}

	@PutMapping("/{id}/status")
	@PreAuthorize("hasAnyRole('ADMIN','OFFICIAL','DISPATCHER')")
	public ResponseEntity<ApiResponse<Incident>> updateStatus(
			@PathVariable("id") Long id,
			@RequestParam("status") IncidentStatus status) {
		return incidentService.updateStatus(id, status)
				.map(inc -> ResponseEntity.ok(ApiResponse.success("Incident status updated to " + status, inc)))
				.orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
						.body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Incident not found")));
	}

	@GetMapping("/zone/{zone}")
	public ResponseEntity<ApiResponse<List<Incident>>> getIncidentsByZone(@PathVariable("zone") String zone) {
		return ResponseEntity.ok(ApiResponse.success("OK", incidentService.getIncidentsByZone(zone)));
	}

	@GetMapping("/severity/{level}")
	public ResponseEntity<ApiResponse<List<Incident>>> getIncidentsBySeverity(
			@PathVariable("level") SeverityLevel level) {
		return ResponseEntity.ok(ApiResponse.success("OK", incidentService.getIncidentsBySeverity(level)));
	}

	@GetMapping("/type/{type}")
	public ResponseEntity<ApiResponse<List<Incident>>> getIncidentsByType(@PathVariable("type") DisasterType type) {
		return ResponseEntity.ok(ApiResponse.success("OK", incidentService.getIncidentsByType(type)));
	}

	@DeleteMapping("/{id}")
	@PreAuthorize("hasAnyRole('ADMIN','OFFICIAL')")
	public ResponseEntity<ApiResponse<Void>> deleteIncident(@PathVariable("id") Long id) {
		if (!incidentService.deleteIncident(id)) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND)
					.body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Incident not found"));
		}
		return ResponseEntity.ok(ApiResponse.success("Incident deleted", null));
	}
}
