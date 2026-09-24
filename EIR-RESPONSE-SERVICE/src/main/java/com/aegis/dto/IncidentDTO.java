package com.aegis.dto;

public class IncidentDTO {
	private Long id;
	private String title;
	private String disasterType;
	private String severityLevel;
	private String zoneLocation;
	private String description;
	private Integer casualtyEstimate;
	private String status;
	private String reportedBy;

	public IncidentDTO() {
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
}
