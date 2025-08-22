// src/routes/+page.js
import { supabase } from '$lib/supabaseClient';

/** @type {import('./$types').PageLoad} */
export async function load() {
	console.log('Fetching topics for the main dashboard...');

	const { data, error } = await supabase
		.from('topics') // Kita sekarang mengambil data dari tabel 'topics'
		.select('*')
		.order('created_at', { ascending: false }); // Urutkan dari yang terbaru

	if (error) {
		console.error('Gagal mengambil topics:', error);
		return { topics: [] };
	}

	console.log('Topics fetched successfully:', data);
	return {
		topics: data ?? []
	};
}
