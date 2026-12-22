# Clear Lane — First Boot

Interactive first-boot prototype for Clear Lane retail POS hardware powered by SurveillanceOS. The terminal opens on a light welcome screen, then continues through the provisioning ritual and live shift register.

## Run

```bash
cd clear-lane-boot
npm install
npm run dev
```

Open [http://127.0.0.1:5174](http://127.0.0.1:5174).

The welcome screen, six-stage provisioning ritual, WAN-outage simulation, Toast-style retail register, tag-switch verification, and Lock for Shift all run in the browser. Tap the welcome screen, press Enter, or choose Set Up Terminal to begin.
