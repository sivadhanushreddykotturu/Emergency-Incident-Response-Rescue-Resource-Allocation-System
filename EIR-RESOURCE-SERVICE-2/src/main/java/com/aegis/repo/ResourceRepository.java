package com.aegis.repo;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.aegis.model.Resource;
import com.aegis.model.ResourceStatus;
import com.aegis.model.ResourceType;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long> {
	List<Resource> findByStatus(ResourceStatus status);
	List<Resource> findByDeploymentZoneIgnoreCase(String deploymentZone);
	List<Resource> findByResourceTypeAndStatus(ResourceType resourceType, ResourceStatus status);
	List<Resource> findByDeploymentZoneIgnoreCaseAndStatus(String deploymentZone, ResourceStatus status);
}
