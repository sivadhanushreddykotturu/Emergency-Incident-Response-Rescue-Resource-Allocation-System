package com.aegis;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import com.aegis.model.Incident;
import com.aegis.repo.IncidentRepository;

@DataJpaTest
public class IncidentRepositoryTest {

	@Autowired
	private IncidentRepository incidentRepository;

	@Test
	void testSaveAndFindIncident() {
		Incident inc = new Incident(
				"Coastal Tidal Surge",
				"CYCLONE",
				"CRITICAL",
				"Sector Alpha",
				"Test disaster description for validation",
				15,
				"REPORTED",
				"Officer Vance"
		);

		Incident saved = incidentRepository.save(inc);

		assertThat(saved.getId()).isNotNull();
		assertThat(incidentRepository.findById(saved.getId())).isPresent();
		assertThat(saved.getDisasterType()).isEqualTo("CYCLONE");

		List<Incident> criticals = incidentRepository.findBySeverityLevel("CRITICAL");
		assertThat(criticals).isNotEmpty();
	}

}
