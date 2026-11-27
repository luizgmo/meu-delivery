async function excluir(e) {
	e.preventDefault();
	const anchor = e.currentTarget;
	const id = anchor.dataset.id;
	console.log(`Excluindo prato ID: ${id}...`);

	const response = await fetch(
		`/api/prato/${id}`,
		{
			method: 'DELETE',
			headers: { 'X-XSRF-TOKEN': document.cookie.split('; ').find(cookie => cookie.startsWith('XSRF-TOKEN='))?.slice(11) ?? '' }
		}
	);

	if (response.ok) {
		const tr = anchor.parentElement.parentElement;
		const table = tr.parentElement;
		table.removeChild(tr);
		console.log(`ID: ${id} excluído`);
	} else {
		console.error('Falhou.');
	}
}


function init() {
	const anchors = document.querySelectorAll('.action-remove');
	for (let a of anchors) {
		a.addEventListener('click', excluir);
	}
}
init();