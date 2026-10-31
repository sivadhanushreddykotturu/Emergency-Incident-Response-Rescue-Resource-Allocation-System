package com.aegis;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.aegis.client.IncidentClient;
import com.aegis.client.ResourceClient;
import com.aegis.dto.ApiResponse;
import com.aegis.dto.DispatchRequest;
import com.aegis.dto.IncidentDTO;
import com.aegis.dto.ResourceDTO;
import com.aegis.model.DispatchMission;
import com.aegis.model.MissionStatus;
import com.aegis.repo.DispatchMissionRepository;
import com.aegis.service.DispatchService;

@ExtendWith(MockitoExtension.class)
public class DispatchServiceTest {

	@Mock
	private DispatchMissionRepository missionRepository;

	@Mock
	private IncidentClient incidentClient;

	@Mock
	private ResourceClient resourceClient;

	@InjectMocks
	private DispatchService dispatchService;

	@Test
	@DisplayName("Positive Test: Successfully execute dispatch with inter-service Feign calls")
	void testExecuteDispatch_Positive() {
		DispatchRequest req = new DispatchRequest(1L, 2L, "Squad Alpha", "Deploy boats immediately");

		IncidentDTO incident = new IncidentDTO();
		incident.setId(1L);
		incident.setTitle("Coastal Flood");
		incident.setZoneLocation("Sector Alpha");

		ResourceDTO resource = new ResourceDTO();
		resource.setId(2L);
		resource.setResourceName("Amphibious Boat");
		resource.setResourceType("BOAT");
		resource.setStatus("AVAILABLE");
		resource.setContactSquad("Squad Alpha");

		DispatchMission savedMission = new DispatchMission(
				1L, "Coastal Flood", "Sector Alpha",
				2L, "Amphibious Boat", "BOAT",
				"Squad Alpha", "Chief Sarah", "Deploy boats immediately"
		);
		savedMission.setId(50L);

		when(incidentClient.getIncidentById(1L)).thenReturn(ApiResponse.success(200, "ok", incident));
		when(resourceClient.getResourceById(2L)).thenReturn(ApiResponse.success(200, "ok", resource));
		when(missionRepository.save(any(DispatchMission.class))).thenReturn(savedMission);

		Map<String, Object> result = dispatchService.executeDispatch(req, Map.of("fullName", "Chief Sarah"));

		assertThat(result.get("code")).isEqualTo(200);
		assertThat(result.get("mission")).isNotNull();
		verify(resourceClient).allocateResource(2L, 1L);
		verify(incidentClient).updateStatus(1L, "IN_PROGRESS");
	}

	@Test
	@DisplayName("Negative Test: Dispatch with non-existent target incident returns code 404")
	void testExecuteDispatch_Negative_IncidentNotFound() {
		DispatchRequest req = new DispatchRequest(999L, 2L, "Squad Alpha", "Deploy");
		when(incidentClient.getIncidentById(999L)).thenReturn(null);

		Map<String, Object> result = dispatchService.executeDispatch(req, Map.of("fullName", "Chief Sarah"));
		assertThat(result.get("code")).isEqualTo(404);
		assertThat(result.get("message").toString()).contains("incident #999 not found");
	}

	@Test
	@DisplayName("Negative Test: Dispatch with non-existent rescue resource returns code 404")
	void testExecuteDispatch_Negative_ResourceNotFound() {
		DispatchRequest req = new DispatchRequest(1L, 888L, "Squad Alpha", "Deploy");

		IncidentDTO incident = new IncidentDTO();
		incident.setId(1L);
		when(incidentClient.getIncidentById(1L)).thenReturn(ApiResponse.success(200, "ok", incident));
		when(resourceClient.getResourceById(888L)).thenReturn(null);

		Map<String, Object> result = dispatchService.executeDispatch(req, Map.of("fullName", "Chief Sarah"));
		assertThat(result.get("code")).isEqualTo(404);
		assertThat(result.get("message").toString()).contains("resource #888 not found");
	}

	@Test
	@DisplayName("Negative Test: Dispatch resource that is already ALLOCATED returns code 400")
	void testExecuteDispatch_Negative_ResourceAlreadyAllocated() {
		DispatchRequest req = new DispatchRequest(1L, 2L, "Squad Alpha", "Deploy");

		IncidentDTO incident = new IncidentDTO();
		incident.setId(1L);

		ResourceDTO resource = new ResourceDTO();
		resource.setId(2L);
		resource.setResourceName("Rescue Chopper 1");
		resource.setStatus("ALLOCATED");

		when(incidentClient.getIncidentById(1L)).thenReturn(ApiResponse.success(200, "ok", incident));
		when(resourceClient.getResourceById(2L)).thenReturn(ApiResponse.success(200, "ok", resource));

		Map<String, Object> result = dispatchService.executeDispatch(req, Map.of("fullName", "Chief Sarah"));
		assertThat(result.get("code")).isEqualTo(400);
		assertThat(result.get("message").toString()).contains("already ALLOCATED");
	}

	@Test
	@DisplayName("Positive Test: Complete mission marks status MISSION_COMPLETED")
	void testCompleteMission_Positive() {
		DispatchMission mission = new DispatchMission(
				1L, "Flood", "Alpha", 2L, "Boat", "BOAT", "Squad", "Sarah", "Note"
		);
		mission.setId(10L);

		when(missionRepository.findById(10L)).thenReturn(Optional.of(mission));
		when(missionRepository.save(any(DispatchMission.class))).thenReturn(mission);

		Map<String, Object> result = dispatchService.completeMission(10L, "Evacuation complete");
		assertThat(result.get("code")).isEqualTo(200);
		DispatchMission completed = (DispatchMission) result.get("mission");
		assertThat(completed.getStatus()).isEqualTo(MissionStatus.MISSION_COMPLETED);
		verify(resourceClient).releaseResource(2L);
	}

	@Test
	@DisplayName("Negative Test: Complete non-existent mission returns code 404")
	void testCompleteMission_Negative_NotFound() {
		when(missionRepository.findById(999L)).thenReturn(Optional.empty());

		Map<String, Object> result = dispatchService.completeMission(999L, "Evacuation complete");
		assertThat(result.get("code")).isEqualTo(404);
		assertThat(result.get("mission")).isNull();
	}

	@Test
	@DisplayName("Negative Test: Complete mission still saves locally when resource release Feign call fails")
	void testCompleteMission_Negative_ReleaseFailsButMissionStillSaved() {
		DispatchMission mission = new DispatchMission(
				1L, "Flood", "Alpha", 2L, "Boat", "BOAT", "Squad", "Sarah", "Note"
		);
		mission.setId(11L);

		when(missionRepository.findById(11L)).thenReturn(Optional.of(mission));
		when(missionRepository.save(any(DispatchMission.class))).thenReturn(mission);
		org.mockito.Mockito.doThrow(new RuntimeException("Resource service unavailable"))
				.when(resourceClient).releaseResource(2L);

		Map<String, Object> result = dispatchService.completeMission(11L, "Evacuation complete");
		assertThat(result.get("code")).isEqualTo(207);
		DispatchMission completed = (DispatchMission) result.get("mission");
		assertThat(completed.getStatus()).isEqualTo(MissionStatus.MISSION_COMPLETED);
	}
}
