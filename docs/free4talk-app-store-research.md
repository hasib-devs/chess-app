# Free4Talk External App Store Research

Research date: 2026-12-19

This note uses the official `daoquangphuong/app-store` repository as the primary source. Free4Talk's live site was not accessible from this environment, so live-site behavior not represented in the repository is marked as requiring verification.

## Official sources

- Repository: https://github.com/daoquangphuong/app-store
- Developer setup: https://github.com/daoquangphuong/app-store/blob/main/ReadMe.md
- Integration guide: https://github.com/daoquangphuong/app-store/blob/main/Document.md
- Publishing guide: https://github.com/daoquangphuong/app-store/blob/main/Publish.md
- Demo: https://github.com/daoquangphuong/app-store/tree/main/src/apps/demo

## App model

An External App is HTML/CSS/JavaScript loaded in a Free4Talk iframe. The app directory must contain:

- `index.html`
- `icon.png`, exactly 48×48 PNG for publishing

Additional JavaScript, CSS, and assets may be organized inside the app repository.

## Developer testing

Developer Mode is enabled by opening a room URL with `?app-store-dev=true`, for example:

`https://www.free4talk.com/room/abcde?app-store-dev=true`

Inside App Store, use **Add New App** to add and test a developer app. Developer-app addition does not automatically publish to the official App Store.

## Integration protocol

Apps communicate with Free4Talk using `window.postMessage`.

The documented production parent origin is `https://www.free4talk.com`.

Apps must register a message listener and validate:

- `event.source === window.parent`
- `event.origin === PARENT_ORIGIN`

After setup, the app sends `{ cmd: 'READY' }` once. The documented initial information order is:

1. `ME`
2. `PARTICIPANT_LIST`
3. `DISPLAY_MODE`
4. `READY`

Free4Talk may send updated `ME`, `PARTICIPANT_LIST`, or `DISPLAY_MODE` data when the corresponding information changes.

### Commands

| Command | Data | Purpose |
|---|---|---|
| `ME` | `{ id, role }` | Current participant |
| `PARTICIPANT_LIST` | `[{ id, role }]` | App-session participants |
| `DISPLAY_MODE` | `NORMAL` or `MINIMIZED` | App display mode |
| `READY` | — | Main initialization completed |
| `MESSAGE` | `{ from, data }` | Message received from another participant |

Roles are `OWNER` (participant who opened the app/session) and `GUEST` (participant who joined the session).

## Participant messaging

Messages are sent to one participant ID or multiple IDs separated by `|`:

```json
{
  "cmd": "MESSAGE",
  "protocol": "TCP",
  "to": "participant-id",
  "data": {}
}
```

- `TCP`: reliable and ordered while connected; recommended for important actions and state synchronization.
- `UDP`: best-effort and may lose messages; suitable for frequent low-latency updates.

Received messages include `from` and application-specific `data`. Apps should identify the sender using `from`, not a sender identity embedded in `data`.

## Display mode

- `NORMAL`: normal app display.
- `MINIMIZED`: small floating window.

The app must mute all audio in minimized mode and continues running.

## Profiles

Names and avatars can be displayed through:

`https://www.free4talk.com/external-app-client.html`

Supported modes include `type=name` and `type=avatar`, with participant `id` and documented profile style/layout query parameters.

## Publishing

Publishing requires:

- A public GitHub repository.
- GitHub Pages enabled.
- The app accessible through its GitHub Pages URL.
- `index.html` and `icon.png` in the submitted app directory.

The publishing request requires:

| Field | Requirement |
|---|---|
| App Name | Required; maximum 20 characters |
| App Description | Required; maximum 150 characters |
| GitHub Username | Required |
| GitHub Repository | Required |
| App Path | Required |
| Contact Email | Required |

Submit to `free4talk.help@gmail.com` with subject:

`Request to Publish an External App on Free4Talk`

The team reviews hosting/configuration and may approve or reject publication. Developers must not rename/move the app directory or remove/rename `index.html` and `icon.png` after publication without notifying Free4Talk.

## Content policy

Official publishing guidance prohibits or rejects apps that contain/promote:

- Copyright-infringing content or unauthorized materials.
- Offensive, hateful, harassing, or discriminatory content.
- Sexual, pornographic, or adult content.
- Malware, phishing, scams, or deceptive functionality.
- Illegal activities or content that may harm users.

Developers are responsible for applicable-law and policy compliance. Free4Talk may remove or disable apps without prior notice.

## Questions requiring live/maintainer verification

- Current live developer/workflow UI details not fully represented in repository docs.
- Exact app-session reconnect, disconnect, and participant-removal semantics.
- Guaranteed delivery/reordering details for TCP beyond “reliable and ordered while connected.”
- Whether UDP and TCP are supported in the current production environment exactly as documented.
- App Store review timeline and whether publishing endpoints support modern SPA routing/build output.
- Current privacy/security requirements, SDK/versioning, analytics restrictions, and moderation processes.
- Current Free4Talk domain/origin behavior, including `www` versus bare domain.

These items should be checked in a real developer room and/or by contacting Free4Talk before submission.
