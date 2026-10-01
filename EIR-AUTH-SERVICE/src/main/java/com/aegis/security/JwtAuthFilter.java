package com.aegis.security;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.aegis.service.JWTService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

	@Autowired
	private JWTService jwtService;

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
			throws ServletException, IOException {
		String authHeader = request.getHeader("Authorization");
		String tokenHeader = request.getHeader("Token");
		String token = (authHeader != null && !authHeader.isBlank()) ? authHeader : tokenHeader;

		if (token != null && !token.isBlank() && SecurityContextHolder.getContext().getAuthentication() == null) {
			try {
				Map<String, String> claims = jwtService.validateJWT(token);
				String username = claims.get("username");
				String role = claims.get("role");
				if (username != null && !username.isEmpty()) {
					List<GrantedAuthority> authorities = List
							.of(new SimpleGrantedAuthority("ROLE_" + (role == null || role.isEmpty() ? "RESPONDER" : role)));
					UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(username, null,
							authorities);
					authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
					SecurityContextHolder.getContext().setAuthentication(authToken);
				}
			} catch (Exception ex) {
				SecurityContextHolder.clearContext();
			}
		}

		chain.doFilter(request, response);
	}
}
