import { supabase } from '$lib/supabaseClient';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageLoad} */
export async function load({ params }) {
	// Ambil semua detail dari resource ini,
	// plus nama "Buku" (material) dan "Rak" (topic) untuk navigasi.
	const { data, error: fetchError } = await supabase
		.from('resources')
		.select(
			`
            *,
            materials (
                id,
                name,
                topics (
                    id,
                    name
                )
            )
        `
		)
		.eq('id', params.id)
		.single();

	if (fetchError) {
		console.error('Gagal mengambil resource detail:', fetchError);
		throw error(404, 'Sumber belajar tidak ditemukan');
	}

	return {
		resource: data
	};
}
