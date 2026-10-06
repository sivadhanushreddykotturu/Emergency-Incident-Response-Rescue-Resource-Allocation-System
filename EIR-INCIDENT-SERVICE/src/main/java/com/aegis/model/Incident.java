package com.aegis.model;

import java.time.LocalDateTime;
import jakarta.persistence.EnumType;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "aegis_incidents")
public class Incident {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotBlank(message = "title is required")
	private String title;

	@NotNull(message = "disasterType is required")
	@Enumerated(EnumType.STRING)
	private DisasterType disasterType;

	@NotNull(message = "severityLevel is required")
	@Enumerated(EnumType.STRING)
	private SeverityLevel severityLevel;

	@NotBlank(message = "zoneLocation is required")
	private String zoneLocation; // e.g. Sector Alpha, Coastal Zone-3, Downtown North, Metro Sector-7

	@NotBlank(message = "description is required")
	private String description;

	@NotNull(message = "casualtyEstimate is required")
	@Min(value = 0, message = "casualtyEstimate cannot be negative")
	private Integer casualtyEstimate;

	@Enumerated(EnumType.STRING)
	private IncidentStatus status;

	private String reportedBy;
	private LocalDateTime reportedAt;

	public Incident() {
	}

	public Incident(String title, DisasterType disasterType, SeverityLevel severityLevel, String zoneLocation,
			String description, Integer casualtyEstimate, IncidentStatus status, String reportedBy) {
		this.title = title;
		this.disasterType = disasterType;
		this.severityLevel = severityLevel;
		this.zoneLocation = zoneLocation;
		this.description = description;
		this.casualtyEstimate = casualtyEstimate;
		this.status = status;
		this.reportedBy = reportedBy;
	}

	@PrePersist
	public void prePersist() {
		if (this.reportedAt == null) {
			this.reportedAt = LocalDateTime.now();
		}
		if (this.status == null) {
			this.status = IncidentStatus.REPORTED;
		}
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public DisasterType getDisasterType() {
		return disasterType;
	}

	public void setDisasterType(DisasterType disasterType) {
		this.disasterType = disasterType;
	}

	public SeverityLevel getSeverityLevel() {
		return severityLevel;
	}

	public void setSeverityLevel(SeverityLevel severityLevel) {
		this.severityLevel = severityLevel;
	}

	public String getZoneLocation() {
		return zoneLocation;
	}

	public void setZoneLocation(String zoneLocation) {
		this.zoneLocation = zoneLocation;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public Integer getCasualtyEstimate() {
		return casualtyEstimate;
	}

	public void setCasualtyEstimate(Integer casualtyEstimate) {
		this.casualtyEstimate = casualtyEstimate;
	}

	public IncidentStatus getStatus() {
		return status;
	}

	public void setStatus(IncidentStatus status) {
		this.status = status;
	}

	public String getReportedBy() {
		return reportedBy;
	}

	public void setReportedBy(String reportedBy) {
		this.reportedBy = reportedBy;
	}

	public LocalDateTime getReportedAt() {
		return reportedAt;
	}

	public void setReportedAt(LocalDateTime reportedAt) {
		this.reportedAt = reportedAt;
	}
}
