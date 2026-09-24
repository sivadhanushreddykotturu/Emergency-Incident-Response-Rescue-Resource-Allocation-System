package com.aegis.repo;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.aegis.model.DispatchMission;

@Repository
public interface DispatchMissionRepository extends JpaRepository<DispatchMission, Long> {
	List<DispatchMission> findByStatus(String status);
	List<DispatchMission> findByIncidentId(Long incidentId);
	List<DispatchMission> findByResourceId(Long resourceId);
}
