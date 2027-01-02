# Gear

**Gear** is a collection of digital objects for tablets and other screens.

## Static resources

Static HTML/CSS/JS are directly available in the `public/` directory.

## Apps

### Deploy apps

To deploy all the apps and build them if needed, run `make deploy` from the app's directory.

### Helios Orrery

From the repository root, install dependencies once and build the app.

```sh
npm --prefix apps/helios-orrery install
make helios-orrery
```

`make helios-orrery` builds into `apps/helios-orrery/dist/`.

To edit source code with VITE, run `npm run dev` from
`apps/helios-orrery/`.
