.PHONY: all helios-orrery deploy deploy-helios-orrery

#   -------------------------------------------------------------
#   Main targets
#   - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

all: deploy

deploy: deploy-helios-orrery

#   -------------------------------------------------------------
#   Helios Orrery
#   - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

helios-orrery: apps/helios-orrery/node_modules apps/helios-orrery/dist/app.css
deploy-helios-orrery: public/space/helios-orrery/app.css public/space/helios-orrery/app.js

apps/helios-orrery/node_modules:
	cd apps/helios-orrery && npm install

apps/helios-orrery/dist/app.css: apps/helios-orrery/node_modules
	cd apps/helios-orrery && npm run build

apps/helios-orrery/dist/app.js: apps/helios-orrery/node_modules
	cd apps/helios-orrery && npm run build

public/space/helios-orrery/app.css: apps/helios-orrery/dist/app.css
	cp apps/helios-orrery/dist/app.css public/space/helios-orrery/

public/space/helios-orrery/app.js: apps/helios-orrery/dist/app.js
	cp apps/helios-orrery/dist/app.js public/space/helios-orrery/