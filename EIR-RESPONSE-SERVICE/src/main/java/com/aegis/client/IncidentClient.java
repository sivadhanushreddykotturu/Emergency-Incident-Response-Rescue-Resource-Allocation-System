package com.aegis.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.aegis.dto.ApiResponse;
import com.aegis.dto.IncidentDTO;

@FeignClient(name = "EIR-INCIDENT-SERVICE")
public interface IncidentClient {

	@GetMapping("/incidents/{id}")
	ApiResponse<IncidentDTO> getIncidentById(@PathVariable("id") Long id);

	@PutMapping("/incidents/{id}/status")
	Object updateStatus(@PathVariable("id") Long id, @RequestParam("status") String status);
}
