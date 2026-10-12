package com.aegis;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import com.aegis.model.DisasterType;
import com.aegis.model.Incident;
import com.aegis.model.IncidentStatus;
import com.aegis.model.SeverityLevel;
import com.aegis.repo.IncidentRepository;

@DataJpaTest
public class IncidentRepositoryTest {

	@Autowired
	private IncidentRepository incidentRepository;

	@Test
	@DisplayName("Positive Test: Save and find incident by ID and severity")
	void testSaveAndFindIncident_Positive() {
		Incident inc = new Incident(
				"Coastal Tidal Surge",
				DisasterType.CYCLONE,
				SeverityLevel.CRITICAL,
				"Sector Alpha",
				"Test disaster description for validation",
				15,
				IncidentStatus.REPORTED,
				"Officer Vance"
		);

		Incident saved = incidentRepository.save(inc);

		assertThat(saved.getId()).isNotNull();
		assertThat(incidentRepository.findById(saved.getId())).isPresent();
		assertThat(saved.getDisasterType()).isEqualTo(DisasterType.CYCLONE);

		List<Incident> criticals = incidentRepository.findBySeverityLevel(SeverityLevel.CRITICAL);
		assertThat(criticals).isNotEmpty();
	}

	@Test
	@DisplayName("Positive Test: Query incidents by zone location")
	void testFindByZoneLocation_Positive() {
		Incident inc = new Incident(
				"Flash Flood Sector Delta",
				DisasterType.FLOOD,
				SeverityLevel.HIGH,
				"Sector Delta",
				"Water rising fast",
				25,
				IncidentStatus.REPORTED,
				"Commander Sarah"
		);
		incidentRepository.save(inc);

		List<Incident> deltaIncidents = incidentRepository.findByZoneLocationIgnoreCase("Sector Delta");
		assertThat(deltaIncidents).isNotEmpty();
		assertThat(deltaIncidents.get(0).getZoneLocation()).isEqualTo("Sector Delta");
	}

	@Test
	@DisplayName("Negative Test: Query incidents for non-existent zone returns empty list")
	void testFindByZoneLocation_Negative_NotFound() {
		List<Incident> results = incidentRepository.findByZoneLocationIgnoreCase("Sector NonExistent 99");
		assertThat(results).isEmpty();
	}

	@Test
	@DisplayName("Negative Test: Query incident by non-existent ID returns empty Optional")
	void testFindById_Negative_NotFound() {
		Optional<Incident> opt = incidentRepository.findById(999999L);
		assertThat(opt).isEmpty();
	}
}
