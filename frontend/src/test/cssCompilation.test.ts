import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import autoprefixer from 'autoprefixer';
import postcss, { type AcceptedPlugin } from 'postcss';
import tailwindcss from 'tailwindcss';
import { describe, expect, it } from 'vitest';

const FRONTEND_ROOT = path.resolve(process.cwd());
const INDEX_CSS_PATH = path.join(FRONTEND_ROOT, 'src', 'index.css');
const POSTCSS_CONFIG_PATH = path.join(FRONTEND_ROOT, 'postcss.config.js');
const TAILWIND_CONFIG_PATH = path.join(FRONTEND_ROOT, 'tailwind.config.js');

interface PostCssConfig {
  plugins?: Record<string, unknown>;
}

interface TailwindConfig {
  content?: unknown;
  theme?: unknown;
}

describe('Tailwind & PostCSS configuration and CSS compilation', () => {
  it('keeps postcss.config.js and tailwind.config.js properly separated', async () => {
    const postcssModule = (await import(pathToFileURL(POSTCSS_CONFIG_PATH).href)) as {
      default: PostCssConfig;
    };
    const tailwindModule = (await import(pathToFileURL(TAILWIND_CONFIG_PATH).href)) as {
      default: TailwindConfig;
    };

    expect(postcssModule.default.plugins).toBeDefined();
    expect(postcssModule.default.plugins).toHaveProperty('tailwindcss');
    expect(postcssModule.default.plugins).toHaveProperty('autoprefixer');

    expect(tailwindModule.default.content).toBeDefined();
    expect(Array.isArray(tailwindModule.default.content)).toBe(true);
    expect(tailwindModule.default.theme).toBeDefined();
  });

  it('compiles src/index.css with no raw directives and generates required utilities', async () => {
    const sourceCss = fs.readFileSync(INDEX_CSS_PATH, 'utf8');
    const tailwindModule = (await import(pathToFileURL(TAILWIND_CONFIG_PATH).href)) as {
      default: Parameters<typeof tailwindcss>[0];
    };

    const result = await postcss([
      tailwindcss(tailwindModule.default) as AcceptedPlugin,
      autoprefixer as AcceptedPlugin,
    ]).process(sourceCss, { from: INDEX_CSS_PATH });

    const compiled = result.css;
    expect(compiled.length).toBeGreaterThan(10_000);
    expect(compiled).not.toContain('@tailwind');
    expect(compiled).not.toContain('@apply');

    // Required layout utilities
    for (const selector of [
      /\.flex\s*\{/,
      /\.grid\s*\{/,
      /\.gap-4\s*\{/,
      /\.rounded-xl\s*\{/,
      /\.p-6\s*\{/,
      /\.hidden\s*\{/,
    ]) {
      expect(compiled).toMatch(selector);
    }

    // Custom FrostRoute theme utilities
    for (const selector of [
      /\.bg-frost-bg\s*\{/,
      /\.bg-frost-surface\s*\{/,
      /\.border-frost-border\s*\{/,
      /\.text-frost-accent\s*\{/,
    ]) {
      expect(compiled).toMatch(selector);
    }
  });
});
