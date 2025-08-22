<script>
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg'; // 1. Impor logo baru kita
</script>

<!-- 2. Tambahkan blok <svelte:head> -->
<svelte:head>
	<title>Sinau.ku</title>
	<link rel="icon" href={favicon} />
</svelte:head>

<slot />
