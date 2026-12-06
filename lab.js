const datasets = {
  synth: { title: "Synthetic texture", files: ["synth_000.pgm", "synth_001.pgm"], sizes: [9, 15], coverage: [87.7, 79.3], note: "The random texture has gradients in many directions. Look near the edges with the larger window: fewer centers have room for a full window, so the border without flow estimates gets wider." },
  sphere: { title: "Rotating sphere", files: ["sphere.0.ppm", "sphere.1.ppm"], sizes: [15, 21], coverage: [32.7, 43.7], note: "Look at the surface patterns and outline of the sphere. They constrain motion in more directions than the diagonal stripes behind it." },
  corridor: { title: "Oxford corridor", files: ["bt.000.pgm", "bt.001.pgm"], sizes: [15, 21], coverage: [53.0, 66.2], note: "The flat walls have weak gradients. Corners give the algorithm evidence about motion in both directions. The Python loader divides the 16-bit grayscale samples by 65,535 to bring them into [0, 1]." }
};
const byId = id => document.getElementById(id);
const selected = name => document.querySelector(`input[name="${name}"]:checked`).value;
let settingIndex = 0;

function render() {
  const dataset = selected("dataset");
  const method = selected("method");
  const data = datasets[dataset];
  const weights = [150, 1];
  const size = data.sizes[settingIndex];
  const weight = weights[settingIndex];
  const grayscale = dataset !== "sphere" || byId("gray").checked;
  byId("gray-label").hidden = dataset !== "sphere";
  ["first", "second"].forEach((id, index) => {
    byId(id).src = `assets/${dataset}${grayscale ? "-gray" : ""}-${index}.png`;
    byId(id).alt = `${data.title}, frame ${index + 1}`;
    byId(id + "-name").textContent = data.files[index];
  });
  byId("dataset-note").textContent = data.note;
  const plot = method === "lk" ? `lk_${size}x${size}` : `hs_lambda${weight}`;
  const description = method === "lk" ? `Lucas–Kanade · ${size} × ${size}` : `Horn–Schunck · λ = ${weight}`;
  const path = `assets/${dataset}_${plot}.png`;
  byId("flow").src = path;
  byId("flow").alt = `${data.title} optical flow plot. ${description}.`;
  byId("result-note").textContent = method === "lk"
    ? `${description} · ${data.coverage[settingIndex].toFixed(1)}% of image pixels solved`
    : description;
}

function updateSettings() {
  const method = selected("method");
  const settings = byId("settings");
  const legend = document.createElement("legend");
  legend.textContent = method === "lk" ? "Window size" : "Smoothness weight";
  settings.replaceChildren(legend);
  const choices = method === "lk" ? datasets[selected("dataset")].sizes.map(size => `${size} × ${size}`) : ["λ = 150", "λ = 1"];
  choices.forEach((choice, index) => {
    const label = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "setting";
    radio.checked = index === settingIndex;
    radio.addEventListener("change", () => { settingIndex = index; render(); });
    label.append(radio, choice);
    settings.append(label);
  });
  render();
}

document.querySelectorAll('input[name="dataset"], input[name="method"]').forEach(input => {
  input.addEventListener("change", updateSettings);
});
byId("gray").addEventListener("change", render);
updateSettings();
