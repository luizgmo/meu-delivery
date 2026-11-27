package edu.ifsp.delivery.api;

import java.security.Principal;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SessaoRestController {
	public record Sessao(boolean autenticada) {}

	@GetMapping("/api/sessao")
	public ResponseEntity<Sessao> sessao(Principal usuario) {
		return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(new Sessao(usuario != null));
	}
}
