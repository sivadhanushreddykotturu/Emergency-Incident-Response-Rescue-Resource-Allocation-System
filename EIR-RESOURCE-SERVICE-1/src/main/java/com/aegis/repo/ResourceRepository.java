package com.aegis.repo;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.aegis.model.Resource;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long> {
	List<Resource> findByStatus(String status);
	List<Resource> findByDeploymentZoneIgnoreCase(String deploymentZone);
	List<Resource> findByResourceTypeAndStatus(String resourceType, String status);
	List<Resource> findByDeploymentZoneIgnoreCaseAndStatus(String deploymentZone, String status);
}
