package com.aegis.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "aegis_resources")
public class Resource {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String resourceName;
	private String resourceType; // AMBULANCE, RESCUE_BOAT, HEAVY_DRONE, MEDICAL_TEAM, FIREFIGHTER_SQUAD, HELICOPTER
	private String deploymentZone; // Sector Alpha, Coastal Zone-3, Downtown North, Metro Sector-7
	private String status; // AVAILABLE, ALLOCATED, MAINTENANCE
	private Integer capacity;
	private String contactSquad;
	private Long assignedIncidentId;

	public Resource() {
	}

	public Resource(String resourceName, String resourceType, String deploymentZone, String status, Integer capacity,
			String contactSquad) {
		this.resourceName = resourceName;
		this.resourceType = resourceType;
		this.deploymentZone = deploymentZone;
		this.status = status;
		this.capacity = capacity;
		this.contactSquad = contactSquad;
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getResourceName() {
		return resourceName;
	}

	public void setResourceName(String resourceName) {
		this.resourceName = resourceName;
	}

	public String getResourceType() {
		return resourceType;
	}

	public void setResourceType(String resourceType) {
		this.resourceType = resourceType;
	}

	public String getDeploymentZone() {
		return deploymentZone;
	}

	public void setDeploymentZone(String deploymentZone) {
		this.deploymentZone = deploymentZone;
	}

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
		this.status = status;
	}

	public Integer getCapacity() {
		return capacity;
	}

	public void setCapacity(Integer capacity) {
		this.capacity = capacity;
	}

	public String getContactSquad() {
		return contactSquad;
	}

	public void setContactSquad(String contactSquad) {
		this.contactSquad = contactSquad;
	}

	public Long getAssignedIncidentId() {
		return assignedIncidentId;
	}

	public void setAssignedIncidentId(Long assignedIncidentId) {
		this.assignedIncidentId = assignedIncidentId;
	}
}
