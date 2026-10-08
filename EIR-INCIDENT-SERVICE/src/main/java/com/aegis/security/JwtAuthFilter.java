package com.aegis.security;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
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
 * Validates the JWT on every request and, when valid, populates the
 * SecurityContext with a ROLE_&lt;role&gt; authority plus the full claim map
 * (as the Authentication's details) so controllers/services can read
 * username/fullName/role without re-parsing the token.
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {

	@Autowired
	private JWTService jwtService;

	@Override
	protected void doFilterInternal(@NonNull HttpServletRequest request, @NonNull HttpServletResponse response,
			@NonNull FilterChain filterChain) throws ServletException, IOException {

		String token = request.getHeader("Authorization");
		if (token == null || token.trim().isEmpty()) {
			token = request.getHeader("Token");
		}

		if (token != null && !token.trim().isEmpty()) {
			try {
				Map<String, String> claims = jwtService.validateJWT(token);
				String role = claims.getOrDefault("role", "RESPONDER");

				UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
						claims.get("username"), null, List.of(new SimpleGrantedAuthority("ROLE_" + role)));
				authToken.setDetails(claims);
				SecurityContextHolder.getContext().setAuthentication(authToken);
			} catch (Exception e) {
				// Leave the context unauthenticated; the entry point / @PreAuthorize
				// checks downstream will reject access to protected routes.
				SecurityContextHolder.clearContext();
			}
		}

		filterChain.doFilter(request, response);
	}
}
