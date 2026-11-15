package com.aegis.model;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.EnumType;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "aegis_users")
public class User {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotBlank(message = "Username is required")
	private String username;

	@NotBlank(message = "Password is required")
	@JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
	private String password;

	@NotBlank(message = "Full name is required")
	private String fullName;

	@Enumerated(EnumType.STRING)
	private Role role;

	private String department;
	private String badgeNumber;

	public User() {
	}

	public User(String username, String password, String fullName, String role, String department, String badgeNumber) {
		this.username = username;
		this.password = password;
		this.fullName = fullName;
		this.role = parseRole(role);
		this.department = department;
		this.badgeNumber = badgeNumber;
	}

	public User(String username, String password, String fullName, Role role, String department, String badgeNumber) {
		this.username = username;
		this.password = password;
		this.fullName = fullName;
		this.role = role;
		this.department = department;
		this.badgeNumber = badgeNumber;
	}

	private static Role parseRole(String raw) {
		if (raw == null || raw.trim().isEmpty()) {
			return Role.RESPONDER;
		}
		try {
			return Role.valueOf(raw.trim().toUpperCase());
		} catch (IllegalArgumentException e) {
			return Role.RESPONDER;
		}
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getUsername() {
		return username;
	}

	public void setUsername(String username) {
		this.username = username;
	}

	public String getPassword() {
		return password;
	}

	public void setPassword(String password) {
		this.password = password;
	}

	public String getFullName() {
		return fullName;
	}

	public void setFullName(String fullName) {
		this.fullName = fullName;
	}

	public Role getRole() {
		return role;
	}

	public void setRole(Role role) {
		this.role = role;
	}

	public String getDepartment() {
		return department;
	}

	public void setDepartment(String department) {
		this.department = department;
	}

	public String getBadgeNumber() {
		return badgeNumber;
	}

	public void setBadgeNumber(String badgeNumber) {
		this.badgeNumber = badgeNumber;
	}
}
