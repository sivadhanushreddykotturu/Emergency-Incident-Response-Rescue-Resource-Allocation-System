package com.aegis.model;

import java.time.LocalDateTime;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "aegis_dispatch_missions")
public class DispatchMission {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private Long incidentId;
	private String incidentTitle;
	private String incidentZone;

	private Long resourceId;
	private String resourceName;
	private String resourceType;

	private String responderTeamId;
	private String dispatchedBy;

	@Enumerated(EnumType.STRING)
	private MissionStatus status;

	private String remarks;

	private LocalDateTime dispatchedAt;
	private LocalDateTime completedAt;

	public DispatchMission() {
	}

	public DispatchMission(Long incidentId, String incidentTitle, String incidentZone, Long resourceId,
			String resourceName, String resourceType, String responderTeamId, String dispatchedBy, String remarks) {
		this.incidentId = incidentId;
		this.incidentTitle = incidentTitle;
		this.incidentZone = incidentZone;
		this.resourceId = resourceId;
		this.resourceName = resourceName;
		this.resourceType = resourceType;
		this.responderTeamId = responderTeamId;
		this.dispatchedBy = dispatchedBy;
		this.remarks = remarks;
		this.status = MissionStatus.DISPATCHED;
	}

	@PrePersist
	public void prePersist() {
		if (this.dispatchedAt == null) {
			this.dispatchedAt = LocalDateTime.now();
		}
		if (this.status == null) {
			this.status = MissionStatus.DISPATCHED;
		}
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Long getIncidentId() {
		return incidentId;
	}

	public void setIncidentId(Long incidentId) {
		this.incidentId = incidentId;
	}

	public String getIncidentTitle() {
		return incidentTitle;
	}

	public void setIncidentTitle(String incidentTitle) {
		this.incidentTitle = incidentTitle;
	}

	public String getIncidentZone() {
		return incidentZone;
	}

	public void setIncidentZone(String incidentZone) {
		this.incidentZone = incidentZone;
	}

	public Long getResourceId() {
		return resourceId;
	}

	public void setResourceId(Long resourceId) {
		this.resourceId = resourceId;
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

	public String getResponderTeamId() {
		return responderTeamId;
	}

	public void setResponderTeamId(String responderTeamId) {
		this.responderTeamId = responderTeamId;
	}

	public String getDispatchedBy() {
		return dispatchedBy;
	}

	public void setDispatchedBy(String dispatchedBy) {
		this.dispatchedBy = dispatchedBy;
	}

	public MissionStatus getStatus() {
		return status;
	}

	public void setStatus(MissionStatus status) {
		this.status = status;
	}

	public String getRemarks() {
		return remarks;
	}

	public void setRemarks(String remarks) {
		this.remarks = remarks;
	}

	public LocalDateTime getDispatchedAt() {
		return dispatchedAt;
	}

	public void setDispatchedAt(LocalDateTime dispatchedAt) {
		this.dispatchedAt = dispatchedAt;
	}

	public LocalDateTime getCompletedAt() {
		return completedAt;
	}

	public void setCompletedAt(LocalDateTime completedAt) {
		this.completedAt = completedAt;
	}
}
