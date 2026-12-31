import { FRAMES, INPUTS, LAYERS, PRESETS } from './choices.js'

const FRAME_LAYER = '0'

export function getActions(instance) {
	const dropdown = (id, label, choices) => ({
		type: 'dropdown',
		id,
		label,
		default: choices[0].id,
		choices: choices.map(({ id, label }) => ({ id, label })),
	})
	return {
		take: { name: 'Take', options: [], callback: () => instance.device?.take() },
		freeze: {
			name: 'Freeze / unfreeze all inputs',
			options: [],
			callback: () => instance.device?.toggleFreeze(),
		},
		in: {
			name: 'Input',
			options: [dropdown('layer', 'Layer', LAYERS), dropdown('input', 'Input', INPUTS)],
			callback: ({ options }) => instance.device?.selectInput(options.layer, options.input),
		},
		fr: {
			name: 'Background Frame',
			options: [dropdown('frame', 'Frame', FRAMES)],
			callback: ({ options }) => instance.device?.selectInput(FRAME_LAYER, options.frame),
		},
		ps: {
			name: 'User Preset',
			options: [dropdown('preset', 'Preset', PRESETS)],
			callback: ({ options }) => instance.device?.recallPreset(options.preset),
		},
	}
}
