package com.aegis;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.aegis.model.DisasterType;
import com.aegis.model.Incident;
import com.aegis.model.IncidentStatus;
import com.aegis.model.SeverityLevel;
import com.aegis.repo.IncidentRepository;
import com.aegis.service.IncidentService;

@ExtendWith(MockitoExtension.class)
public class IncidentServiceTest {

	@Mock
	private IncidentRepository incidentRepository;

	@InjectMocks
	private IncidentService incidentService;

	@Test
	@DisplayName("Positive Test: Report incident assigns reporter from claims and preserves status")
	void testReportIncident_Positive() {
		Incident incident = new Incident("Chemical Leak", DisasterType.INDUSTRIAL_HAZARD, SeverityLevel.CRITICAL,
				"Sector Beta", "Refinery leak", 12, IncidentStatus.REPORTED, null);
		incident.setId(10L);

		Map<String, String> userClaims = Map.of(
				"fullName", "Commander Sarah Connor",
				"role", "OFFICIAL"
		);

		when(incidentRepository.save(any(Incident.class))).thenAnswer(invocation -> {
			Incident toSave = invocation.getArgument(0);
			toSave.setId(10L);
			return toSave;
		});

		Incident saved = incidentService.reportIncident(incident, userClaims);
		assertThat(saved.getId()).isEqualTo(10L);
		assertThat(saved.getReportedBy()).isEqualTo("Commander Sarah Connor (OFFICIAL)");
		assertThat(saved.getStatus()).isEqualTo(IncidentStatus.REPORTED);
	}

	@Test
	@DisplayName("Positive Test: Update incident status to IN_PROGRESS")
	void testUpdateStatus_Positive() {
		Incident existing = new Incident("Brush Fire", DisasterType.FIRE, SeverityLevel.HIGH, "Sector Gamma",
				"Forest fire", 5, IncidentStatus.REPORTED, "Officer");
		existing.setId(20L);

		when(incidentRepository.findById(20L)).thenReturn(Optional.of(existing));
		when(incidentRepository.save(any(Incident.class))).thenReturn(existing);

		Optional<Incident> updated = incidentService.updateStatus(20L, IncidentStatus.IN_PROGRESS);
		assertThat(updated).isPresent();
		assertThat(updated.get().getStatus()).isEqualTo(IncidentStatus.IN_PROGRESS);
	}

	@Test
	@DisplayName("Negative Test: Update status of non-existent incident returns empty Optional")
	void testUpdateStatus_Negative_NotFound() {
		when(incidentRepository.findById(999L)).thenReturn(Optional.empty());

		Optional<Incident> updated = incidentService.updateStatus(999L, IncidentStatus.IN_PROGRESS);
		assertThat(updated).isEmpty();
	}

	@Test
	@DisplayName("Positive Test: Get incidents by zone returns matching incidents")
	void testGetIncidentsByZone_Positive() {
		Incident inc = new Incident("Flood", DisasterType.FLOOD, SeverityLevel.CRITICAL, "Sector Alpha",
				"River surge", 30, IncidentStatus.REPORTED, "Vance");
		when(incidentRepository.findByZoneLocationIgnoreCase("Sector Alpha")).thenReturn(List.of(inc));

		List<Incident> results = incidentService.getIncidentsByZone("Sector Alpha");
		assertThat(results).hasSize(1);
		assertThat(results.get(0).getTitle()).isEqualTo("Flood");
	}
}
