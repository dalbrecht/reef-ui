# SPDX-License-Identifier: AGPL-3.0-or-later
.PHONY: ci ci-ui ui-generate ui-tools test

ci: test ci-ui ## Everything CI runs

ci-ui: ## Check Airframe tokens, Gantry rulings and gates
	bash scripts/uijig.sh check

ui-generate: ## Format sources and regenerate the checked-in outputs
	bash scripts/uijig.sh generate

ui-tools: ## Install the pinned Airframe and Gantry CLIs (requires Go 1.27+)
	bash scripts/uijig.sh install

test: ## Run the Node test suite (no npm dependencies)
	node --test 'tests/*.test.mjs'
