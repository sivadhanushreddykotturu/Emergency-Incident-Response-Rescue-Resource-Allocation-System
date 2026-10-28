package com.aegis.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import feign.RequestInterceptor;
import jakarta.servlet.http.HttpServletRequest;

/**
 * The downstream Incident/Resource services are now secured with Spring
 * Security and reject unauthenticated requests. Feign calls made by this
 * orchestrator (IncidentClient/ResourceClient) carry no header of their own,
 * so without this interceptor every inter-service call would start failing
 * with 401 the moment the callees enforce auth. This forwards the caller's
 * own Authorization header (or the legacy Token header, normalized to
 * "Bearer ...") onto every outgoing Feign request.
 */
@Configuration
public class FeignClientConfig {

	@Bean
	public RequestInterceptor authHeaderForwardingInterceptor() {
		return requestTemplate -> {
			ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
			if (attrs == null) {
				return;
			}
			HttpServletRequest request = attrs.getRequest();

			String authHeader = request.getHeader("Authorization");
			if (authHeader != null && !authHeader.trim().isEmpty()) {
				requestTemplate.header("Authorization", authHeader);
				return;
			}

			String legacyToken = request.getHeader("Token");
			if (legacyToken != null && !legacyToken.trim().isEmpty()) {
				String normalized = legacyToken.trim().startsWith("Bearer ") ? legacyToken.trim() : "Bearer " + legacyToken.trim();
				requestTemplate.header("Authorization", normalized);
			}
		};
	}
}
