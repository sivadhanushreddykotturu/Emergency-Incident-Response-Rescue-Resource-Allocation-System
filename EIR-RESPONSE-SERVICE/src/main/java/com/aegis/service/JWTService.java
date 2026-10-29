package com.aegis.service;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JWTService {

	@Value("${jwt.secret}")
	private String secret;

	private SecretKey getSigningKey() {
		return Keys.hmacShaKeyFor(secret.getBytes());
	}

	public Map<String, String> validateJWT(String token) throws Exception {
		if (token == null || token.trim().isEmpty()) {
			throw new Exception("Authorization Token is required");
		}
		token = token.trim();
		if (token.startsWith("Bearer ")) {
			token = token.substring(7).trim();
		}
		try {
			Claims claims = Jwts.parser()
					.verifyWith(getSigningKey())
					.build()
					.parseSignedClaims(token)
					.getPayload();

			if (claims.getExpiration() != null && claims.getExpiration().before(new Date())) {
				throw new Exception("Token has expired");
			}

			Map<String, String> parsed = new HashMap<>();
			parsed.put("userId", claims.get("userId") != null ? claims.get("userId").toString() : "");
			parsed.put("username", claims.getSubject() != null ? claims.getSubject() : "");
			parsed.put("role", claims.get("role") != null ? claims.get("role").toString() : "RESPONDER");
			parsed.put("fullName", claims.get("fullName") != null ? claims.get("fullName").toString() : "");
			parsed.put("department", claims.get("department") != null ? claims.get("department").toString() : "");

			return parsed;
		} catch (Exception e) {
			throw new Exception("Invalid Security Token: " + e.getMessage());
		}
	}
}
