package com.aegis;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.aegis.model.Resource;
import com.aegis.model.ResourceStatus;
import com.aegis.model.ResourceType;
import com.aegis.repo.ResourceRepository;
import com.aegis.service.ResourceService;

@ExtendWith(MockitoExtension.class)
public class ResourceServiceTest {

	@Mock
	private ResourceRepository resourceRepository;

	@InjectMocks
	private ResourceService resourceService;

	@Test
	@DisplayName("Positive Test: Register new rescue resource defaults to AVAILABLE")
	void testRegisterResource_Positive() {
		Resource res = new Resource("Heavy Crane Unit 5", ResourceType.HEAVY_DRONE, "Sector Beta", null, 2, "HeavyOps");
		res.setId(100L);

		when(resourceRepository.save(any(Resource.class))).thenAnswer(invocation -> {
			Resource toSave = invocation.getArgument(0);
			toSave.setId(100L);
			return toSave;
		});

		Resource saved = resourceService.registerResource(res);
		assertThat(saved.getId()).isEqualTo(100L);
		assertThat(saved.getStatus()).isEqualTo(ResourceStatus.AVAILABLE);
	}

	@Test
	@DisplayName("Positive Test: Allocate resource to an incident marks status ALLOCATED")
	void testAllocateResource_Positive() {
		Resource existing = new Resource("Helicopter Falcon-1", ResourceType.HELICOPTER, "Sector Alpha", ResourceStatus.AVAILABLE, 6, "AeroSquad");
		existing.setId(5L);

		when(resourceRepository.findById(5L)).thenReturn(Optional.of(existing));
		when(resourceRepository.save(any(Resource.class))).thenReturn(existing);

		Optional<Resource> allocated = resourceService.allocateResource(5L, 12L);
		assertThat(allocated).isPresent();
		assertThat(allocated.get().getStatus()).isEqualTo(ResourceStatus.ALLOCATED);
		assertThat(allocated.get().getAssignedIncidentId()).isEqualTo(12L);
	}

	@Test
	@DisplayName("Negative Test: Allocate non-existent resource returns empty Optional")
	void testAllocateResource_Negative_NotFound() {
		when(resourceRepository.findById(999L)).thenReturn(Optional.empty());

		Optional<Resource> allocated = resourceService.allocateResource(999L, 12L);
		assertThat(allocated).isEmpty();
	}

	@Test
	@DisplayName("Positive Test: Release allocated resource restores status to AVAILABLE")
	void testReleaseResource_Positive() {
		Resource allocated = new Resource("Drone 4", ResourceType.HEAVY_DRONE, "Sector Gamma", ResourceStatus.ALLOCATED, 2, "Surveillance");
		allocated.setId(8L);
		allocated.setAssignedIncidentId(15L);

		when(resourceRepository.findById(8L)).thenReturn(Optional.of(allocated));
		when(resourceRepository.save(any(Resource.class))).thenReturn(allocated);

		Optional<Resource> released = resourceService.releaseResource(8L);
		assertThat(released).isPresent();
		assertThat(released.get().getStatus()).isEqualTo(ResourceStatus.AVAILABLE);
		assertThat(released.get().getAssignedIncidentId()).isNull();
	}

	@Test
	@DisplayName("Positive Test: Get available resources by type")
	void testGetAvailableResources_ByType_Positive() {
		Resource res = new Resource("Chopper", ResourceType.HELICOPTER, "Sector Alpha", ResourceStatus.AVAILABLE, 5, "AirUnit");
		when(resourceRepository.findByResourceTypeAndStatus(ResourceType.HELICOPTER, ResourceStatus.AVAILABLE)).thenReturn(List.of(res));

		List<Resource> results = resourceService.getAvailableResources("HELICOPTER", null);
		assertThat(results).hasSize(1);
		assertThat(results.get(0).getResourceName()).isEqualTo("Chopper");
	}
}
