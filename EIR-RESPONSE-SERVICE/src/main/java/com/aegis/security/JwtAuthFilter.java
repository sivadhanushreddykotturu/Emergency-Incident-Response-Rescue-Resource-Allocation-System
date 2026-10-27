package com.aegis.security;

import java.io.IOException;
import java.util.Collections;
import java.util.Map;

import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.aegis.service.JWTService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Authenticates requests off the Aegis-wide JWT. Accepts the standard
 * "Authorization: Bearer <token>" header, falling back to the legacy "Token"
 * header used by earlier endpoints. An invalid/missing token simply leaves the
 * SecurityContext empty; SecurityConfig's authorizeHttpRequests rules (and the
 * REST entry point) turn that into a 401 for protected routes.
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {

	private final JWTService jwtService;

	public JwtAuthFilter(JWTService jwtService) {
		this.jwtService = jwtService;
	}

	@Override
	protected void doFilterInternal(@NonNull HttpServletRequest request, @NonNull HttpServletResponse response,
			@NonNull FilterChain filterChain) throws ServletException, IOException {

		String header = request.getHeader("Authorization");
		if (header == null || header.trim().isEmpty()) {
			header = request.getHeader("Token");
		}

		if (header != null && !header.trim().isEmpty() && SecurityContextHolder.getContext().getAuthentication() == null) {
			try {
				Map<String, String> claims = jwtService.validateJWT(header);
				request.setAttribute("userClaims", claims);

				String role = claims.getOrDefault("role", "RESPONDER");
				UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
						claims.get("username"), null,
						Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + role)));
				SecurityContextHolder.getContext().setAuthentication(authentication);
			} catch (Exception ex) {
				SecurityContextHolder.clearContext();
			}
		}

		filterChain.doFilter(request, response);
	}
}
