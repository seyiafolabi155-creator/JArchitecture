/* All editable site content lives here. Anything with ph:true is shown as a placeholder. */
window.JA = window.JA || {};
JA.config = { enquiryEndpoint: "" }; /* e.g. "/api/enquiry" once backend/main.py is deployed */

JA.content = {
  contact: [
    { label: "Email", value: "Studio email to be added", ph: true },
    { label: "Phone", value: "Studio phone to be added", ph: true },
    { label: "Studio", value: "Studio address to be added", ph: true },
    { label: "Hours", value: "Opening hours to be added", ph: true }
  ],
  projects: [
    { slug: "courtyard-house", name: "Courtyard House", kind: "courtyard", category: "Residential",
      summary: "A low house organised around a planted courtyard, with timber screens that filter the afternoon sun.",
      concept: "Rooms open inward to the courtyard, so every space gets daylight and cross ventilation without facing the street.",
      materials: ["concrete", "timber", "glass"] },
    { slug: "arcade-offices", name: "Arcade Offices", kind: "arcade", category: "Commercial",
      summary: "A five-storey office block lifted above a covered arcade that shades the pavement.",
      concept: "A regular structural grid keeps floors flexible, while the deep arcade gives the street shade and shelter.",
      materials: ["concrete", "glass", "timber"] },
    { slug: "waterside-pavilion", name: "Waterside Pavilion", kind: "pavilion", category: "Cultural",
      summary: "A light butterfly-roofed pavilion on slender columns, standing just above the water line.",
      concept: "The roof collects rain toward the centre and the open sides let breezes pass straight through.",
      materials: ["timber", "glass", "concrete"] },
    { slug: "warehouse-studios", name: "Warehouse Studios", kind: "warehouse", category: "Adaptive reuse",
      summary: "An old saw-tooth warehouse converted into shared studios, keeping the roof and its north light.",
      concept: "Keep the existing frame, insert new volumes beneath it and open the roof glazing to daylight.",
      materials: ["concrete", "glass", "timber"] },
    { slug: "terrace-apartments", name: "Terrace Apartments", kind: "terraces", category: "Housing",
      summary: "Stepped apartment blocks where every home has a planted terrace and a view past its neighbour.",
      concept: "Stepping the section gives each flat private outdoor space and keeps the street edge low.",
      materials: ["concrete", "timber", "glass"] }
  ],
  scenes: [
    { n: "01", title: "A complete house", text: "Four levels on a concrete plinth, drawn in three dimensions." },
    { n: "02", title: "Exploded view", text: "Roof, floors, walls and glazing separate to show how the house is put together." },
    { n: "03", title: "Inside the layers", text: "The camera moves through the rooms, the stair and the structure." },
    { n: "04", title: "Reassembled", text: "Every part returns to its place and the house is complete again." }
  ],
  rooms: ["Living room", "Bedroom", "Study", "Roof terrace"],
  levels: [
    { name: "Roof terrace", elev: "+11.40" },
    { name: "Level 2", elev: "+7.90" },
    { name: "Level 1", elev: "+4.40" },
    { name: "Ground", elev: "+0.90" }
  ],
  principles: [
    { id: "sustainable", t: "Sustainable architecture", d: "Roofs carry solar panels and collect rain. Fewer, longer-lasting materials replace many short-lived ones." },
    { id: "climate", t: "Climate-responsive design", d: "The building faces the sun path with deep eaves on the sides that take the heat." },
    { id: "ventilation", t: "Natural ventilation", d: "Low openings draw in cool air and high openings let warm air leave, without a fan." },
    { id: "light", t: "Lighting and shading", d: "An overhang shades the glass at high sun and lets low winter light reach the room. Move the slider." },
    { id: "material", t: "Material selection", d: "Each wall is built in layers: a structural core, insulation and a durable face." },
    { id: "planning", t: "Spatial planning", d: "Rooms sit on a structural grid with one clear route through the plan." }
  ],
  materials: [
    { id: "concrete", t: "Board-formed concrete", d: "Thermal mass that steadies indoor temperature." },
    { id: "timber", t: "Treated timber", d: "Warm to touch, light to build with and easy to repair." },
    { id: "glass", t: "Low-iron glass", d: "Clear daylight, shaded by overhangs and fins." }
  ]
};
