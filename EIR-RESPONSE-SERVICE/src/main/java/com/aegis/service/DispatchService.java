package com.aegis.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aegis.client.IncidentClient;
import com.aegis.client.ResourceClient;
import com.aegis.dto.ApiResponse;
import com.aegis.dto.DispatchRequest;
import com.aegis.dto.IncidentDTO;
import com.aegis.dto.ResourceDTO;
import com.aegis.model.DispatchMission;
import com.aegis.model.MissionStatus;
import com.aegis.repo.DispatchMissionRepository;

@Service
public class DispatchService {

	private static final Logger log = LoggerFactory.getLogger(DispatchService.class);

	@Autowired
	private DispatchMissionRepository missionRepository;

	@Autowired
	private IncidentClient incidentClient;

	@Autowired
	private ResourceClient resourceClient;

	/**
	 * Orchestrates a dispatch across the Incident and Resource services via
	 * Feign, then persists the mission locally. The @Transactional boundary
	 * only covers this service's own local write (missionRepository.save);
	 * the Feign calls touch other microservices' independently-owned
	 * databases, so a true distributed/ACID transaction across all three
	 * isn't feasible here (would require a saga/2PC pattern) and is an
	 * accepted limitation of this REST-orchestration design.
	 */
	@Transactional
	public Map<String, Object> executeDispatch(DispatchRequest request, Map<String, String> userClaims) {
		Map<String, Object> response = new HashMap<>();

		try {
			// 1. Inter-Service Call: Verify Incident Existence and Status
			ApiResponse<IncidentDTO> incidentResp = incidentClient.getIncidentById(request.getIncidentId());
			IncidentDTO incident = incidentResp != null ? incidentResp.getData() : null;
			if (incident == null) {
				response.put("code", 404);
				response.put("message", "Target incident #" + request.getIncidentId() + " not found");
				return response;
			}

			// 2. Inter-Service Call: Verify Resource Existence and Availability
			ApiResponse<ResourceDTO> resourceResp = resourceClient.getResourceById(request.getResourceId());
			ResourceDTO resource = resourceResp != null ? resourceResp.getData() : null;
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
			String dispatcherName = (userClaims != null && userClaims.get("fullName") != null
					&& !userClaims.get("fullName").trim().isEmpty())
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
			log.error("Dispatch orchestration failed for incident {} / resource {}: {}",
					request.getIncidentId(), request.getResourceId(), e.getMessage(), e);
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

	/**
	 * Marks a mission complete. The local mission record is the source of
	 * truth for "did this mission finish", so it is always saved; if the
	 * Feign calls to release the resource / re-open the incident's status
	 * fail, that failure is logged and surfaced to the caller via a non-200
	 * (207) response instead of being silently swallowed, but the mission's
	 * own completed state is not rolled back for it (the alternative -
	 * reporting the mission as still active when the field has already
	 * finished it - is worse).
	 */
	@Transactional
	public Map<String, Object> completeMission(Long id, String remarks) {
		Map<String, Object> response = new HashMap<>();

		Optional<DispatchMission> missionOpt = missionRepository.findById(id);
		if (missionOpt.isEmpty()) {
			response.put("code", 404);
			response.put("message", "Mission not found");
			return response;
		}

		DispatchMission mission = missionOpt.get();
		mission.setStatus(MissionStatus.MISSION_COMPLETED);
		mission.setCompletedAt(LocalDateTime.now());
		if (remarks != null && !remarks.trim().isEmpty()) {
			mission.setRemarks(remarks);
		}

		try {
			resourceClient.releaseResource(mission.getResourceId());
			incidentClient.updateStatus(mission.getIncidentId(), "CONTAINED");
		} catch (Exception e) {
			log.error("Mission {} marked complete locally, but releasing resource {} / updating incident {} failed: {}",
					id, mission.getResourceId(), mission.getIncidentId(), e.getMessage(), e);
			DispatchMission saved = missionRepository.save(mission);
			response.put("code", 207);
			response.put("message", "Mission marked completed, but releasing the resource / updating the incident status failed: "
					+ e.getMessage() + ". Please release/update manually.");
			response.put("mission", saved);
			return response;
		}

		DispatchMission saved = missionRepository.save(mission);
		response.put("code", 200);
		response.put("message", "Mission marked completed and resource released");
		response.put("mission", saved);
		return response;
	}

	@Transactional
	public Map<String, Object> deleteMission(Long id) {
		Map<String, Object> response = new HashMap<>();
		Optional<DispatchMission> missionOpt = missionRepository.findById(id);
		if (missionOpt.isEmpty()) {
			response.put("code", 404);
			response.put("message", "Mission not found");
			return response;
		}
		if (missionOpt.get().getStatus() != MissionStatus.MISSION_COMPLETED) {
			response.put("code", 409);
			response.put("message", "Only completed missions can be deleted; complete the mission first");
			return response;
		}
		missionRepository.deleteById(id);
		response.put("code", 200);
		response.put("message", "Mission deleted");
		return response;
	}
}
