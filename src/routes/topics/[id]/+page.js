// src/routes/topics/[id]/+page.js
import { supabase } from '$lib/supabaseClient';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageLoad} */
export async function load({ params }) {
	console.log(`Fetching data for topic with id: ${params.id}`);

	// 1. Ambil detail "Rak Buku" (Topic) itu sendiri
	const { data: topicData, error: topicError } = await supabase
		.from('topics')
		.select('id, name')
		.eq('id', params.id)
		.single(); // .single() karena kita tahu hasilnya cuma satu

	if (topicError) {
		console.error('Error fetching topic:', topicError);
		// Lemparkan error 404 jika "Rak Buku" tidak ditemukan
		throw error(404, 'Topic tidak ditemukan');
	}

	// 2. Ambil semua "Buku" (Materials) yang ada di dalam rak ini
	const { data: materialsData, error: materialsError } = await supabase
		.from('materials')
		.select('*')
		.eq('topic_id', params.id) // Cari yang 'topic_id'-nya cocok
		.order('created_at', { ascending: false });

	if (materialsError) {
		console.error('Error fetching materials:', materialsError);
		// Kita tetap tampilkan halaman meskipun bukunya gagal diambil
		return {
			topic: topicData,
			materials: []
		};
	}

	console.log('Data fetched successfully:', { topic: topicData, materials: materialsData });
	return {
		topic: topicData,
		materials: materialsData ?? []
	};
}
