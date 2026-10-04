package com.aegis;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.aegis.model.User;
import com.aegis.repo.UserRepository;
import com.aegis.service.AuthService;
import com.aegis.service.JWTService;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

	@Mock
	private UserRepository userRepository;

	@Spy
	private JWTService jwtService = new JWTService();

	@Mock
	private PasswordEncoder passwordEncoder;

	@InjectMocks
	private AuthService authService;

	@Test
	@DisplayName("Positive Test: Register new user returns code 200")
	void testRegister_Positive() {
		User user = new User("officer_davis", "pass123", "Officer Davis", "OFFICIAL", "Field Unit", "FU-10");
		user.setId(50L);

		when(userRepository.existsByUsername("officer_davis")).thenReturn(false);
		when(userRepository.save(any(User.class))).thenReturn(user);

		Map<String, Object> response = authService.register(user);
		assertThat(response.get("code")).isEqualTo(200);
		assertThat(response.get("userId")).isEqualTo(50L);
	}

	@Test
	@DisplayName("Negative Test: Register duplicate username returns code 400")
	void testRegister_Negative_DuplicateUsername() {
		User user = new User("existing_user", "pass123", "Existing User", "RESPONDER", "General", "G-1");
		when(userRepository.existsByUsername("existing_user")).thenReturn(true);

		Map<String, Object> response = authService.register(user);
		assertThat(response.get("code")).isEqualTo(400);
		assertThat(response.get("message").toString()).contains("already exists");
	}

	@Test
	@DisplayName("Positive Test: Login with valid credentials returns JWT token")
	void testLogin_Positive() {
		User user = new User("sarah", "correct_pass", "Sarah Connor", "OFFICIAL", "Command", "C-1");
		user.setId(1L);

		when(userRepository.findByUsername("sarah")).thenReturn(Optional.of(user));
		when(passwordEncoder.matches("correct_pass", "correct_pass")).thenReturn(true);

		Map<String, Object> response = authService.login("sarah", "correct_pass");
		assertThat(response.get("code")).isEqualTo(200);
		assertThat(response.get("jwt")).isNotNull();
	}

	@Test
	@DisplayName("Negative Test: Login with incorrect password returns code 401")
	void testLogin_Negative_WrongPassword() {
		User user = new User("sarah", "correct_pass", "Sarah Connor", "OFFICIAL", "Command", "C-1");
		when(userRepository.findByUsername("sarah")).thenReturn(Optional.of(user));

		Map<String, Object> response = authService.login("sarah", "WRONG_PASSWORD");
		assertThat(response.get("code")).isEqualTo(401);
		assertThat(response.get("message").toString()).contains("Authentication Failed");
	}

	@Test
	@DisplayName("Negative Test: Login with non-existent user returns code 401")
	void testLogin_Negative_UserNotFound() {
		when(userRepository.findByUsername("ghost")).thenReturn(Optional.empty());

		Map<String, Object> response = authService.login("ghost", "pass");
		assertThat(response.get("code")).isEqualTo(401);
	}
}
