# Prism Card

A reusable 3D portfolio card with a touch-responsive Three.js scene, project previews, a contact section, and system sharing. It works in portrait and landscape on iPhone and can run under a GitHub Pages repository path.

GitHub Pages demo for this repository: [Prism Card](https://jiayizheng99920.github.io/Electronic-business-cards--Airdrop/).

## Make it yours

Edit [card.json](card.json) to set your name, description, public email, projects, and links. Each project can use the `knot`, `gem`, or `rings` shape, a hex color, and an optional `url`. To add links in the contact section, use objects with `label` and `url`.

Run `python3 -m http.server 8080` from this folder and open [the local preview](http://127.0.0.1:8080/). To publish, set the GitHub Pages source to the root of the `main` branch. On the published HTTPS page, open **Share card** in Safari and select **AirDrop**.

## License

The template code and sample content are available under the [MIT License](LICENSE). Bundled [Three.js](vendor/LICENSE), [Bricolage Grotesque](fonts/Bricolage-OFL.txt), and [Geist Mono](fonts/GeistMono-OFL.txt) keep their respective licenses.
