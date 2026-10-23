package com.aegis;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import com.aegis.model.Resource;
import com.aegis.model.ResourceStatus;
import com.aegis.model.ResourceType;
import com.aegis.repo.ResourceRepository;

@DataJpaTest
public class ResourceRepositoryTest {

	@Autowired
	private ResourceRepository resourceRepository;

	@Test
	@DisplayName("Positive Test: Save and find available resource by status")
	void testSaveAndFindAvailableResource_Positive() {
		Resource res = new Resource("Air Ambulance Chopper 9", ResourceType.HELICOPTER, "Sector Alpha", ResourceStatus.AVAILABLE, 6, "AeroSquad");
		Resource saved = resourceRepository.save(res);

		assertThat(saved.getId()).isNotNull();
		assertThat(resourceRepository.findById(saved.getId())).isPresent();

		List<Resource> available = resourceRepository.findByStatus(ResourceStatus.AVAILABLE);
		assertThat(available).isNotEmpty();
	}

	@Test
	@DisplayName("Positive Test: Find resources by deployment zone ignore case")
	void testFindByDeploymentZone_Positive() {
		Resource res = new Resource("Marine Rescue Boat M-1", ResourceType.RESCUE_BOAT, "Sector Alpha", ResourceStatus.AVAILABLE, 4, "CoastGuard");
		resourceRepository.save(res);

		List<Resource> found = resourceRepository.findByDeploymentZoneIgnoreCase("SECTOR ALPHA");
		assertThat(found).isNotEmpty();
		assertThat(found.get(0).getDeploymentZone()).isEqualTo("Sector Alpha");
	}

	@Test
	@DisplayName("Negative Test: Query by non-existent zone returns empty list")
	void testFindByDeploymentZone_Negative_NotFound() {
		List<Resource> found = resourceRepository.findByDeploymentZoneIgnoreCase("Zone Nowhere");
		assertThat(found).isEmpty();
	}

	@Test
	@DisplayName("Negative Test: Query by non-existent ID returns empty Optional")
	void testFindById_Negative_NotFound() {
		Optional<Resource> found = resourceRepository.findById(888888L);
		assertThat(found).isEmpty();
	}
}
