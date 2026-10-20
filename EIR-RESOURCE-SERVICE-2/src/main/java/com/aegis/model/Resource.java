package com.aegis.model;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "aegis_resources")
public class Resource {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotBlank(message = "Resource name is required")
	private String resourceName;

	@NotNull(message = "Resource type is required")
	@Enumerated(EnumType.STRING)
	private ResourceType resourceType;

	@NotBlank(message = "Deployment zone is required")
	private String deploymentZone;

	@Enumerated(EnumType.STRING)
	private ResourceStatus status;

	@NotNull(message = "Capacity is required")
	@Min(value = 1, message = "Capacity must be at least 1")
	private Integer capacity;

	@NotBlank(message = "Contact squad is required")
	private String contactSquad;

	private Long assignedIncidentId;

	public Resource() {
	}

	public Resource(String resourceName, ResourceType resourceType, String deploymentZone, ResourceStatus status,
			Integer capacity, String contactSquad) {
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

	public ResourceType getResourceType() {
		return resourceType;
	}

	public void setResourceType(ResourceType resourceType) {
		this.resourceType = resourceType;
	}

	public String getDeploymentZone() {
		return deploymentZone;
	}

	public void setDeploymentZone(String deploymentZone) {
		this.deploymentZone = deploymentZone;
	}

	public ResourceStatus getStatus() {
		return status;
	}

	public void setStatus(ResourceStatus status) {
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
