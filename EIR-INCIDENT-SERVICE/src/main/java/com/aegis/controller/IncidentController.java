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

import com.aegis.model.Incident;
import com.aegis.service.IncidentService;
import com.aegis.service.JWTService;

@RestController
@RequestMapping("/incidents")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class IncidentController {

	@Autowired
	private IncidentService incidentService;

	@Autowired
	private JWTService jwtService;

	@PostMapping
	public ResponseEntity<Object> reportIncident(
			@RequestBody Incident incident,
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

		Incident saved = incidentService.reportIncident(incident, userClaims);
		Map<String, Object> response = new HashMap<>();
		response.put("code", 200);
		response.put("message", "Emergency Incident Logged Successfully");
		response.put("incident", saved);
		return ResponseEntity.ok(response);
	}

	@GetMapping
	public ResponseEntity<List<Incident>> getAllIncidents() {
		return ResponseEntity.ok(incidentService.getAllIncidents());
	}

	@GetMapping("/{id}")
	public ResponseEntity<Object> getIncidentById(@PathVariable("id") Long id) {
		return incidentService.getIncidentById(id)
				.map(inc -> ResponseEntity.ok((Object) inc))
				.orElseGet(() -> ResponseEntity.status(404).body(Map.of("code", 404, "message", "Incident not found")));
	}

	@PutMapping("/{id}/status")
	public ResponseEntity<Object> updateStatus(
			@PathVariable("id") Long id,
			@RequestParam("status") String status) {
		return incidentService.updateStatus(id, status)
				.map(inc -> ResponseEntity.ok((Object) Map.of("code", 200, "message", "Incident status updated to " + status, "incident", inc)))
				.orElseGet(() -> ResponseEntity.status(404).body(Map.of("code", 404, "message", "Incident not found")));
	}

	@GetMapping("/zone/{zone}")
	public ResponseEntity<List<Incident>> getIncidentsByZone(@PathVariable("zone") String zone) {
		return ResponseEntity.ok(incidentService.getIncidentsByZone(zone));
	}
}
