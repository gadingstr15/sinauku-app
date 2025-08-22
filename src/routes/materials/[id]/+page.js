import { supabase } from '$lib/supabaseClient';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageLoad} */
export async function load({ params }) {
	// Ambil detail "Buku" (Material) itu sendiri
	const { data: materialData, error: materialError } = await supabase
		.from('materials')
		.select(`id, name, topic_id, topics ( name )`)
		.eq('id', params.id)
		.single();

	if (materialError) {
		throw error(404, 'Materi tidak ditemukan');
	}

	// Ambil HANYA ID dan TITLE dari semua "Sumber Belajar" (Resources)
	const { data: resourcesData, error: resourcesError } = await supabase
		.from('resources')
		.select('id, title')
		.eq('material_id', params.id)
		.order('created_at', { ascending: true }); // Urutkan dari yang paling lama

	if (resourcesError) {
		console.error('Error fetching resources:', resourcesError);
	}

	return {
		material: materialData,
		resources: resourcesData ?? []
	};
}
