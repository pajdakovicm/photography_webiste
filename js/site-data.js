// ============================================================
//  EDIT THIS FILE to change your name, texts and photos.
//  Photos: put files in /photos/<category>/ and list them below.
//  Any entry without a file shows a soft placeholder instead.
// ============================================================

window.SITE = {
  name: "Marija Pajdaković",                 // shown as the logo
  tagline: "Photography",            // small line under the name in the footer
  email: "marijapajdakovic@gmail.com",
  instagram: "https://instagram.com/odorataflora",

  // Contact form: leave empty to open the visitor's email app instead.
  // For a real form, create a free form at https://formspree.io and paste its URL here.
  formEndpoint: "",

  // Colours: "neutral" = white and light grey, "colour" = soft yellow and teal,
  // "rose" = warm light grey and terracotta rose, "red" = sunny yellow and brick red,
  // "desert" = sand, terracotta and dusk blue, taken from the home page photos.
  theme: "desert",

  home: {
    cover: "photos/home/cover.webp",     // full-screen photo at the top (use a large "-f" file)
    coverLarge: "photos/home/cover-3840.webp", // sharper version for 4K screens ("" = none)
    coverFocus: "75% 50%",               // on phones: keep the man on the dunes in view (left↔right, top↔bottom)
    // More photos that fade in after the cover, one by one, in this order: "gallery/file name".
    // Leave the list empty for a single still photo.
    slides: ["morocco/13_header", "andalusia/6_header", "zambia/1_header", "nature/1_header"],
    slideSeconds: 4,                     // how long each photo stays
    // The big title on the photo lists the categories: Stories and every gallery without story: true.
    subline: "Travel and documentary photography: streets, landscapes and portraits from Africa, Morocco and beyond.",
    button: { text: "See the work", href: "portfolio.html" },

    // Grey band under the opening photo: a title and two short paragraphs.
    introTitle: "Places, light and the people in them",
    introText: [
      "Warm light, open skies and the people who make a place feel alive.",
      "Replace this with a few sentences about yourself and how you work.",
    ],

    feature: "photos/home/13-f.webp",    // wide photo across the full page
    featureLarge: "photos/home/13-3840.webp",  // sharper version for 4K screens ("" = none)

    followText: "Follow along",          // the big scrolling line above the Instagram button
    // Four photos in the row under the Follow button ("" = picked from the galleries).
    strip: ["photos/home/hero-1.webp", "photos/home/hero-2.webp", "photos/home/hero-3.webp", ""],
  },

  about: {
    photo: "photos/about/me.webp?v=1796598076",
    title: "About me",
    // All paragraphs are shown at the same (larger) size.
    paragraphs: [
      "Since the early years of high school, photography has been my constant companion, following me through different periods of life, countries, cultures, and states of being. It has been a way for me to express my inner world while also capturing the auras and emotions of others. Fascinated not only by freezing a moment in time but also by preserving the raw emotions that fill it, I have always found my greatest inspiration in people.",
      "My journey began with portrait photography and gradually expanded into documentary, travel, and street photography. The richness of cultures and traditions, together with the authentic essence of people, remains my deepest motivation for telling stories through images.",
      "From Bosnia and Herzegovina, based in Prague, Czech Republic.",
    ],
  },

  // Galleries. story: true puts a gallery under "Stories" in the menu.
  // Photos come automatically from js/photos.js (run tools/build_photos.py).
  // cover: the tile photo on the Home and Work pages. "" = first photo.
  //   A file name from this gallery ("7"), a file from another gallery ("sahara/3"), or a photo number (7).
  // coverPos: which part of the photo shows in the tall tile, as "left right top bottom" percentages:
  //   "50% 50%" = centre (default), "20% 50%" = more of the left side, "50% 0%" = the top.
  // coverZoom: 1.2 = zoom in 20% on the coverPos point (1 = no zoom).
  // coverOrigin: the point to zoom towards, if not the coverPos point ("50% 0%" = keep the top, crop the bottom).
  // order: list of file names to set the photo order (usually not needed: number the files instead).
  // opening: true = photo 1 is shown large across the page at the top (like Portraits).
  // below: { 15: 12 } = with layout "masonry", file 15.jpg sits directly under file 12.jpg.
  // swap: [["119", "17"]] = files 119.jpg and 17.jpg change places.
  // columns: [[left...], [middle...], [right...]] = exactly which photos go in which column (like Black and White).
  // colors: { bg: "#f3ead9", ink: "#2b2119", soft: "#5a4a3c" } = this gallery's own background, text and soft-text colours (like Zambia and Morocco).
  // hidden: true = not in the menu or on the Work page (Sahara is shown inside Morocco instead).
  // include: ["sahara"] = add another gallery's photos as an extra group at the end (like Morocco).
  // chapters: ["First", "Second"] = subtitle above each group that starts with a header photo, in order (like Morocco).
  // layout: "grid" = tight rows of three; "masonry" = photo wall of columns, each photo
  // in its own shape (like Portraits); files with "header" in the name (1_header.jpg) are shown
  // large, alone in a row (like Morocco); leave it out for the staggered editorial layout.
  // "slug" is used in the URL (no spaces or accents). "intro" is an optional short text above the photos.
  categories: [
    { slug: "zambia",          title: "Zambia",          story: true, layout: "masonry", intro: "", cover: "3", coverPos: "16% 50%", photos: Array(9).fill(""),
      // Page colours: beige (lighter and less yellow than the Home, Work, About and Contact pages).
      colors: { bg: "#f3ead9", ink: "#2b2119", soft: "#5a4a3c" },
      // Sub-story names: 1_header to 4, then 5_header on.
      chapters: ["Mukuni Village", "Fragments"] },
    { slug: "sahara",          title: "Sahara",          story: true, hidden: true, intro: "", cover: "", photos: Array(9).fill(""),
      // Page colours: beige (lighter and less yellow than the Home, Work, About and Contact pages).
      colors: { bg: "#f3ead9", ink: "#2b2119", soft: "#5a4a3c" } },
    { slug: "morocco",         title: "Morocco",         story: true, layout: "masonry", below: { "119": "16" }, include: ["sahara"], intro: "", cover: "6", coverPos: "63% 50%", photos: Array(9).fill(""),
      // Page colours: beige (lighter and less yellow than the Home, Work, About and Contact pages).
      colors: { bg: "#f3ead9", ink: "#2b2119", soft: "#5a4a3c" },
      // Subtitle above each group, in order: group 1 starts at 1_header, group 2 at 13_header,
      // group 3 is the Sahara gallery (include: ["sahara"]), with its photo 1 large. For a short line under a subtitle, write
      // { title: "Life in the desert", text: "Your text" } instead of just the words.
      chapters: [
        "People of Morocco",
        "Life in the desert",
        "Berber family",
      ] },
    { slug: "prague",          title: "Prague",          story: true, layout: "masonry", intro: "", cover: "header_2", coverPos: "43% 50%", photos: Array(9).fill(""),
      // Page colours: beige (lighter and less yellow than the Home, Work, About and Contact pages).
      colors: { bg: "#f3ead9", ink: "#2b2119", soft: "#5a4a3c" },
      // Two groups: the river and its birds, then the streets. Each starts with its header photo.
      chapters: ["Swan Lake", "Fragments"],
      order: [
        "header_1",
        "DSC01360", "DSC01394", "DSC01402", "DSC01465", "DSC01498",
        "DSC01514", "DSC01520", "DSC01529", "DSC01593", "DSC01620",
        "header_2",
        "DSC01673", "DSC01702",
      ] },
    { slug: "lisbon",          title: "Lisbon",          story: true, layout: "masonry", intro: "", cover: "", coverPos: "17% 50%", coverZoom: 1.15, coverOrigin: "50% 0%", photos: Array(9).fill(""),
      // Page colours: beige (lighter and less yellow than the Home, Work, About and Contact pages).
      colors: { bg: "#f3ead9", ink: "#2b2119", soft: "#5a4a3c" } },
    { slug: "andalusia",       title: "Andalusia",       story: true, layout: "masonry", intro: "", cover: "11", coverPos: "51% 50%", coverZoom: 1.2, photos: Array(9).fill(""),
      // Page colours: beige (lighter and less yellow than the Home, Work, About and Contact pages).
      colors: { bg: "#f3ead9", ink: "#2b2119", soft: "#5a4a3c" },
      // Sub-story names: the seafront (1_header to 5), then the golden light (6_header on).
      chapters: ["Paseo Marítimo", "Golden"],
      // First group: the header, then rows of two photos.
      rows: { "1_header": 2 } },
    { slug: "black-and-white", title: "Black and White", layout: "masonry", intro: "", cover: "DSC02635", coverPos: "0% 50%", photos: Array(9).fill(""),
      // Page colours: beige (lighter and less yellow than the Home, Work, About and Contact pages).
      colors: { bg: "#f3ead9", ink: "#2b2119", soft: "#5a4a3c" },
      // Sub-story names: the festival (1_header to DSC02939), then the mixed photos from last_header on.
      chapters: ["Galichnik Wedding Festival", "Fragments"],
      // Photos per column (left, middle, right), top to bottom: dances and other moments alternate,
      // the vertical rider (DSC02854) in the middle.
      columns: [
        ["DSC02622", "DSC02451", "DSC02724", "DSC02468", "DSC02756"],
        ["DSC02534", "DSC02635", "DSC02854", "DSC02746"],
        ["DSC02675", "DSC02939", "DSC02623", "DSC02857", "DSC02732"],
      ] },
    { slug: "nature",          title: "Nature",          layout: "masonry", swap: [["5", "8"], ["6", "9"], ["7", "10"]], intro: "", cover: "9", coverPos: "61% 50%", photos: Array(9).fill(""),
      // Page colours: beige (lighter and less yellow than the Home, Work, About and Contact pages).
      colors: { bg: "#f3ead9", ink: "#2b2119", soft: "#5a4a3c" } },
    { slug: "portraits",       title: "Portraits",       opening: true, layout: "masonry", below: { "15_old": 12 }, intro: "", cover: "11", coverPos: "50% 0%", photos: Array(9).fill(""),
      // Page colours: beige (lighter and less yellow than the Home, Work, About and Contact pages).
      colors: { bg: "#f3ead9", ink: "#2b2119", soft: "#5a4a3c" } },
  ],
};
