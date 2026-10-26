package com.aegis.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class DispatchRequest {

	@NotNull(message = "incidentId is required")
	private Long incidentId;

	@NotNull(message = "resourceId is required")
	private Long resourceId;

	@NotBlank(message = "responderTeamId is required")
	private String responderTeamId;

	private String remarks;

	public DispatchRequest() {
	}

	public DispatchRequest(Long incidentId, Long resourceId, String responderTeamId, String remarks) {
		this.incidentId = incidentId;
		this.resourceId = resourceId;
		this.responderTeamId = responderTeamId;
		this.remarks = remarks;
	}

	public Long getIncidentId() {
		return incidentId;
	}

	public void setIncidentId(Long incidentId) {
		this.incidentId = incidentId;
	}

	public Long getResourceId() {
		return resourceId;
	}

	public void setResourceId(Long resourceId) {
		this.resourceId = resourceId;
	}

	public String getResponderTeamId() {
		return responderTeamId;
	}

	public void setResponderTeamId(String responderTeamId) {
		this.responderTeamId = responderTeamId;
	}

	public String getRemarks() {
		return remarks;
	}

	public void setRemarks(String remarks) {
		this.remarks = remarks;
	}
}
