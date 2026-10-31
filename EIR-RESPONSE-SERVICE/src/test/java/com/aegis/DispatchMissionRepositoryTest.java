package com.aegis;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import com.aegis.model.DispatchMission;
import com.aegis.model.MissionStatus;
import com.aegis.repo.DispatchMissionRepository;

@DataJpaTest
public class DispatchMissionRepositoryTest {

	@Autowired
	private DispatchMissionRepository missionRepository;

	@Test
	@DisplayName("Positive Test: Save dispatch mission and query by incident ID")
	void testSaveAndFindByIncidentId_Positive() {
		DispatchMission mission = new DispatchMission(
				101L, "Tidal Flood", "Sector Alpha",
				202L, "Amphibious Boat Alpha", "RESCUE_BOAT",
				"MarineSquad", "Commander Sarah Connor", "Deploy immediately"
		);

		DispatchMission saved = missionRepository.save(mission);
		assertThat(saved.getId()).isNotNull();

		List<DispatchMission> missions = missionRepository.findByIncidentId(101L);
		assertThat(missions).isNotEmpty();
		assertThat(missions.get(0).getResourceName()).isEqualTo("Amphibious Boat Alpha");
		assertThat(missions.get(0).getStatus()).isEqualTo(MissionStatus.DISPATCHED);
	}

	@Test
	@DisplayName("Positive Test: Query missions by status")
	void testFindByStatus_Positive() {
		DispatchMission mission = new DispatchMission(
				102L, "Chemical Spill", "Sector Delta",
				203L, "HAZMAT Fire Engine", "FIREFIGHTER_SQUAD",
				"HazmatTeam", "Dispatcher Reed", "Contain vapor"
		);
		missionRepository.save(mission);

		List<DispatchMission> dispatched = missionRepository.findByStatus(MissionStatus.DISPATCHED);
		assertThat(dispatched).isNotEmpty();
	}

	@Test
	@DisplayName("Negative Test: Query by non-existent incident ID returns empty list")
	void testFindByIncidentId_Negative_NotFound() {
		List<DispatchMission> missions = missionRepository.findByIncidentId(999999L);
		assertThat(missions).isEmpty();
	}

	@Test
	@DisplayName("Negative Test: Query by non-existent mission ID returns empty Optional")
	void testFindById_Negative_NotFound() {
		Optional<DispatchMission> opt = missionRepository.findById(777777L);
		assertThat(opt).isEmpty();
	}
}
