package edu.ifsp.delivery.modelo;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Embeddable
public record DadosEntrega(
		@NotBlank @Size(min = 5, max = 40) @Pattern(regexp = DadosEntrega.LETRAS) String nome,
		@NotBlank @Pattern(regexp = "[1-9][0-9]{9,10}") String telefone,
		@NotBlank @Pattern(regexp = "[0-9]{8}") String cep,
		@NotBlank @Size(max = 120) @Pattern(regexp = DadosEntrega.ENDERECO) String logradouro,
		@NotBlank @Size(max = 20) @Pattern(regexp = "(?:[0-9]+[a-zA-Z]?|[sS]/[nN])") String numero,
		@NotBlank @Size(max = 80) @Pattern(regexp = DadosEntrega.ENDERECO) String bairro,
		@NotBlank @Size(max = 80) @Pattern(regexp = DadosEntrega.LETRAS) String cidade,
		@NotBlank @Pattern(regexp = "AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO") String uf,
		@Size(max = 120) String complemento) {
	private static final String LETRAS = "\\p{L}[\\p{L}\\p{M} .’'-]*";
	private static final String ENDERECO = "[\\p{L}0-9][\\p{L}\\p{M}0-9 .,’'ºª°/()\\-]*";

	public DadosEntrega {
		nome = limpar(nome);
		telefone = limpar(telefone);
		cep = limpar(cep);
		logradouro = limpar(logradouro);
		numero = limpar(numero);
		bairro = limpar(bairro);
		cidade = limpar(cidade);
		uf = limpar(uf);
		complemento = limpar(complemento);
	}

	private static String limpar(String valor) {
		return valor == null ? null : valor.trim();
	}
}
