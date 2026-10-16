package com.aegis.security;

import java.io.IOException;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

	@Autowired
	private JwtAuthFilter jwtAuthFilter;

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
		http
			.csrf(AbstractHttpConfigurer::disable)
			.sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
			.authorizeHttpRequests(auth -> auth
				.requestMatchers("/resources/health").permitAll()
				.anyRequest().authenticated())
			.exceptionHandling(eh -> eh
				.authenticationEntryPoint((req, res, ex) -> writeJsonError(res, HttpServletResponse.SC_UNAUTHORIZED,
						"Authentication required: missing or invalid JWT token"))
				.accessDeniedHandler((req, res, ex) -> writeJsonError(res, HttpServletResponse.SC_FORBIDDEN,
						"Access Denied: insufficient role for this action")))
			.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
		return http.build();
	}

	private void writeJsonError(HttpServletResponse response, int status, String message) throws IOException {
		response.setStatus(status);
		response.setContentType("application/json");
		response.getWriter().write(String.format(
				"{\"code\":%d,\"message\":\"%s\",\"data\":null,\"timestamp\":\"%s\"}",
				status, message, LocalDateTime.now()));
	}
}
