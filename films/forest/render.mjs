// The rainforest films: node films/forest/render.mjs rules measure …      Everything about it is in films/render.mjs
process.argv.splice(2, 0, 'forest'); await import('../render.mjs');
