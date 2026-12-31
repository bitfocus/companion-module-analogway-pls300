import { LAYERS } from './choices.js'

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// The Input action has a layer since 2.0.0
	(_context, { actions }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		for (const action of actions) {
			if (action.actionId !== 'in' || action.options.layer) continue
			action.options.layer = { isExpression: false, value: LAYERS[0].id }
			result.updatedActions.push(action)
		}
		return result
	},
]
