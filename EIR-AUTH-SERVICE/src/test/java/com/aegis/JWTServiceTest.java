package com.aegis;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.aegis.model.User;
import com.aegis.service.JWTService;

public class JWTServiceTest {

	private JWTService jwtService;

	@BeforeEach
	void setUp() {
		jwtService = new JWTService();
	}

	@Test
	@DisplayName("Positive Test: Generate valid JWT and parse all claims")
	void testGenerateAndValidateJWT_Positive() throws Exception {
		User user = new User("sarah_connor", "pass123", "Chief Officer Sarah Connor", "OFFICIAL", "Emergency Command", "EOC-01");
		user.setId(101L);

		String token = jwtService.generateJWT(user);
		assertThat(token).isNotBlank();

		Map<String, String> claims = jwtService.validateJWT(token);
		assertThat(claims.get("username")).isEqualTo("sarah_connor");
		assertThat(claims.get("role")).isEqualTo("OFFICIAL");
		assertThat(claims.get("fullName")).isEqualTo("Chief Officer Sarah Connor");
		assertThat(claims.get("department")).isEqualTo("Emergency Command");
		assertThat(claims.get("userId")).isEqualTo("101");
	}

	@Test
	@DisplayName("Positive Test: Validate token with Bearer prefix")
	void testValidateJWT_WithBearerPrefix_Positive() throws Exception {
		User user = new User("responder_jack", "pass123", "Jack Miller", "RESPONDER", "Rescue Unit", "RU-05");
		user.setId(102L);

		String token = "Bearer " + jwtService.generateJWT(user);
		Map<String, String> claims = jwtService.validateJWT(token);
		assertThat(claims.get("username")).isEqualTo("responder_jack");
		assertThat(claims.get("role")).isEqualTo("RESPONDER");
	}

	@Test
	@DisplayName("Negative Test: Validate empty or null token throws Exception")
	void testValidateJWT_Negative_NullOrEmpty() {
		assertThrows(Exception.class, () -> jwtService.validateJWT(null));
		assertThrows(Exception.class, () -> jwtService.validateJWT("   "));
	}

	@Test
	@DisplayName("Negative Test: Validate tampered token throws Exception")
	void testValidateJWT_Negative_TamperedToken() {
		User user = new User("temp_user", "pass", "Temp", "RESPONDER", "Dept", "B-1");
		user.setId(103L);
		String token = jwtService.generateJWT(user);
		String tampered = token.substring(0, token.length() - 5) + "ABCDE";

		assertThrows(Exception.class, () -> jwtService.validateJWT(tampered));
	}
}
