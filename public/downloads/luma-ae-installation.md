# Luma for After Effects 0.1.1 — public preview installation

Windows, After Effects 2022–2027 (22.x–27.x). The extension declares support for these host versions and uses CEP 11 or newer. It has only been host-tested on the developer's installed After Effects version; the other versions need confirmation by users. This is an unsigned preview for users comfortable running a setup script. It is not a signed ZXP installer and it enables CEP developer mode for your Windows account.

## Current preview

1. Extract the ZIP into a writable folder. Keep its CSXS, host, panel and scripts folders together.
2. Close After Effects.
3. Open PowerShell in the extracted folder and run:

   powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\install-dev.ps1

   This enables CEP 11 and 12 developer mode for your Windows account to load the unsigned panel. The PowerShell policy override applies only to this invocation.
4. Restart AE. Open Window > Extensions > Luma for After Effects.
5. Under Settings > Downloads & engine, select the official Luma 2.1.4 executable and a permanent media folder. The executable must match the supported release. The standalone interface need not be running.
6. In Media, paste a link, choose quality and import destination, then Download and import.

Do not move downloaded media while projects reference it. Downloads and history survive panel updates. Removing a history entry does not remove media.

## Updating the preview

Close AE, extract the new package and rerun its installer. Reopen AE. Your preferences and downloaded files are retained.

## Removing the preview

Close AE. Open %APPDATA%\Adobe\CEP\extensions in File Explorer and delete only the com.swibes.luma.ae folder. Downloaded media is stored separately in your chosen destination. Extension history and runtime files are under %LOCALAPPDATA%\LumaAE; remove that folder only if you also want to discard that data.

If you enabled developer mode only for Luma, restore CEP signature checking with:

    reg delete HKCU\Software\Adobe\CSXS.11 /v PlayerDebugMode /f
    reg delete HKCU\Software\Adobe\CSXS.11 /v PlayerDebugMode /f
    reg delete HKCU\Software\Adobe\CSXS.12 /v PlayerDebugMode /f

Other unsigned CEP development panels may require that setting; retain it if you still use them.

## Important preview notes

This preview does not use the ZXP/UXP Installer. The fact that the extension appears in that application's installed list only confirms that the app can see the folder-installed copy; unsigned ZXP installation has not been verified. The setup script places the CEP panel in Adobe's extension folder and enables CEP developer mode for this Windows account. Other unsigned CEP panels may depend on that setting too. The script does not change machine-wide settings.

## Known limits

Current tools include seven quick layer types and five effects. Active-time estimation observes panel activity only. Deferred imports require the Import waiting media button. The library shows up to 50 search matches. Rendering blocks new downloads but does not suspend encoding already in progress. Host compatibility is declared for AE 2022–2027, but only the developer's installed host has been directly tested. Do not promise all features from the development specification in release copy.

## Signing a public package (publisher machine)

Signing is not part of this preview. For a later signed ZXP, use Adobe's Windows ZXPSignCmd and a certificate appropriate for your chosen distribution route; keep the .p12 file and password out of Git. The current timestamp servers failed validation, so no signed ZXP is included.

Example command for a future verified ZXP:

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\sign-zxp.ps1 -Certificate "D:\private\publisher.p12" -Tool "D:\tools\ZXPSignCmd.exe"

The script prompts for the certificate password without echoing it, signs a clean staging copy, verifies the ZXP, and prints its SHA-256 checksum. A self-signed certificate signs the package but does not establish a publicly trusted publisher identity. Adobe notes signature validation changes in recent CEP versions; install and test on a clean machine with developer mode disabled before public distribution.
