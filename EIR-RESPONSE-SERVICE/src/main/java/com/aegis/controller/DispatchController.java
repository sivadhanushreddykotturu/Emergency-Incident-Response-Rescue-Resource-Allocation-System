package com.aegis.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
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
import com.aegis.dto.DispatchRequest;
import com.aegis.model.DispatchMission;
import com.aegis.service.DispatchService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/dispatch")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class DispatchController {

	@Autowired
	private DispatchService dispatchService;

	@PostMapping("/create")
	@PreAuthorize("hasAnyRole('ADMIN','OFFICIAL','DISPATCHER')")
	public ResponseEntity<ApiResponse<DispatchMission>> createDispatch(
			@Valid @RequestBody DispatchRequest request,
			HttpServletRequest httpRequest) {
		@SuppressWarnings("unchecked")
		Map<String, String> userClaims = (Map<String, String>) httpRequest.getAttribute("userClaims");

		Map<String, Object> result = dispatchService.executeDispatch(request, userClaims);
		return toResponse(result);
	}

	@GetMapping("/missions")
	public ResponseEntity<ApiResponse<List<DispatchMission>>> getAllMissions() {
		List<DispatchMission> missions = dispatchService.getAllMissions();
		return ResponseEntity.ok(ApiResponse.success(200, "Dispatch missions retrieved", missions));
	}

	@GetMapping("/missions/{id}")
	public ResponseEntity<ApiResponse<DispatchMission>> getMissionById(@PathVariable("id") Long id) {
		return dispatchService.getMissionById(id)
				.map(m -> ResponseEntity.ok(ApiResponse.success(200, "Mission found", m)))
				.orElseGet(() -> ResponseEntity.status(404).body(ApiResponse.<DispatchMission>error(404, "Mission not found")));
	}

	@PutMapping("/missions/{id}/complete")
	@PreAuthorize("hasAnyRole('ADMIN','OFFICIAL','DISPATCHER')")
	public ResponseEntity<ApiResponse<DispatchMission>> completeMission(
			@PathVariable("id") Long id,
			@RequestParam(value = "remarks", required = false) String remarks) {
		Map<String, Object> result = dispatchService.completeMission(id, remarks);
		return toResponse(result);
	}

	private ResponseEntity<ApiResponse<DispatchMission>> toResponse(Map<String, Object> result) {
		int code = (int) result.getOrDefault("code", 200);
		String message = (String) result.get("message");
		DispatchMission mission = (DispatchMission) result.get("mission");
		ApiResponse<DispatchMission> body = mission != null
				? ApiResponse.success(code, message, mission)
				: ApiResponse.error(code, message);
		return ResponseEntity.status(code).body(body);
	}

	@DeleteMapping("/missions/{id}")
	@PreAuthorize("hasAnyRole('ADMIN','OFFICIAL')")
	public ResponseEntity<ApiResponse<Void>> deleteMission(@PathVariable("id") Long id) {
		Map<String, Object> result = dispatchService.deleteMission(id);
		int code = (int) result.getOrDefault("code", 200);
		String message = (String) result.get("message");
		ApiResponse<Void> body = code == 200 ? ApiResponse.success(code, message, null) : ApiResponse.error(code, message);
		return ResponseEntity.status(code).body(body);
	}
}
