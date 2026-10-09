package com.aegis.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aegis.model.DisasterType;
import com.aegis.model.Incident;
import com.aegis.model.IncidentStatus;
import com.aegis.model.SeverityLevel;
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
					DisasterType.FLOOD,
					SeverityLevel.CRITICAL,
					"Sector Alpha",
					"River embankment breached. 120 residential units submerged. Urgent evacuation required.",
					45,
					IncidentStatus.REPORTED,
					"Commander Sarah Connor"
			));
			incidentRepository.save(new Incident(
					"Seismic Aftershock - Structural Collapse",
					DisasterType.EARTHQUAKE,
					SeverityLevel.CRITICAL,
					"Downtown North",
					"Commercial building collapsed after 6.2 magnitude aftershock. Multiple civilians trapped.",
					28,
					IncidentStatus.IN_PROGRESS,
					"Captain Alex Vance"
			));
			incidentRepository.save(new Incident(
					"Industrial Chemical Storage Blaze",
					DisasterType.FIRE,
					SeverityLevel.HIGH,
					"Industrial Park East",
					"Chemical warehouse fire with hazardous toxic fume dispersal threat.",
					12,
					IncidentStatus.REPORTED,
					"EOC Field Unit 4"
			));
			incidentRepository.save(new Incident(
					"Coastal Tidal Surge & Cyclone Alert",
					DisasterType.CYCLONE,
					SeverityLevel.HIGH,
					"Coastal Zone-3",
					"Category 4 cyclone landfall expected within 2 hours. Fishermen evacuation in progress.",
					10,
					IncidentStatus.REPORTED,
					"Coastal Watch Post"
			));
		}
	}

	@Transactional
	public Incident reportIncident(Incident incident, Map<String, String> userClaims) {
		if (userClaims != null && userClaims.get("fullName") != null && !userClaims.get("fullName").isBlank()) {
			incident.setReportedBy(userClaims.get("fullName") + " (" + userClaims.get("role") + ")");
		} else if (userClaims != null && userClaims.get("username") != null) {
			incident.setReportedBy(userClaims.get("username") + " (" + userClaims.get("role") + ")");
		}
		return incidentRepository.save(incident);
	}

	public List<Incident> getAllIncidents() {
		return incidentRepository.findAll();
	}

	public Optional<Incident> getIncidentById(Long id) {
		return incidentRepository.findById(id);
	}

	@Transactional
	public Optional<Incident> updateStatus(Long id, IncidentStatus status) {
		return incidentRepository.findById(id).map(inc -> {
			inc.setStatus(status);
			return incidentRepository.save(inc);
		});
	}

	public List<Incident> getIncidentsByZone(String zone) {
		return incidentRepository.findByZoneLocationIgnoreCase(zone);
	}

	public List<Incident> getIncidentsBySeverity(SeverityLevel severityLevel) {
		return incidentRepository.findBySeverityLevel(severityLevel);
	}

	public List<Incident> getIncidentsByType(DisasterType disasterType) {
		return incidentRepository.findByDisasterType(disasterType);
	}

	@Transactional
	public boolean deleteIncident(Long id) {
		if (!incidentRepository.existsById(id)) {
			return false;
		}
		incidentRepository.deleteById(id);
		return true;
	}
}
