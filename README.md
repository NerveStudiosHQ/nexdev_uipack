# nex_uipack

Redesigned UI pack for `ox_lib`. Owns the NUI iframe and bridges Lua ↔ UI traffic through `ox_lib`.

## ⚠️ Required Dependency — Forked `ox_lib`

This resource **will not work with the upstream `ox_lib`**. You must install the NEX Development fork, which exposes the hooks this UI pack needs:

**➡️ https://github.com/nexdevelopmentx/ox_lib**

### Install

1. Remove (or rename) your existing `ox_lib` resource.
2. Download the fork from the repo above:
   - Grab the latest release ZIP, **or**
   - `git clone https://github.com/nexdevelopmentx/ox_lib` into your resources folder.
3. Make sure the resource folder is named `ox_lib` (not `ox_lib-main`).
4. Start `ox_lib` **before** `nex_uipack` in your `server.cfg`:

   ```cfg
   ensure ox_lib
   ensure nex_uipack
   ```

5. Restart the server.

## Notes

- If you already have scripts that depend on upstream `ox_lib`, the fork is a drop-in replacement — it adds functionality without breaking the existing API.
- Keep the forked `ox_lib` updated alongside `nex_uipack` releases.
