package com.aegis.model;

import java.time.LocalDateTime;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "aegis_incidents")
public class Incident {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String title;
	private String disasterType; // FLOOD, EARTHQUAKE, FIRE, CYCLONE, LANDSLIDE, INDUSTRIAL_HAZARD
	private String severityLevel; // CRITICAL, HIGH, MEDIUM, LOW
	private String zoneLocation; // Sector Alpha, Coastal Zone-3, Downtown North, Metro Sector-7
	private String description;
	private Integer casualtyEstimate;
	private String status; // REPORTED, IN_PROGRESS, CONTAINED, RESOLVED
	private String reportedBy;
	private LocalDateTime reportedAt;

	public Incident() {
	}

	public Incident(String title, String disasterType, String severityLevel, String zoneLocation, String description,
			Integer casualtyEstimate, String status, String reportedBy) {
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
			this.status = "REPORTED";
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

	public String getDisasterType() {
		return disasterType;
	}

	public void setDisasterType(String disasterType) {
		this.disasterType = disasterType;
	}

	public String getSeverityLevel() {
		return severityLevel;
	}

	public void setSeverityLevel(String severityLevel) {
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

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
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
