import { InstanceStatus, TCPHelper, UDPHelper } from '@companion-module/base'
import { INPUTS } from './choices.js'

const PORT = 10500

// This module has always sent each command twice
const COMMANDS = {
	take: () => '1TK \r\n 1TK',
	input: (layer, input) => twice(`1,${layer},${input}IN`),
	preset: (preset) => twice(`${preset}Nf \r\n 1Nt1Nc`),
	freeze: (on) => INPUTS.map(({ id }) => `${id},${on}Sf \r\n ${id},${on}Sf \r\n`).join(''),
}

const twice = (command) => `${command}\r\n${command}`

export class Switcher {
	#socket
	#udp
	#events
	#frozen = false

	/**
	 * @param {{ host: string, protocol: 'tcp' | 'udp' }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, protocol }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the Pulse')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#udp = protocol === 'udp'
		this.#socket = this.#udp ? new UDPHelper(host, PORT) : new TCPHelper(host, PORT)
		this.#socket.on('status_change', (status, message) => events.onStatus(status, message))
		this.#socket.on('error', (err) => events.onStatus(InstanceStatus.ConnectionFailure, err.message))
		this.#socket.on('data', (data) => events.onLog('debug', `Received: ${data.toString().trim()}`))
	}

	destroy() {
		this.#socket?.destroy()
	}

	take() {
		this.#send(COMMANDS.take())
	}

	selectInput(layer, input) {
		this.#send(COMMANDS.input(layer, input))
	}

	recallPreset(preset) {
		this.#send(COMMANDS.preset(preset))
	}

	toggleFreeze() {
		if (this.#send(COMMANDS.freeze(this.#frozen ? 0 : 1))) this.#frozen = !this.#frozen
	}

	#send(command) {
		if (!this.#socket || (!this.#udp && !this.#socket.isConnected)) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return false
		}
		const sent = this.#udp ? this.#socket.send(command) : this.#socket.sendAsync(command)
		Promise.resolve(sent).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
		return true
	}
}
