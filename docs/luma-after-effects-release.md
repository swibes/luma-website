# Luma for After Effects — public preview

Luma for After Effects 0.1.1 is available as a Windows ZIP preview declaring support for After Effects 2022–2027 (22.x–27.x).

## Download

Get the ZIP and setup instructions at [lumadesktop.com/downloads](https://lumadesktop.com/downloads). The preview includes the extension's source files and a PowerShell setup script.

## Installation type

This is an unsigned CEP development preview, not a signed ZXP. Setup copies the panel into the current Windows user's Adobe CEP extensions folder and enables CEP developer mode for that user. It does not change machine-wide settings. The ZXP/UXP Installer flow shown by some users reflects a folder-installed panel and has not been verified as an unsigned ZXP install path.

Use only if you are comfortable running the included setup script and enabling developer mode. Read the bundled `INSTALLATION.md` for install, update, removal, and limitations. Other unsigned CEP development panels may rely on the same setting.

## Available features

- Download with the Luma 2.1.4 Windows engine, with quality, codec, container, captions, and editor-compatibility options.
- Import completed media into the Project panel or active composition.
- Seven quick layer creation tools and five native effects.
- Local download history, favorites, and reimport.
- Project timer and Luma appearance presets.

The owner has confirmed downloading and importing in After Effects. The extension manifest now supports hosts 22.0 through 27.9 and requires CEP 11 or later. Only the developer's installed After Effects version has been directly verified; users should report any host-specific issues. Broader compatibility and performance testing remain pending.

## Known limitations

Active-editing estimates observe panel activity only. Deferred imports require a manual action. Library search shows at most 50 matches. Render protection blocks new downloads but does not suspend an existing encode. The full original Edit/FX and customization feature set is not implemented. The supported Luma 2.1.4 executable is required; the standalone Luma interface need not stay open.

## Signed installer status

No signed ZXP is included. Two timestamp services failed verification with the current signing setup. A signed installer, clean installation with developer mode disabled, and broader host/performance validation remain future work.
