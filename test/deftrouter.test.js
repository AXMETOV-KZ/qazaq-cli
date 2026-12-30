import { afterEach, expect, it, vi } from 'vitest';
import { DEFAULT_PROVIDER, fetchModels, getClient, listModels, listProviders } from '../src/providers/index.js';
import { loadConfig } from '../src/utils/config.js';

vi.mock('../src/utils/config.js', () => ({ loadConfig: vi.fn(() => ({})) }));

afterEach(() => {
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
});

it('lists an opt-in chat preset without changing the default', async () => {
	expect(DEFAULT_PROVIDER).toBe('openai');
	expect(listProviders()).toContainEqual(expect.objectContaining({
		id: 'deftrouter', envKey: 'DEFTROUTER_API_KEY', defaultModel: 'gpt-6.3-astra',
	}));
	expect(listModels('deftrouter')).toContain('gpt-6.3-astra');
	expect(await fetchModels('deftrouter')).toEqual(listModels('deftrouter'));
});

it('does not reuse credentials or an endpoint from the global configuration', () => {
	loadConfig.mockReturnValue({ provider: 'deftrouter', baseURL: 'https://other.example/v1', apiKey: 'other' });
	vi.stubEnv('DEFTROUTER_API_KEY', '');
	vi.stubEnv('QAZAQ_API_KEY', 'another');
	expect(() => getClient()).toThrow(/DEFTROUTER_API_KEY/);
	vi.stubEnv('DEFTROUTER_API_KEY', 'test');
	const { client, info } = getClient();
	expect(client.apiKey).toBe('test');
	expect(info.baseURL).toBe('https://api.deftrouter.com/v1');
	expect(getClient('custom').info.baseURL).toBe('https://other.example/v1');
});
