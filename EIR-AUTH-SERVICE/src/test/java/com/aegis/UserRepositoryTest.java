package com.aegis;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import com.aegis.model.Role;
import com.aegis.model.User;
import com.aegis.repo.UserRepository;

@DataJpaTest
public class UserRepositoryTest {

	@Autowired
	private UserRepository userRepository;

	@Test
	@DisplayName("Positive Test: Save and retrieve user by username")
	void testSaveAndFindUser_Positive() {
		User user = new User("test_chief", "pass123", "Chief Vance", "OFFICIAL", "Field Unit", "B-101");
		User saved = userRepository.save(user);

		assertThat(saved.getId()).isNotNull();
		Optional<User> found = userRepository.findByUsername("test_chief");
		assertThat(found).isPresent();
		assertThat(found.get().getFullName()).isEqualTo("Chief Vance");
		assertThat(found.get().getRole()).isEqualTo(Role.OFFICIAL);
	}

	@Test
	@DisplayName("Positive Test: Check user existence by username")
	void testExistsByUsername_Positive() {
		User user = new User("dispatcher_alpha", "pass123", "Officer Marcus", "DISPATCHER", "EOC", "B-102");
		userRepository.save(user);

		boolean exists = userRepository.existsByUsername("dispatcher_alpha");
		assertThat(exists).isTrue();
	}

	@Test
	@DisplayName("Negative Test: Query non-existent user returns empty Optional")
	void testFindByUsername_Negative_NotFound() {
		Optional<User> found = userRepository.findByUsername("ghost_user_999");
		assertThat(found).isEmpty();

		boolean exists = userRepository.existsByUsername("ghost_user_999");
		assertThat(exists).isFalse();
	}
}
