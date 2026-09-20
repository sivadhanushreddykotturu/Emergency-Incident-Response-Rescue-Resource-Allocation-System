package com.aegis.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.aegis.model.Resource;
import com.aegis.repo.ResourceRepository;
import jakarta.annotation.PostConstruct;

@Service
public class ResourceService {

	@Autowired
	private ResourceRepository resourceRepository;

	@PostConstruct
	public void initSampleResources() {
		if (resourceRepository.count() == 0) {
			resourceRepository.save(new Resource("Heavy-Lift Rescue Helicopter Hawk-1", "HELICOPTER", "Sector Alpha", "AVAILABLE", 8, "AeroRescue Squadron 1"));
			resourceRepository.save(new Resource("Amphibious Inflatable Rescue Boat Delta-9", "RESCUE_BOAT", "Sector Alpha", "AVAILABLE", 6, "Marine Tactical Unit"));
			resourceRepository.save(new Resource("Advanced Mobile Intensive Care Ambulance M-04", "AMBULANCE", "Downtown North", "AVAILABLE", 4, "Red Cross Paramedic Unit 3"));
			resourceRepository.save(new Resource("Thermal Imaging Search & Rescue Drone Drone-7", "HEAVY_DRONE", "Downtown North", "AVAILABLE", 2, "Recon Surveillance Team"));
			resourceRepository.save(new Resource("Heavy Chemical HAZMAT Fire Engine F-12", "FIREFIGHTER_SQUAD", "Industrial Park East", "AVAILABLE", 6, "Central HAZMAT Division"));
			resourceRepository.save(new Resource("Specialized Trauma & Surgical Medical Team", "MEDICAL_TEAM", "Coastal Zone-3", "AVAILABLE", 10, "Disaster Field Hospital Alpha"));
		}
	}

	public Resource registerResource(Resource resource) {
		if (resource.getStatus() == null) {
			resource.setStatus("AVAILABLE");
		}
		return resourceRepository.save(resource);
	}

	public List<Resource> getAllResources() {
		return resourceRepository.findAll();
	}

	public Optional<Resource> getResourceById(Long id) {
		return resourceRepository.findById(id);
	}

	public List<Resource> getAvailableResources(String type, String zone) {
		if (type != null && !type.trim().isEmpty()) {
			return resourceRepository.findByResourceTypeAndStatus(type, "AVAILABLE");
		}
		if (zone != null && !zone.trim().isEmpty()) {
			return resourceRepository.findByDeploymentZoneIgnoreCaseAndStatus(zone, "AVAILABLE");
		}
		return resourceRepository.findByStatus("AVAILABLE");
	}

	public Optional<Resource> allocateResource(Long id, Long incidentId) {
		return resourceRepository.findById(id).map(res -> {
			res.setStatus("ALLOCATED");
			res.setAssignedIncidentId(incidentId);
			return resourceRepository.save(res);
		});
	}

	public Optional<Resource> releaseResource(Long id) {
		return resourceRepository.findById(id).map(res -> {
			res.setStatus("AVAILABLE");
			res.setAssignedIncidentId(null);
			return resourceRepository.save(res);
		});
	}
}
