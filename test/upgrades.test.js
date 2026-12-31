import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UpgradeScripts } from '../src/upgrades.js'

test('older Input actions keep using the background layer', () => {
	const value = (v) => ({ isExpression: false, value: v })
	const actions = [
		{ actionId: 'in', options: { input: value('9') } },
		{ actionId: 'in', options: { input: value('9'), layer: value('3') } },
	]
	const { updatedActions } = UpgradeScripts[0]({ currentConfig: {} }, { config: null, actions })
	assert.deepEqual(updatedActions, [{ actionId: 'in', options: { input: value('9'), layer: value('2') } }])
})
