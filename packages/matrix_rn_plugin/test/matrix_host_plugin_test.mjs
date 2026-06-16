import assert from 'node:assert/strict';
import { MatrixHostPlugin } from '../src/MatrixHostPlugin.ts';

const baseEvent = {
  tag: 'main',
  service: 'BusinessPayloadPlugin',
  action: 'load',
  params: '{}',
  callbackId: 'callback-business',
};

MatrixHostPlugin.clear();
MatrixHostPlugin.add('BusinessPayloadPlugin', () => ({
  statusCode: 200,
  msg: 'OK',
}));

assert.deepEqual(await MatrixHostPlugin.dispatch(baseEvent), {
  statusCode: 1000,
  msg: 'success',
  data: {
    statusCode: 200,
    msg: 'OK',
  },
});

MatrixHostPlugin.clear();
MatrixHostPlugin.add('EnvelopePlugin', () => ({
  statusCode: 3004,
  msg: 'Unsupported action',
  data: null,
}));

assert.deepEqual(
  await MatrixHostPlugin.dispatch({
    ...baseEvent,
    service: 'EnvelopePlugin',
    callbackId: 'callback-envelope',
  }),
  {
    statusCode: 3004,
    msg: 'Unsupported action',
    data: null,
  },
);

MatrixHostPlugin.clear();
MatrixHostPlugin.add('ActionMapPlugin', {
  load: () => ({ ok: true }),
});

assert.deepEqual(
  await MatrixHostPlugin.dispatch({
    ...baseEvent,
    service: 'ActionMapPlugin',
    callbackId: 'callback-action-map',
  }),
  {
    statusCode: 1000,
    msg: 'success',
    data: { ok: true },
  },
);

assert.deepEqual(
  await MatrixHostPlugin.dispatch({
    ...baseEvent,
    service: 'ActionMapPlugin',
    action: 'toString',
    callbackId: 'callback-inherited-action',
  }),
  {
    statusCode: 3004,
    msg: "Host plugin action 'toString' is not registered",
    data: null,
  },
);

MatrixHostPlugin.clear();
