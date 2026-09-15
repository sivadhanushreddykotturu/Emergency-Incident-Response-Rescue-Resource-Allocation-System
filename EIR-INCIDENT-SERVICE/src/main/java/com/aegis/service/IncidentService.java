package com.aegis.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.aegis.model.Incident;
import com.aegis.repo.IncidentRepository;
import jakarta.annotation.PostConstruct;

@Service
public class IncidentService {

	@Autowired
	private IncidentRepository incidentRepository;

	@PostConstruct
	public void initSampleIncidents() {
		if (incidentRepository.count() == 0) {
			incidentRepository.save(new Incident(
					"Flash Flood in Lower Delta",
					"FLOOD",
					"CRITICAL",
					"Sector Alpha",
					"River embankment breached. 120 residential units submerged. Urgent evacuation required.",
					45,
					"REPORTED",
					"Commander Sarah Connor"
			));
			incidentRepository.save(new Incident(
					"Seismic Aftershock - Structural Collapse",
					"EARTHQUAKE",
					"CRITICAL",
					"Downtown North",
					"Commercial building collapsed after 6.2 magnitude aftershock. Multiple civilians trapped.",
					28,
					"IN_PROGRESS",
					"Captain Alex Vance"
			));
			incidentRepository.save(new Incident(
					"Industrial Chemical Storage Blaze",
					"FIRE",
					"HIGH",
					"Industrial Park East",
					"Chemical warehouse fire with hazardous toxic fume dispersal threat.",
					12,
					"REPORTED",
					"EOC Field Unit 4"
			));
			incidentRepository.save(new Incident(
					"Coastal Tidal Surge & Cyclone Alert",
					"CYCLONE",
					"HIGH",
					"Coastal Zone-3",
					"Category 4 cyclone landfall expected within 2 hours. Fishermen evacuation in progress.",
					10,
					"REPORTED",
					"Coastal Watch Post"
			));
		}
	}

	public Incident reportIncident(Incident incident, Map<String, String> userClaims) {
		if (userClaims != null && userClaims.get("fullName") != null) {
			incident.setReportedBy(userClaims.get("fullName") + " (" + userClaims.get("role") + ")");
		}
		return incidentRepository.save(incident);
	}

	public List<Incident> getAllIncidents() {
		return incidentRepository.findAll();
	}

	public Optional<Incident> getIncidentById(Long id) {
		return incidentRepository.findById(id);
	}

	public Optional<Incident> updateStatus(Long id, String status) {
		return incidentRepository.findById(id).map(inc -> {
			inc.setStatus(status);
			return incidentRepository.save(inc);
		});
	}

	public List<Incident> getIncidentsByZone(String zone) {
		return incidentRepository.findByZoneLocationIgnoreCase(zone);
	}
}
