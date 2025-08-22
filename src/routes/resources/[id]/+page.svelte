<script lang="ts">
	import { supabase } from '$lib/supabaseClient';
	import { fade } from 'svelte/transition';
	import { onMount } from 'svelte';

	/** @type {import('./$types').PageData} */
	export let data;

	let resource = data.resource;

	// State untuk mode edit yang terpisah
	let isEditingTitle = false;
	let isEditingDescription = false;
	let isLoading = false;

	// Variabel untuk menampung perubahan
	let editedTitle = resource.title || '';
	let editedDescription = resource.description || '';
	let editedLink = resource.link || '';
	let newFile: FileList | null = null;

	// Fungsi untuk fokus otomatis ke input saat mode edit aktif
	function focusInput(node: HTMLInputElement | HTMLTextAreaElement) {
		node.focus();
		node.select();
	}

	async function handleUpdate(
		field: 'title' | 'description' | 'link' | 'file_url',
		value: string | null
	) {
		isLoading = true;
		const { data: updatedResource, error } = await supabase
			.from('resources')
			.update({ [field]: value })
			.eq('id', resource.id)
			.select()
			.single();

		if (error) {
			alert(`Gagal memperbarui ${field}.`);
		} else {
			resource = updatedResource;
		}
		isLoading = false;
		isEditingTitle = false;
		isEditingDescription = false;
	}

	async function handleFileUpload() {
		if (!newFile || newFile.length === 0) return;
		isLoading = true;

		const file = newFile[0];
		const filePath = `public/${Date.now()}-${file.name}`;
		const { error: uploadError } = await supabase.storage
			.from('resource-files')
			.upload(filePath, file);

		if (uploadError) {
			alert('Gagal mengupload file baru.');
			isLoading = false;
			return;
		}
		const { data: urlData } = supabase.storage.from('resource-files').getPublicUrl(filePath);

		await handleUpdate('file_url', urlData.publicUrl);
		newFile = null; // Reset input file
	}

	async function handleRemoveFile() {
		if (!confirm('Yakin mau menghapus file yang terlampir?')) return;
		await handleUpdate('file_url', null);
	}
</script>

<div class="min-h-screen bg-slate-100 font-sans text-slate-800">
	<main class="max-w-6xl mx-auto p-4 sm:p-8">
		<!-- Navigasi Breadcrumb -->
		<div class="mb-8 text-sm text-slate-500">
			<a href="/topics/{resource?.materials?.topics?.id}" class="hover:underline text-primary">
				{resource?.materials?.topics?.name || 'Topic'}
			</a>
			<span>&nbsp;/&nbsp;</span>
			<a href="/materials/{resource?.materials?.id}" class="hover:underline text-primary">
				{resource?.materials?.name || 'Material'}
			</a>
		</div>

		<div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
			<!-- KOLOM KIRI: Judul & Sumber Daya -->
			<div class="lg:col-span-1 space-y-6">
				<div class="bg-white p-6 rounded-lg shadow-md">
					<div class="flex justify-between items-center">
						<h1 class="text-2xl font-bold text-dark">Judul</h1>
						<button
							on:click={() => (isEditingTitle = true)}
							class="text-slate-400 hover:text-dark"
							aria-label="Edit judul"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								fill="none"
								viewBox="0 0 24 24"
								stroke-width="1.5"
								stroke="currentColor"
								class="w-5 h-5"
								><path
									stroke-linecap="round"
									stroke-linejoin="round"
									d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"
								/></svg
							>
						</button>
					</div>
					{#if isEditingTitle}
						<input
							type="text"
							bind:value={editedTitle}
							use:focusInput
							on:keydown={(e) => e.key === 'Enter' && handleUpdate('title', editedTitle)}
							on:blur={() => handleUpdate('title', editedTitle)}
							class="w-full mt-2 p-2 border border-primary rounded-md"
						/>
					{:else}
						<p class="text-slate-700 mt-2">{resource.title}</p>
					{/if}
				</div>

				<div class="bg-white p-6 rounded-lg shadow-md">
					<h2 class="text-2xl font-bold text-dark mb-4">Sumber Daya</h2>
					<div class="space-y-4">
						<div>
							<label for="link" class="block text-sm font-medium text-slate-700">Link URL</label>
							<input
								id="link"
								type="url"
								bind:value={editedLink}
								on:change={() => handleUpdate('link', editedLink)}
								placeholder="Tempel link di sini..."
								class="mt-1 w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary"
							/>
						</div>
						<div>
							<label for="file" class="block text-sm font-medium text-slate-700"
								>File Lampiran</label
							>
							{#if resource.file_url}
								<div class="mt-1 flex items-center justify-between">
									<a
										href={resource.file_url}
										target="_blank"
										class="text-sm text-green-600 hover:underline"
										aria-label="Buka file yang diupload"
									>
										Lihat File Terupload
									</a>
									<button
										on:click={handleRemoveFile}
										class="text-xs text-red-500 hover:underline"
										aria-label="Hapus file"
									>
										(hapus)
									</button>
								</div>
							{:else}
								<input
									id="file"
									type="file"
									bind:files={newFile}
									on:change={handleFileUpload}
									class="mt-1 w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
								/>
							{/if}
						</div>
					</div>
				</div>
			</div>

			<!-- KOLOM KANAN: Deskripsi -->
			<div class="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
				<div class="flex justify-between items-center">
					<h2 class="text-2xl font-bold text-dark">Deskripsi</h2>
					{#if !isEditingDescription}
						<button
							on:click={() => (isEditingDescription = true)}
							class="text-slate-400 hover:text-dark"
							aria-label="Edit deskripsi"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								fill="none"
								viewBox="0 0 24 24"
								stroke-width="1.5"
								stroke="currentColor"
								class="w-5 h-5"
								><path
									stroke-linecap="round"
									stroke-linejoin="round"
									d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"
								/></svg
							>
						</button>
					{/if}
				</div>

				{#if isEditingDescription}
					<div class="mt-4">
						<textarea
							rows="15"
							bind:value={editedDescription}
							use:focusInput
							class="w-full p-3 border border-primary rounded-md"
						></textarea>
						<div class="mt-2 flex justify-end gap-2">
							<button
								on:click={() => (isEditingDescription = false)}
								class="bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-lg hover:bg-slate-300"
								>Batal</button
							>
							<button
								on:click={() => handleUpdate('description', editedDescription)}
								class="bg-dark text-white font-semibold px-4 py-2 rounded-lg hover:opacity-90"
								>Simpan Deskripsi</button
							>
						</div>
					</div>
				{:else}
					<div class="prose max-w-none text-slate-700 mt-4">
						{#if resource.description}
							<p>{resource.description}</p>
						{:else}
							<p class="text-slate-400 italic">
								Belum ada deskripsi. Klik tombol edit untuk menambahkan.
							</p>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</main>
</div>
