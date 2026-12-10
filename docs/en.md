# Element Call

Open a video call from your doorbell: the integration creates a private Jitsi Meet or Element Call room and gives you its link.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Element Call** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Choose the **video service** (Jitsi Meet or Element Call) and the address of your server. The defaults point to public servers; for a fully local setup, self-host Jitsi Meet or Element Call on your network and enter its address (http or https). A random suffix is added to every room name, so a link cannot be guessed. The integration makes no network call itself: it only builds links. The **Generate a test link** button shows one.

## Usage

Add the **Video intercom** device from the Discovery tab. Switching it on opens a call and publishes the link in its **Call link** text; switching it off ends the call.

## Scenes and dashboards

- **Trigger** _Video call started_: fired when a person opens a call from the switch or the widget (variables: `url`, `room`, `provider`).
- **Action** _Start a video call_: creates a room and returns `url`, `room` and `provider`, to send to phones with a message action. The typical scene: doorbell button pressed, start a video call, send the link. It fires no trigger, to avoid loops.
- **Action** _End the video call_: forgets the current link (output `ended`).
- **Widget** _Video intercom_: call state, link, and buttons to start or end a call. The _Join_ button needs an https server; otherwise copy the link shown.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-element-call-jitsi-interphone-video/issues).
