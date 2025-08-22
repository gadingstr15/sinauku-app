<script lang="ts">
	import { supabase } from '$lib/supabaseClient';
	import { fade, scale } from 'svelte/transition';

	type Resource = {
		id: number;
		created_at: string;
		title: string | null;
		description: string | null;
		link: string | null;
		file_url: string | null;
		date_added: string | null;
		material_id: number;
	};

	/** @type {import('./$types').PageData} */
	export let data;

	$: material = data.material;
	let resources: Resource[] = data.resources || [];

	let newResourceTitle = '';
	let isLoading = false;

	// --- State untuk Modal ---
	let showEditModal = false;
	let showDeleteModal = false;
	let resourceToProcess: Resource | null = null;
	let editingResourceTitle = '';

	async function handleAddResource() {
		if (!newResourceTitle.trim()) return;
		isLoading = true;

		const resourceToInsert = {
			title: newResourceTitle.trim(),
			material_id: material.id,
			description: '',
			date_added: new Date()
		};

		const { data: newResource, error } = await supabase
			.from('resources')
			.insert([resourceToInsert])
			.select('*')
			.single();

		if (error) {
			alert(`Gagal menyimpan! Pesan error: ${error.message}.`);
		} else {
			resources = [newResource, ...resources];
			newResourceTitle = '';
		}
		isLoading = false;
	}

	// --- Fungsi-fungsi untuk Modal ---
	function openEditModal(resource: Resource) {
		resourceToProcess = resource;
		editingResourceTitle = resource.title || '';
		showEditModal = true;
	}

	function openDeleteModal(resource: Resource) {
		resourceToProcess = resource;
		showDeleteModal = true;
	}

	function closeModal() {
		showEditModal = false;
		showDeleteModal = false;
		resourceToProcess = null;
	}

	async function confirmUpdate() {
		if (!resourceToProcess || !editingResourceTitle.trim()) return;
		isLoading = true;
		const { data: updatedResource, error } = await supabase
			.from('resources')
			.update({ title: editingResourceTitle.trim() })
			.eq('id', resourceToProcess.id)
			.select('*')
			.single();

		if (error) {
			alert('Gagal memperbarui judul.');
		} else {
			const index = resources.findIndex((r) => r.id === resourceToProcess!.id);
			resources[index] = updatedResource;
			closeModal();
		}
		isLoading = false;
	}

	async function confirmDelete() {
		if (!resourceToProcess) return;
		isLoading = true;
		const { error } = await supabase.from('resources').delete().eq('id', resourceToProcess.id);

		if (error) {
			alert('Gagal menghapus judul.');
		} else {
			resources = resources.filter((r) => r.id !== resourceToProcess!.id);
			closeModal();
		}
		isLoading = false;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			closeModal();
		}
	}
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="min-h-screen bg-slate-100 font-sans text-slate-800">
	<main class="max-w-4xl mx-auto p-4 sm:p-8">
		<div class="mb-10">
			<a href="/topics/{material.topic_id}" class="text-primary hover:underline mb-4 block">
				&larr; Kembali ke Rak "{material.topics.name}"
			</a>
			<h1 class="text-4xl sm:text-5xl font-bold text-dark">{material.name}</h1>
			<p class="text-slate-600 mt-2">Daftar isi untuk buku ini.</p>
		</div>

		<div class="bg-white rounded-lg shadow-md p-6 mb-8">
			<h2 class="text-xl font-semibold mb-4 text-dark">Tambah Judul Baru</h2>
			<form on:submit|preventDefault={handleAddResource} class="flex gap-2">
				<input
					type="text"
					placeholder="cth: Pertemuan 1 - Pengenalan Dasar"
					bind:value={newResourceTitle}
					disabled={isLoading}
					class="flex-grow p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition"
				/>
				<button
					type="submit"
					disabled={isLoading}
					class="bg-primary text-white font-semibold px-6 py-3 rounded-lg hover:opacity-90 transition disabled:bg-slate-400"
				>
					{#if isLoading}<span class="animate-pulse">...</span>{:else}+ Tambah{/if}
				</button>
			</form>
		</div>

		<div class="space-y-4">
			{#if resources.length === 0}
				<div class="bg-white rounded-lg shadow-md p-6">
					<p class="text-center text-slate-500 py-8">
						Buku ini belum punya isi. Tambahkan judul pertamamu!
					</p>
				</div>
			{/if}

			{#each resources as resource (resource.id)}
				<div
					in:fade
					class="bg-white rounded-lg shadow-md flex items-center transition-shadow duration-300 hover:shadow-lg"
				>
					<a
						href="/resources/{resource.id}"
						class="flex-grow p-4 block hover:bg-primary/5 rounded-l-lg transition"
					>
						<p class="text-lg font-medium text-dark">{resource.title}</p>
					</a>
					<div class="p-4 flex items-center gap-3">
						<button
							on:click={() => openEditModal(resource)}
							aria-label="Edit judul"
							class="text-slate-400 hover:text-dark transition"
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
									d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
								/></svg
							>
						</button>
						<button
							on:click={() => openDeleteModal(resource)}
							aria-label="Hapus judul"
							class="text-slate-400 hover:text-red-600 transition"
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
									d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.09-2.134H8.09a2.09 2.09 0 00-2.09 2.134v.916m7.5 0a48.667 48.667 0 00-7.5 0"
								/></svg
							>
						</button>
					</div>
				</div>
			{/each}
		</div>
	</main>
</div>

<!-- MODAL UNTUK EDIT & HAPUS -->
{#if showEditModal || showDeleteModal}
	<div
		transition:fade={{ duration: 150 }}
		on:click={closeModal}
		on:keydown={handleKeydown}
		role="button"
		tabindex="0"
		class="fixed inset-0 bg-black/60 flex items-center justify-center p-4"
	>
		{#if showEditModal}
			<div
				on:click|stopPropagation
				role="dialog"
				aria-modal="true"
				aria-labelledby="edit-modal-title"
				tabindex="-1"
				class="bg-white rounded-lg shadow-xl w-full max-w-md"
			>
				<div class="p-6">
					<h3 id="edit-modal-title" class="text-lg font-medium text-dark">Edit Judul</h3>
					<div class="mt-4">
						<input
							type="text"
							bind:value={editingResourceTitle}
							class="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary"
						/>
					</div>
				</div>
				<div class="bg-slate-50 px-6 py-3 flex justify-end gap-3 rounded-b-lg">
					<button
						on:click={closeModal}
						class="bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-lg hover:bg-slate-300"
						>Batal</button
					>
					<button
						on:click={confirmUpdate}
						disabled={isLoading}
						class="bg-dark text-white font-semibold px-4 py-2 rounded-lg hover:opacity-90"
					>
						{#if isLoading}..{:else}Simpan{/if}
					</button>
				</div>
			</div>
		{/if}
		{#if showDeleteModal}
			<div
				on:click|stopPropagation
				role="dialog"
				aria-modal="true"
				aria-labelledby="delete-modal-title"
				tabindex="-1"
				class="bg-white rounded-lg shadow-xl w-full max-w-md"
			>
				<div class="p-6 flex gap-4">
					<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
						<svg
							class="h-6 w-6 text-red-600"
							fill="none"
							viewBox="0 0 24 24"
							stroke-width="1.5"
							stroke="currentColor"
							><path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
							/></svg
						>
					</div>
					<div>
						<h3 id="delete-modal-title" class="text-lg font-medium text-dark">Hapus Judul</h3>
						<p class="text-sm text-slate-500 mt-2">
							Yakin mau menghapus <strong class="text-dark">{resourceToProcess?.title}</strong>?
						</p>
					</div>
				</div>
				<div class="bg-slate-50 px-6 py-3 flex justify-end gap-3 rounded-b-lg">
					<button
						on:click={closeModal}
						class="bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-lg hover:bg-slate-300"
						>Batal</button
					>
					<button
						on:click={confirmDelete}
						disabled={isLoading}
						class="bg-red-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-red-700"
					>
						{#if isLoading}..{:else}Ya, Hapus{/if}
					</button>
				</div>
			</div>
		{/if}
	</div>
{/if}
