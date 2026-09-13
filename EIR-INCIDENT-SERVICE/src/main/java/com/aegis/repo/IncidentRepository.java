package com.aegis.repo;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.aegis.model.Incident;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, Long> {
	List<Incident> findByStatus(String status);
	List<Incident> findByZoneLocationIgnoreCase(String zoneLocation);
	List<Incident> findBySeverityLevel(String severityLevel);
	List<Incident> findByDisasterType(String disasterType);
}
