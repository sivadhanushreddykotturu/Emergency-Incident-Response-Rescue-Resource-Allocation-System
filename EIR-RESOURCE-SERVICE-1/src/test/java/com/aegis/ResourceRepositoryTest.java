package com.aegis;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import com.aegis.model.Resource;
import com.aegis.repo.ResourceRepository;

@DataJpaTest
public class ResourceRepositoryTest {

	@Autowired
	private ResourceRepository resourceRepository;

	@Test
	void testSaveAndFindAvailableResource() {
		Resource res = new Resource("Air Ambulance Chopper 9", "HELICOPTER", "Sector Alpha", "AVAILABLE", 6, "AeroSquad");
		Resource saved = resourceRepository.save(res);

		assertThat(saved.getId()).isNotNull();
		assertThat(resourceRepository.findById(saved.getId())).isPresent();

		List<Resource> available = resourceRepository.findByStatus("AVAILABLE");
		assertThat(available).isNotEmpty();
	}

}
