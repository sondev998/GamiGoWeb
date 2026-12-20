import adapter from '@sveltejs/adapter-node';

const launcherDir = process.env.GAMIGO_LAUNCH_DIR;

export default {
  kit: {
    outDir: launcherDir ? `${launcherDir}/kit` : '.svelte-kit-generated',
    adapter: adapter({ out: launcherDir ? `${launcherDir}/build-web` : 'build-web' })
  }
};
