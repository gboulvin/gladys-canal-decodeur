# Canal+ (décodeur)

Control your Canal+ UHD / G9 decoder from Gladys over the local network (no cloud).

## Installation

In Gladys, open **Integrations**, then the external integrations store, search for **Canal+ (décodeur)** and click **Install**.

## Configuration

Fill in the **Decoder address** (IP address on your network; reserve it in your router so it does not change). The port and the command path only need changing if your box uses other ones. Click **Test the connection**.

> Important: Canal+ publishes no official local API. This integration sends the remote control keys over HTTP in the style of French operator boxes. It has not been verified on a real G9: if the test fails, adjust the port and path, and report your findings in an issue.

## Usage

The **Canal+ decoder** device offers a power switch (state read every minute) and a "reachable" sensor.

## Scenes and dashboards

- **Triggers**: decoder switched on or off (filter on the new state), decoder unreachable.
- **Actions**: press a remote key (power, volume, channels, arrows, OK, back, menu, play/pause) and turn the decoder on or off (checks the result).
- **Widget** "Canal+ decoder": live power state, address, and buttons for power, mute and volume.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-canal-decodeur/issues).
