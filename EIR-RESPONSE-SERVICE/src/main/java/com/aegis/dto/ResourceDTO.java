package com.aegis.dto;

public class ResourceDTO {
	private Long id;
	private String resourceName;
	private String resourceType;
	private String deploymentZone;
	private String status;
	private Integer capacity;
	private String contactSquad;
	private Long assignedIncidentId;

	public ResourceDTO() {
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
