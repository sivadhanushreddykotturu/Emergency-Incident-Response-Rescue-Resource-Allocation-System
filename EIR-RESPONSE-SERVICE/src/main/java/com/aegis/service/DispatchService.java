package com.aegis.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.aegis.client.IncidentClient;
import com.aegis.client.ResourceClient;
import com.aegis.dto.DispatchRequest;
import com.aegis.dto.IncidentDTO;
import com.aegis.dto.ResourceDTO;
import com.aegis.model.DispatchMission;
import com.aegis.repo.DispatchMissionRepository;

@Service
public class DispatchService {

	@Autowired
	private DispatchMissionRepository missionRepository;

	@Autowired
	private IncidentClient incidentClient;

	@Autowired
	private ResourceClient resourceClient;

	public Map<String, Object> executeDispatch(DispatchRequest request, Map<String, String> userClaims) {
		Map<String, Object> response = new HashMap<>();

		try {
			// 1. Inter-Service Call: Verify Incident Existence and Status
			IncidentDTO incident = incidentClient.getIncidentById(request.getIncidentId());
			if (incident == null) {
				response.put("code", 404);
				response.put("message", "Target incident #" + request.getIncidentId() + " not found");
				return response;
			}

			// 2. Inter-Service Call: Verify Resource Existence and Availability
			ResourceDTO resource = resourceClient.getResourceById(request.getResourceId());
			if (resource == null) {
				response.put("code", 404);
				response.put("message", "Rescue asset resource #" + request.getResourceId() + " not found");
				return response;
			}

			if ("ALLOCATED".equalsIgnoreCase(resource.getStatus())) {
				response.put("code", 400);
				response.put("message", "Resource '" + resource.getResourceName() + "' is already ALLOCATED to another mission");
				return response;
			}

			// 3. Inter-Service Call: Allocate Resource to Incident
			resourceClient.allocateResource(request.getResourceId(), request.getIncidentId());

			// 4. Inter-Service Call: Update Incident Status to IN_PROGRESS
			incidentClient.updateStatus(request.getIncidentId(), "IN_PROGRESS");

			// 5. Create and Save Dispatch Mission Record
			String dispatcherName = (userClaims != null && userClaims.get("fullName") != null)
					? userClaims.get("fullName")
					: "EOC Central Command";

			DispatchMission mission = new DispatchMission(
					incident.getId(),
					incident.getTitle(),
					incident.getZoneLocation(),
					resource.getId(),
					resource.getResourceName(),
					resource.getResourceType(),
					request.getResponderTeamId() != null ? request.getResponderTeamId() : resource.getContactSquad(),
					dispatcherName,
					request.getRemarks() != null ? request.getRemarks() : "Urgent rescue dispatch initiated"
			);

			DispatchMission savedMission = missionRepository.save(mission);

			response.put("code", 200);
			response.put("message", "Rescue Dispatch Mission #" + savedMission.getId() + " Successfully Orchestrated");
			response.put("mission", savedMission);
			response.put("interServiceStatus", "Incident verified & updated -> Resource allocated -> Mission logged");
			return response;

		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", "Inter-service dispatch communication error: " + e.getMessage());
			return response;
		}
	}

	public List<DispatchMission> getAllMissions() {
		return missionRepository.findAll();
	}

	public Optional<DispatchMission> getMissionById(Long id) {
		return missionRepository.findById(id);
	}

	public Optional<DispatchMission> completeMission(Long id, String remarks) {
		return missionRepository.findById(id).map(mission -> {
			mission.setStatus("MISSION_COMPLETED");
			mission.setCompletedAt(LocalDateTime.now());
			if (remarks != null && !remarks.trim().isEmpty()) {
				mission.setRemarks(remarks);
			}

			// Release resource via Inter-Service Feign Call
			try {
				resourceClient.releaseResource(mission.getResourceId());
				incidentClient.updateStatus(mission.getIncidentId(), "CONTAINED");
			} catch (Exception ignored) {
			}

			return missionRepository.save(mission);
		});
	}
}
