# Local Tool Bundle Maker

This standalone admin utility is outside the desktop app and updater portal. It
does not publish to Firebase or save source code. It builds a one-tool ZIP in
the browser and downloads it locally; manually select that ZIP in the updater
portal's skill publishing form.

Run it on the admin machine:

```powershell
npm install
npm run dev
```

The generated archive contains a root `tool-bundle.json` and one root-level
JavaScript entry named after the tool ID. Select allowed built-in capabilities
in the portal when publishing; those grants are not embedded in this ZIP.
