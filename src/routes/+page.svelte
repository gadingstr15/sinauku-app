<script lang="ts">
	import { supabase } from '$lib/supabaseClient';
	import { fade, slide, scale } from 'svelte/transition';
	import logo from '$lib/assets/favicon.svg';

	/** @type {import('./$types').PageData} */
	export let data;

	type Topic = {
		id: number;
		created_at: string;
		name: string;
	};

	let topics: Topic[] = [];
	$: topics = data.topics;

	let newTopicName = '';
	let isLoading = false;
	let isAddingTopic = false;
	let editingTopicId: number | null = null;
	let editingTopicName = '';

	function toggleAddForm() {
		isAddingTopic = !isAddingTopic;
		newTopicName = '';
	}

	async function handleAddTopic() {
		if (!newTopicName.trim()) return;
		isLoading = true;
		const { data: newTopic, error } = await supabase
			.from('topics')
			.insert([{ name: newTopicName.trim() }])
			.select()
			.single();
		if (error) {
			console.error('Gagal menambah topic:', error);
			alert('Gagal menyimpan topic baru.');
		} else {
			topics = [newTopic, ...topics];
			toggleAddForm();
		}
		isLoading = false;
	}

	let showEditModal = false;
	let showDeleteModal = false;
	let topicToProcess: Topic | null = null;

	function openEditModal(topic: Topic) {
		topicToProcess = topic;
		editingTopicName = topic.name;
		showEditModal = true;
	}

	function openDeleteModal(topic: Topic) {
		topicToProcess = topic;
		showDeleteModal = true;
	}

	function closeModal() {
		showEditModal = false;
		showDeleteModal = false;
		topicToProcess = null;
	}

	async function confirmUpdate() {
		if (!topicToProcess || !editingTopicName.trim()) return;
		isLoading = true;
		const { data: updatedTopic, error } = await supabase
			.from('topics')
			.update({ name: editingTopicName.trim() })
			.eq('id', topicToProcess.id)
			.select()
			.single();

		if (error) {
			alert('Gagal memperbarui rak.');
		} else {
			const index = topics.findIndex((t) => t.id === topicToProcess!.id);
			topics[index] = updatedTopic;
			closeModal();
		}
		isLoading = false;
	}

	async function confirmDelete() {
		if (!topicToProcess) return;
		isLoading = true;
		const { error } = await supabase.from('topics').delete().eq('id', topicToProcess.id);

		if (error) {
			alert('Gagal menghapus rak.');
		} else {
			topics = topics.filter((t) => t.id !== topicToProcess!.id);
			closeModal();
		}
		isLoading = false;
	}

	// Handle keyboard events for modal
	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			closeModal();
		}
	}
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="min-h-screen bg-slate-100 font-sans text-slate-800">
	<main class="max-w-4xl mx-auto p-4 sm:p-8">
		<div class="mb-12">
			<div class="flex flex-col md:flex-row items-center justify-center gap-4">
				<img src={logo} alt="Logo Sinau.ku" class="w-16 h-16 md:w-20 md:h-20" />
				<div class="text-center md:text-left">
					<h1 class="text-4xl sm:text-5xl font-bold text-dark">
						Sinau<span class="text-primary">.</span>ku
					</h1>
					<p class="text-slate-600 mt-1">Semua catatan belajarmu, di satu tempat.</p>
				</div>
			</div>
		</div>

		<div class="max-w-lg mx-auto mb-10 text-center">
			{#if !isAddingTopic}
				<button
					on:click={toggleAddForm}
					class="bg-primary text-white font-semibold px-6 py-3 rounded-lg hover:opacity-90 transition shadow-sm hover:shadow-md"
				>
					+ Buat Rak Buku Baru
				</button>
			{:else}
				<div transition:slide={{ duration: 300 }}>
					<form on:submit|preventDefault={handleAddTopic} class="flex gap-2">
						<input
							type="text"
							placeholder="Nama rak buku..."
							bind:value={newTopicName}
							disabled={isLoading}
							class="flex-grow p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition"
						/>
						<button
							type="submit"
							disabled={isLoading}
							class="bg-dark text-white font-semibold px-6 py-3 rounded-lg hover:opacity-90 transition disabled:bg-slate-400"
						>
							{#if isLoading}<span class="animate-pulse">...</span>{:else}Simpan{/if}
						</button>
						<button
							type="button"
							on:click={toggleAddForm}
							class="bg-slate-200 text-slate-700 font-semibold px-4 py-3 rounded-lg hover:bg-slate-300 transition"
						>
							Batal
						</button>
					</form>
				</div>
			{/if}
		</div>

		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{#if topics}
				{#each topics as topic (topic.id)}
					<div
						in:fade={{ duration: 300, delay: 100 }}
						class="bg-white rounded-lg shadow-md flex flex-col"
					>
						<a
							href="/topics/{topic.id}"
							class="block p-6 flex-grow hover:bg-primary/5 transition rounded-t-lg"
						>
							<h2 class="text-2xl font-bold text-dark truncate">{topic.name}</h2>
							<p class="text-sm text-slate-500 mt-2">
								Dibuat pada: {new Date(topic.created_at).toLocaleDateString()}
							</p>
						</a>
						<div class="border-t p-2 flex justify-end gap-1">
							<button
								on:click={() => openEditModal(topic)}
								aria-label="Edit rak"
								class="p-2 text-slate-400 hover:text-dark rounded-full transition"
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
								on:click={() => openDeleteModal(topic)}
								aria-label="Hapus rak"
								class="p-2 text-slate-400 hover:text-red-600 rounded-full transition"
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
			{/if}
		</div>
	</main>
</div>

<!-- MODAL -->
{#if showEditModal || showDeleteModal}
	<!-- svelte-ignore a11y-click-events-have-key-events -->
	<!-- svelte-ignore a11y-no-static-element-interactions -->
	<div
		transition:fade={{ duration: 150 }}
		on:click={closeModal}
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
					<h3 id="edit-modal-title" class="text-lg font-medium leading-6 text-dark">
						Edit Nama Rak
					</h3>
					<div class="mt-4">
						<input
							type="text"
							bind:value={editingTopicName}
							class="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition"
						/>
					</div>
				</div>
				<div class="bg-slate-50 px-6 py-3 flex justify-end gap-3 rounded-b-lg">
					<button
						on:click={closeModal}
						class="bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-lg hover:bg-slate-300 transition"
						>Batal</button
					>
					<button
						on:click={confirmUpdate}
						disabled={isLoading}
						class="bg-dark text-white font-semibold px-4 py-2 rounded-lg hover:opacity-90 transition disabled:bg-slate-400"
					>
						{#if isLoading}<span class="animate-pulse">...</span>{:else}Simpan Perubahan{/if}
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
					<div
						class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0"
					>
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
						<h3 id="delete-modal-title" class="text-lg font-medium leading-6 text-dark">
							Hapus Rak Buku
						</h3>
						<div class="mt-2">
							<p class="text-sm text-slate-500">
								Yakin mau menghapus rak <strong class="text-dark">{topicToProcess?.name}</strong>?
								<br />
								Semua buku di dalamnya akan ikut terhapus selamanya.
							</p>
						</div>
					</div>
				</div>
				<div class="bg-slate-50 px-6 py-3 flex justify-end gap-3 rounded-b-lg">
					<button
						on:click={closeModal}
						class="bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-lg hover:bg-slate-300 transition"
						>Batal</button
					>
					<button
						on:click={confirmDelete}
						disabled={isLoading}
						class="bg-red-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-red-700 transition disabled:bg-slate-400"
					>
						{#if isLoading}<span class="animate-pulse">...</span>{:else}Ya, Hapus{/if}
					</button>
				</div>
			</div>
		{/if}
	</div>
{/if}
