package com.aegis.client;

import java.util.List;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.aegis.dto.ApiResponse;
import com.aegis.dto.ResourceDTO;

@FeignClient(name = "EIR-RESOURCE-SERVICE")
public interface ResourceClient {

	@GetMapping("/resources/{id}")
	ApiResponse<ResourceDTO> getResourceById(@PathVariable("id") Long id);

	@PutMapping("/resources/{id}/allocate")
	Object allocateResource(@PathVariable("id") Long id, @RequestParam("incidentId") Long incidentId);

	@PutMapping("/resources/{id}/release")
	Object releaseResource(@PathVariable("id") Long id);

	@GetMapping("/resources/available")
	ApiResponse<List<ResourceDTO>> getAvailableResources(
			@RequestParam(value = "type", required = false) String type,
			@RequestParam(value = "zone", required = false) String zone);
}
