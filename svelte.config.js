import adapter from '@sveltejs/adapter-node';

export default {
  kit: {
    outDir: '.svelte-kit-generated',
    adapter: adapter({ out: 'build-web' })
  }
};
