import { combineRgb } from '@companion-module/base'
import { FRAMES, INPUTS, LAYERS, PRESETS } from './choices.js'

const BLACK = combineRgb(0, 0, 0)
const GREEN = combineRgb(0, 204, 0)

export function getPresets() {
	const preset = (name, text, size, bgcolor, actionId, options = {}) => ({
		type: 'simple',
		name,
		style: { text, size, color: combineRgb(255, 255, 255), bgcolor },
		steps: [{ down: [{ actionId, options }], up: [] }],
		feedbacks: [],
	})
	const each = (prefix, choices, actionId, options) =>
		choices.map(({ id, label, text }) => [`${prefix}_${id}`, preset(label, text, 14, BLACK, actionId, options(id))])

	const sections = {
		program: [
			'Program',
			[
				['take', preset('Take', 'Take', 18, GREEN, 'take')],
				['freeze', preset('Freeze / unfreeze all inputs', 'Freeze', 18, GREEN, 'freeze')],
			],
		],
		inputs: ['Inputs', each('input', INPUTS, 'in', (input) => ({ layer: LAYERS[0].id, input }))],
		frames: ['Frames', each('frame', FRAMES, 'fr', (frame) => ({ frame }))],
		presets: ['Presets', each('preset', PRESETS, 'ps', (preset) => ({ preset }))],
	}
	return {
		structure: Object.entries(sections).map(([id, [name, items]]) => ({
			id,
			name,
			definitions: items.map(([presetId]) => presetId),
		})),
		presets: Object.fromEntries(Object.values(sections).flatMap(([, items]) => items)),
	}
}
