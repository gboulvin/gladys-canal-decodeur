import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({ host: '192.168.1.50' });

/**
 * Mock the decoder HTTP endpoint. `state` is mutable: `{ on, reachable }`;
 * a power key press toggles it. Returns the list of requested URLs.
 */
export function mockDecoder(t, state) {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(String(url));
    if (state.reachable === false) {
      throw new Error('connect EHOSTUNREACH');
    }
    const params = new URL(url).searchParams;
    if (params.get('operation') === '10') {
      return Response.json({ result: { data: { activeStandbyState: state.on ? '0' : '1' } } });
    }
    if (params.get('key') === '116') {
      state.on = !state.on;
    }
    return new Response('', { status: 200 });
  });
  return urls;
}
