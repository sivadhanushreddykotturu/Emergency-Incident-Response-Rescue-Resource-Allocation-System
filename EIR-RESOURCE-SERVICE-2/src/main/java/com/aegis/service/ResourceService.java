package com.aegis.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aegis.model.Resource;
import com.aegis.model.ResourceStatus;
import com.aegis.model.ResourceType;
import com.aegis.repo.ResourceRepository;
import jakarta.annotation.PostConstruct;

@Service
public class ResourceService {

	@Autowired
	private ResourceRepository resourceRepository;

	@PostConstruct
	public void initSampleResources() {
		if (resourceRepository.count() == 0) {
			resourceRepository.save(new Resource("Heavy-Lift Rescue Helicopter Hawk-1", ResourceType.HELICOPTER, "Sector Alpha", ResourceStatus.AVAILABLE, 8, "AeroRescue Squadron 1"));
			resourceRepository.save(new Resource("Amphibious Inflatable Rescue Boat Delta-9", ResourceType.RESCUE_BOAT, "Sector Alpha", ResourceStatus.AVAILABLE, 6, "Marine Tactical Unit"));
			resourceRepository.save(new Resource("Advanced Mobile Intensive Care Ambulance M-04", ResourceType.AMBULANCE, "Downtown North", ResourceStatus.AVAILABLE, 4, "Red Cross Paramedic Unit 3"));
			resourceRepository.save(new Resource("Thermal Imaging Search & Rescue Drone Drone-7", ResourceType.HEAVY_DRONE, "Downtown North", ResourceStatus.AVAILABLE, 2, "Recon Surveillance Team"));
			resourceRepository.save(new Resource("Heavy Chemical HAZMAT Fire Engine F-12", ResourceType.FIREFIGHTER_SQUAD, "Industrial Park East", ResourceStatus.AVAILABLE, 6, "Central HAZMAT Division"));
			resourceRepository.save(new Resource("Specialized Trauma & Surgical Medical Team", ResourceType.MEDICAL_TEAM, "Coastal Zone-3", ResourceStatus.AVAILABLE, 10, "Disaster Field Hospital Alpha"));
		}
	}

	@Transactional
	public Resource registerResource(Resource resource) {
		if (resource.getStatus() == null) {
			resource.setStatus(ResourceStatus.AVAILABLE);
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
			ResourceType resourceType = parseResourceType(type);
			return resourceRepository.findByResourceTypeAndStatus(resourceType, ResourceStatus.AVAILABLE);
		}
		if (zone != null && !zone.trim().isEmpty()) {
			return resourceRepository.findByDeploymentZoneIgnoreCaseAndStatus(zone, ResourceStatus.AVAILABLE);
		}
		return resourceRepository.findByStatus(ResourceStatus.AVAILABLE);
	}

	private ResourceType parseResourceType(String type) {
		try {
			return ResourceType.valueOf(type.trim().toUpperCase());
		} catch (IllegalArgumentException ex) {
			throw new IllegalArgumentException("Invalid resource type: " + type);
		}
	}

	@Transactional
	public Optional<Resource> allocateResource(Long id, Long incidentId) {
		return resourceRepository.findById(id).map(res -> {
			res.setStatus(ResourceStatus.ALLOCATED);
			res.setAssignedIncidentId(incidentId);
			return resourceRepository.save(res);
		});
	}

	@Transactional
	public Optional<Resource> releaseResource(Long id) {
		return resourceRepository.findById(id).map(res -> {
			res.setStatus(ResourceStatus.AVAILABLE);
			res.setAssignedIncidentId(null);
			return resourceRepository.save(res);
		});
	}

	@Transactional
	public void deleteResource(Long id) {
		resourceRepository.deleteById(id);
	}
}
