// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';

export default defineConfig({
  site: 'https://agencyhc.net',
  image: {
    service: passthroughImageService(),
  },
});
