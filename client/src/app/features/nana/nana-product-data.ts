export interface NanaProductDimensions { status: 'complete' | 'partial'; scalePercent: number; measurements: readonly { kind: string; millimetres: number }[]; noteKey?: string; }

export interface NanaProductData { sourceUrl: string; originalDesign: string; designer: string; license: string; material: string; imageKind: string; homeOrder: number; homeSize: 'large' | 'medium' | 'small'; homeGallery: boolean; dimensions?: NanaProductDimensions; }

export const NANA_PRODUCT_DATA: Readonly<Record<string, NanaProductData>> = {
  "Cumulis lampa": {
    "sourceUrl": "https://makerworld.com/en/models/2012709-cumulis-table-lamp",
    "originalDesign": "Cumulis Table Lamp",
    "designer": "DryftHome",
    "license": "MakerWorld Exclusive (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 2,
    "homeSize": "large",
    "homeGallery": true,
    "dimensions": {
      "status": "partial",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "shadeWidth",
          "millimetres": 160
        },
        {
          "kind": "shadeHeight",
          "millimetres": 200
        }
      ],
      "noteKey": "SHADE_ONLY"
    }
  },
  "Lampa na tronošcu": {
    "sourceUrl": "https://makerworld.com/en/models/1532481-table-lamp-with-tripod",
    "originalDesign": "Table Lamp – with Tripod",
    "designer": "janberrydesign",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 1,
    "homeSize": "large",
    "homeGallery": true,
    "dimensions": {
      "status": "complete",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "height",
          "millimetres": 230
        },
        {
          "kind": "baseDiameter",
          "millimetres": 140
        },
        {
          "kind": "shadeDiameter",
          "millimetres": 130
        },
        {
          "kind": "shadeHeight",
          "millimetres": 150
        }
      ]
    }
  },
  "Rebrasta LED lampa": {
    "sourceUrl": "https://makerworld.com/en/models/1299361-led-lamp-kit-001",
    "originalDesign": "LED Lamp – Kit 001",
    "designer": "Andy94",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 4,
    "homeSize": "large",
    "homeGallery": true
  },
  "Lampa od listića": {
    "sourceUrl": "https://makerworld.com/en/models/1141880-leaf-lamp",
    "originalDesign": "Leaf lamp",
    "designer": "Ymmit",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 0,
    "homeSize": "large",
    "homeGallery": true
  },
  "Valovita lampa": {
    "sourceUrl": "https://makerworld.com/en/models/2837108-lampe-wavy-design-moderne-ambiance-cosy",
    "originalDesign": "Lampe Wavy – Design Moderne & Ambiance Cosy",
    "designer": "NEILIME",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 3,
    "homeSize": "large",
    "homeGallery": true
  },
  "Origami lampica": {
    "sourceUrl": "https://makerworld.com/en/models/1871775-table-tealight-lamp-set-2",
    "originalDesign": "Table Tealight Lamp Set 2",
    "designer": "3D_Fun_Factory",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 14,
    "homeSize": "large",
    "homeGallery": true
  },
  "Zephyr vaza": {
    "sourceUrl": "https://www.myminifactory.com/object/3d-print-zephyr-vase-81577",
    "originalDesign": "Zephyr Vase",
    "designer": "Clockspring",
    "license": "MyMiniFactory Exclusive – Credit – Noncommercial",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 10,
    "homeSize": "large",
    "homeGallery": true
  },
  "ZARA vaza": {
    "sourceUrl": "https://makerworld.com/en/models/1906003-japandi-vase-zara-minimalist-wavy-design",
    "originalDesign": "Japandi Vase ZARA – Minimalist Wavy Design",
    "designer": "slimprint",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 7,
    "homeSize": "large",
    "homeGallery": true,
    "dimensions": {
      "status": "complete",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "height",
          "millimetres": 200
        },
        {
          "kind": "diameter",
          "millimetres": 75
        }
      ]
    }
  },
  "Aurelia vaze": {
    "sourceUrl": "https://makerworld.com/en/models/2075596-aurelia-minimalist-scandinavian-vases",
    "originalDesign": "Aurelia – minimalist Scandinavian vases",
    "designer": "RetronPrint",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 5,
    "homeSize": "large",
    "homeGallery": true
  },
  "Rebrasta vaza": {
    "sourceUrl": "https://makerworld.com/en/models/1655543-vase",
    "originalDesign": "Vase (ribbed bulb vase)",
    "designer": "namu3d",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 6,
    "homeSize": "large",
    "homeGallery": true
  },
  "Japandi set": {
    "sourceUrl": "https://makerworld.com/en/models/3496927-japandi-decor-set-small-flower",
    "originalDesign": "Japandi Deko Set – Kleine Blume",
    "designer": "pascobeck",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 22,
    "homeSize": "large",
    "homeGallery": true
  },
  "Geometrijske saksije": {
    "sourceUrl": "https://www.thingiverse.com/thing:4591435",
    "originalDesign": "Modern geometric Succulent plant pot",
    "designer": "SchulteGeileTechnik",
    "license": "CC BY-NC",
    "material": "PETG",
    "imageKind": "edited-photo",
    "homeOrder": 19,
    "homeSize": "large",
    "homeGallery": true
  },
  "Duga rebrasta saksija": {
    "sourceUrl": "https://makerworld.com/en/models/2128161-stackable-long-modern-planter-organizer-with-lid",
    "originalDesign": "Stackable Long Modern Planter / Organizer with Lid",
    "designer": "3dagon",
    "license": "Standard Digital File (lično)",
    "material": "PETG",
    "imageKind": "edited-photo",
    "homeOrder": 11,
    "homeSize": "large",
    "homeGallery": true,
    "dimensions": {
      "status": "complete",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "width",
          "millimetres": 290
        },
        {
          "kind": "depth",
          "millimetres": 150
        },
        {
          "kind": "height",
          "millimetres": 90
        }
      ]
    }
  },
  "Mačka saksija": {
    "sourceUrl": "https://makerworld.com/en/models/1904396-planter-cat",
    "originalDesign": "Planter Cat",
    "designer": "Sevro",
    "license": "Standard Digital File (lično)",
    "material": "PETG",
    "imageKind": "edited-photo",
    "homeOrder": 35,
    "homeSize": "medium",
    "homeGallery": true,
    "dimensions": {
      "status": "partial",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "openingDiameter",
          "millimetres": 55
        },
        {
          "kind": "openingDepth",
          "millimetres": 50
        }
      ],
      "noteKey": "OPENING_ONLY"
    }
  },
  "Zidna saksija": {
    "sourceUrl": "https://makerworld.com/en/models/1266126-arc-textured-wall-planter-art-deco",
    "originalDesign": "Arc Textured Wall Planter – Art Deco",
    "designer": "nordicreativa",
    "license": "CC BY-ND (prodaja dozvoljena bez izmjena modela)",
    "material": "PETG",
    "imageKind": "edited-photo",
    "homeOrder": 20,
    "homeSize": "large",
    "homeGallery": true
  },
  "Jastučasta saksija": {
    "sourceUrl": "https://makerworld.com/en/models/1972600-planter",
    "originalDesign": "Planter",
    "designer": "Karlj00",
    "license": "CC BY-SA (prodaja dozvoljena uz navođenje autora)",
    "material": "PETG",
    "imageKind": "edited-photo",
    "homeOrder": 21,
    "homeSize": "large",
    "homeGallery": true
  },
  "Rebrasta zdjela": {
    "sourceUrl": "https://makerworld.com/en/models/2016351-a-modern-bowl-for-various-things",
    "originalDesign": "A Modern Bowl For Various Things",
    "designer": "3dagon",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 12,
    "homeSize": "large",
    "homeGallery": false,
    "dimensions": {
      "status": "complete",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "diameter",
          "millimetres": 250
        },
        {
          "kind": "height",
          "millimetres": 72
        }
      ]
    }
  },
  "Okrugla posudica": {
    "sourceUrl": "https://makerworld.com/en/models/2894738-bobbly-tray-parametric",
    "originalDesign": "Bobbly Tray – Parametric (okrugla)",
    "designer": "josemazcunan",
    "license": "MakerWorld Exclusive (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 52,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Japandi svijećnjaci": {
    "sourceUrl": "https://makerworld.com/en/models/1889152-modern-candleholder-japandi-duo",
    "originalDesign": "Modern Candleholder Japandi Duo",
    "designer": "3D2K",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 39,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Svijećnjaci štapići": {
    "sourceUrl": "https://makerworld.com/en/models/1930558-simple-and-modern-candle-stick",
    "originalDesign": "Simple and modern candle stick",
    "designer": "MKB_6040",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 38,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Rebrasta jelka lampa": {
    "sourceUrl": "https://makerworld.com/en/models/796415-modern-christmas-tree-lamp",
    "originalDesign": "Modern Christmas Tree Lamp",
    "designer": "LucasAbooo",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 28,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Japandi jelka": {
    "sourceUrl": "https://makerworld.com/en/models/3454676-japandi-christmas-tree",
    "originalDesign": "Japandi Christmas Tree",
    "designer": "CaneForgeStudio",
    "license": "MakerWorld Exclusive (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 30,
    "homeSize": "medium",
    "homeGallery": true,
    "dimensions": {
      "status": "partial",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "height",
          "millimetres": 150
        }
      ]
    }
  },
  "Spiralna jelka": {
    "sourceUrl": "https://makerworld.com/en/models/1973719-minimal-spiral-christmas-tree-led-candle-holder",
    "originalDesign": "Minimal Spiral Christmas Tree LED Candle Holder",
    "designer": "TheHexArtist",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "original-photo",
    "homeOrder": 29,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Origami zvijezda": {
    "sourceUrl": "https://makerworld.com/en/models/3471972-foldstar-origami-look-christmas-star-ornaments",
    "originalDesign": "FoldStar – Origami Look Christmas Star Ornaments",
    "designer": "HeyitsSara",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 72,
    "homeSize": "small",
    "homeGallery": true
  },
  "Čipkasta pahulja": {
    "sourceUrl": "https://makerworld.com/en/models/3515138-3d-snowflake-ornaments-set-of-2-christmas-tree",
    "originalDesign": "3D Snowflake Ornaments Set of 2 (okrugla)",
    "designer": "vaclav.klich",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 73,
    "homeSize": "small",
    "homeGallery": true
  },
  "Zvjezdasta pahulja": {
    "sourceUrl": "https://makerworld.com/en/models/3515138-3d-snowflake-ornaments-set-of-2-christmas-tree",
    "originalDesign": "3D Snowflake Ornaments Set of 2 (zvijezda)",
    "designer": "vaclav.klich",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 74,
    "homeSize": "small",
    "homeGallery": true
  },
  "Listić posudice": {
    "sourceUrl": "https://makerworld.com/en/models/1975425-leaf-dishes",
    "originalDesign": "Blattschalen (Leaf dishes)",
    "designer": "Radik48",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 51,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Rebrasta kutija": {
    "sourceUrl": "https://makerworld.com/en/models/1895931-jewelry-box",
    "originalDesign": "Jewelry Box",
    "designer": "user_3029776006",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 41,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Rebrasta kutijica": {
    "sourceUrl": "https://makerworld.com/en/models/3372755-ribbed-storage-box-print-only-or-hybrid-design",
    "originalDesign": "Ribbed Storage Box – Print Only or Hybrid Design",
    "designer": "janberrydesign",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 47,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Kutija s uzorkom": {
    "sourceUrl": "https://makerworld.com/en/models/1094730-storage-box",
    "originalDesign": "Storage Box",
    "designer": "Marcove",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 48,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Rebrasta čaša za četkice": {
    "sourceUrl": "https://makerworld.com/en/models/1959937-fluted-makeup-brush-holder-pen-pencil-cup",
    "originalDesign": "Fluted Makeup Brush Holder / Pen Cup",
    "designer": "idlemade",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 42,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Torbica za četkice": {
    "sourceUrl": "https://makerworld.com/en/models/1997613-sculptural-drawstring-makeup-brush-organizer",
    "originalDesign": "Sculptural Drawstring Makeup Brush Organizer",
    "designer": "TheHexArtist",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 45,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Nordijski organizer": {
    "sourceUrl": "https://makerworld.com/en/models/3109968-nordic-ribbed-multi-organizer",
    "originalDesign": "Nordic ribbed multi-organizer",
    "designer": "vale426",
    "license": "Standard Digital File (lično); autor nudi komercijalnu",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 23,
    "homeSize": "large",
    "homeGallery": true
  },
  "Kutija za vatu i štapiće": {
    "sourceUrl": "https://makerworld.com/en/models/3431613-cotton-swab-pad-organizer",
    "originalDesign": "Cotton Swab & Pad Organizer",
    "designer": "markiel3d",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 44,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Rebrasti organizer za četkice": {
    "sourceUrl": "https://makerworld.com/en/models/1964039-fluted-makeup-brush-organizer-ribbed-rectangle",
    "originalDesign": "Fluted Makeup Brush Organizer – Ribbed Rectangle",
    "designer": "idlemade",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 43,
    "homeSize": "medium",
    "homeGallery": true,
    "dimensions": {
      "status": "complete",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "width",
          "millimetres": 168
        },
        {
          "kind": "depth",
          "millimetres": 93
        },
        {
          "kind": "height",
          "millimetres": 105
        }
      ]
    }
  },
  "Balerina za gumice": {
    "sourceUrl": "https://makerworld.com/en/models/1384274-ballerina-2-tier-scrunchie-holder-stand",
    "originalDesign": "Ballerina 2-Tier Scrunchie Holder Stand",
    "designer": "Chemzy",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 26,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Stalak za gumice": {
    "sourceUrl": "https://makerworld.com/en/models/2103952-hair-scrunchie-holder-stand-compact-organizer",
    "originalDesign": "Hair Scrunchie Holder Stand – Compact Organizer",
    "designer": "imps",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 27,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Instax okvir": {
    "sourceUrl": "https://makerworld.com/en/models/3201572-instax-mini-bubble-frame-all-magnets-stand",
    "originalDesign": "Instax Mini Bubble Frame – All Magnets + Stand",
    "designer": "dpappo",
    "license": "MakerWorld Exclusive (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 63,
    "homeSize": "small",
    "homeGallery": true
  },
  "Srce za polaroid": {
    "sourceUrl": "https://makerworld.com/en/models/1035625-heart-photo-stand-for-polaroids",
    "originalDesign": "Heart Photo Stand for Polaroids",
    "designer": "israpalomar",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 64,
    "homeSize": "small",
    "homeGallery": true
  },
  "Kumo okvir": {
    "sourceUrl": "https://makerworld.com/en/models/2979760-kumo-frame-japandi-snap-fit-photo-frame-10x15-cm",
    "originalDesign": "Kumo Frame – Japandi Snap-Fit Photo Frame 10x15 cm",
    "designer": "NuPa03",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 16,
    "homeSize": "large",
    "homeGallery": true
  },
  "Stalak za slušalice": {
    "sourceUrl": "https://thangs.com/m/1101828",
    "originalDesign": "Organic Headphone Stand",
    "designer": "3dprintbunny",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 9,
    "homeSize": "large",
    "homeGallery": true
  },
  "Maca stalak za telefon": {
    "sourceUrl": "https://makerworld.com/en/models/1689162-cute-kitty-phone-holder-q_craft",
    "originalDesign": "Cute Kitty Phone Holder",
    "designer": "Q_Craft",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 46,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Mašna stalak za telefon": {
    "sourceUrl": "https://makerworld.com/en/models/3414540-sweet-bow-phone-stand",
    "originalDesign": "Sweet Bow Phone Stand",
    "designer": "ChiFlow",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 65,
    "homeSize": "small",
    "homeGallery": true
  },
  "Stalak za tablet": {
    "sourceUrl": "https://makerworld.com/en/models/3516972-modern-tablet-holder",
    "originalDesign": "Modern Tablet Holder",
    "designer": "DiegoPrints85",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 36,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Futrola za AirPods Pro 2": {
    "sourceUrl": "https://makerworld.com/en/models/1931388-airpods-pro-2-honeycomb-case",
    "originalDesign": "AirPods Pro 2 Honeycomb Case",
    "designer": "random3design",
    "license": "CC BY-NC",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 77,
    "homeSize": "small",
    "homeGallery": true
  },
  "Spirala podmetači": {
    "sourceUrl": "https://makerworld.com/en/models/663768-intertwining-drink-coaster",
    "originalDesign": "Intertwining Drink Coaster",
    "designer": "squinn",
    "license": "CC BY-SA (prodaja dozvoljena uz navođenje autora)",
    "material": "PETG",
    "imageKind": "edited-photo",
    "homeOrder": 54,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Monstera podmetači": {
    "sourceUrl": "https://makerworld.com/en/models/3337911-monstera-leaf-coasters-with-holder",
    "originalDesign": "Monstera Leaf Coasters with Holder",
    "designer": "Nikyss",
    "license": "MakerWorld Exclusive (lično)",
    "material": "PETG",
    "imageKind": "edited-photo",
    "homeOrder": 55,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Jelka podmetači": {
    "sourceUrl": "https://makerworld.com/en/models/3462443-christmas-tree-coaster-set-stackable-storage",
    "originalDesign": "Christmas Tree Coaster Set – Stackable Storage",
    "designer": "L1tjen",
    "license": "Standard Digital File (lično)",
    "material": "PETG",
    "imageKind": "edited-photo",
    "homeOrder": 32,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Cvjetni podmetač": {
    "sourceUrl": "https://makerworld.com/en/models/137264-flower-coaster",
    "originalDesign": "Flower coaster",
    "designer": "T3DObjects",
    "license": "Standard Digital File (lično)",
    "material": "PETG",
    "imageKind": "edited-photo",
    "homeOrder": 71,
    "homeSize": "small",
    "homeGallery": true
  },
  "Cvjetni straničnici": {
    "sourceUrl": "https://makerworld.com/en/models/2823261-floral-paperclip-bookmarks-cute-flower-set",
    "originalDesign": "Floral Paperclip Bookmarks – Cute Flower Set",
    "designer": "Margo_t",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 79,
    "homeSize": "small",
    "homeGallery": false
  },
  "Ukras s imenom": {
    "sourceUrl": "https://makerworld.com/en/models/3440763-customizable-christmas-ornament-with-name",
    "originalDesign": "Enfeite de Natal Personalizável com Nome",
    "designer": "Pakev",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 75,
    "homeSize": "small",
    "homeGallery": true
  },
  "Rebrasta kvadratna posudica": {
    "sourceUrl": "https://www.thingiverse.com/thing:7334153",
    "originalDesign": "Ultimate Stackable Ribbed Organizer Bowl (Square Edition - V2) | Interlocking & No-Slip",
    "designer": "ahmetutkuozkan",
    "license": "https://creativecommons.org/licenses/by-sa/4.0/",
    "material": "PLA",
    "imageKind": "stl-render",
    "homeOrder": 58,
    "homeSize": "small",
    "homeGallery": true,
    "dimensions": {
      "status": "complete",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "width",
          "millimetres": 101.98
        },
        {
          "kind": "depth",
          "millimetres": 101.98
        },
        {
          "kind": "height",
          "millimetres": 31.93
        }
      ]
    }
  },
  "Rebrasta okrugla posudica": {
    "sourceUrl": "https://www.thingiverse.com/thing:7333543",
    "originalDesign": "Ultimate Stackable Ribbed Organizer Bowl (Round Edition - V1) | Interlocking & No-Slip",
    "designer": "ahmetutkuozkan",
    "license": "https://creativecommons.org/licenses/by-sa/4.0/",
    "material": "PLA",
    "imageKind": "stl-render",
    "homeOrder": 60,
    "homeSize": "small",
    "homeGallery": true,
    "dimensions": {
      "status": "complete",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "diameter",
          "millimetres": 101.92
        },
        {
          "kind": "height",
          "millimetres": 31.9
        }
      ]
    }
  },
  "Rebrasta cvjetna posudica": {
    "sourceUrl": "https://www.thingiverse.com/thing:7334154",
    "originalDesign": "Ultimate Stackable Ribbed Organizer Bowl (Floral Edition - V3) | Interlocking & No-Slip",
    "designer": "ahmetutkuozkan",
    "license": "https://creativecommons.org/licenses/by-sa/4.0/",
    "material": "PLA",
    "imageKind": "stl-render",
    "homeOrder": 59,
    "homeSize": "small",
    "homeGallery": true,
    "dimensions": {
      "status": "complete",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "width",
          "millimetres": 148.06
        },
        {
          "kind": "depth",
          "millimetres": 144.34
        },
        {
          "kind": "height",
          "millimetres": 31.8
        }
      ]
    }
  },
  "Saksije na drvenoj šipki": {
    "sourceUrl": "https://makerworld.com/en/models/2782588-vertical-pot-planter",
    "originalDesign": "Vertical Pot Planter",
    "designer": "The_Print",
    "license": "MakerWorld Exclusive (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 81,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Zidni nosač za drvene šipke": {
    "sourceUrl": "https://makerworld.com/en/models/3191009-dowel-hanger-and-storage",
    "originalDesign": "Dowel hanger and storage",
    "designer": "Phillip_VSA",
    "license": "MakerWorld Exclusive (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 83,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Zidna stanica za reznice": {
    "sourceUrl": "https://makerworld.com/en/models/3543909-propagation-station-the-block",
    "originalDesign": "Propagation Station The Block",
    "designer": "anielores",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 84,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Saksija od užeta": {
    "sourceUrl": "https://makerworld.com/en/models/1719881-rope-planter",
    "originalDesign": "Rope Planter",
    "designer": "PrintMa",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 85,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Postolje za biljke": {
    "sourceUrl": "https://makerworld.com/en/models/2066232-plant-stand",
    "originalDesign": "Plant Stand",
    "designer": "Fodelec",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 86,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Lučni držač za salvete": {
    "sourceUrl": "https://makerworld.com/en/models/1941708-arch-napkin-holder",
    "originalDesign": "Arch Napkin Holder",
    "designer": "BedriddenDesign",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 87,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Monstera držač za salvete": {
    "sourceUrl": "https://makerworld.com/en/models/1995317-monstera-napkin-holder",
    "originalDesign": "Monstera Napkin Holder",
    "designer": "dastoole",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 88,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Rebrasta kutija za maramice": {
    "sourceUrl": "https://makerworld.com/en/models/2133509-tissue-box-modern-design",
    "originalDesign": "Tissue Box – Modern Design",
    "designer": "objektwrk",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 89,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Pladanj Aura": {
    "sourceUrl": "https://makerworld.com/en/models/3407212-tray-aura",
    "originalDesign": "Bandeja Aura (Tray Aura)",
    "designer": "clube",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 92,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Japandi rebrasti pladanj": {
    "sourceUrl": "https://makerworld.com/en/models/2455048-japandi-ribbed-harmony-tray",
    "originalDesign": "Japandi Ribbed Harmony Tray",
    "designer": "Dot.Design",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 94,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Ovalni valoviti pladanj": {
    "sourceUrl": "https://makerworld.com/en/models/3234415-oval-tray-customizable-size",
    "originalDesign": "Oval Tray – Customizable Size",
    "designer": "clube",
    "license": "MakerWorld Exclusive (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 95,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Rebrasta korpica": {
    "sourceUrl": "https://makerworld.com/en/models/2525763-modern-ribbed-organizer-tray",
    "originalDesign": "Modern Ribbed Organizer Tray",
    "designer": "Sipowka",
    "license": "MakerWorld Exclusive (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 96,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Bloom zdjelica": {
    "sourceUrl": "https://makerworld.com/en/models/3058613-bloom-bowl",
    "originalDesign": "Bloom Bowl",
    "designer": "ByAmia",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 97,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Svjetleća kugla": {
    "sourceUrl": "https://makerworld.com/en/models/2027232-glowing-tealight-balls-cozy-lamp",
    "originalDesign": "Glowing Tealight Balls – Cozy Lamp",
    "designer": "Rayxa",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 98,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Rebrasti svijećnjak za čajnu svijeću": {
    "sourceUrl": "https://makerworld.com/en/models/3532886-minimalist-candle-holder-for-led-candles",
    "originalDesign": "Minimalist candle holder for LED candles",
    "designer": "Furby_3D",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 99,
    "homeSize": "medium",
    "homeGallery": true
  },
  "VØID DROP vaza": {
    "sourceUrl": "https://makerworld.com/en/models/2351819-void-drop-multi-functional-mindfulness-vase",
    "originalDesign": "VØID DROP, Multi-functional Mindfulness Vase",
    "designer": "duemakers",
    "license": "https://creativecommons.org/licenses/by-nd/4.0/",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 100,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Polica s kukicama za ključeve": {
    "sourceUrl": "https://makerworld.com/en/models/2694438-modern-shelf-with-hooks-q_craft",
    "originalDesign": "Modern shelf with hooks",
    "designer": "Q_Craft",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 101,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Odlagalište za ključeve": {
    "sourceUrl": "https://makerworld.com/en/models/3452100-key-holder-pocket-organizer-storage",
    "originalDesign": "Key holder, pocket organizer, storage",
    "designer": "lab_creator",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 102,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Zidna kuka": {
    "sourceUrl": "https://makerworld.com/en/models/2124904-wall-hook-coat-hanger-towel-rack",
    "originalDesign": "Wall Hook | Coat Hanger | Towel Rack",
    "designer": "yekta",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 103,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Rebrasti organizer za kozmetiku": {
    "sourceUrl": "https://makerworld.com/en/models/2799359-modern-ribbed-multi-purpose-organizer",
    "originalDesign": "Modern Ribbed Multi-Purpose Organizer",
    "designer": "biy.shop",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 104,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Mrežasta čaša": {
    "sourceUrl": "https://makerworld.com/en/models/1802748-mesh-cup-universal-storage-container",
    "originalDesign": "Mesh Cup – Universal Storage Container",
    "designer": "janberrydesign",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 105,
    "homeSize": "medium",
    "homeGallery": true
  },
  "Rebrasta duga za fotografije": {
    "sourceUrl": "https://makerworld.com/en/models/2647856-photo-holder#profileId-2926902",
    "originalDesign": "Photo Holder",
    "designer": "Brana 3D",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "ai-edited-photo",
    "homeOrder": 106,
    "homeSize": "small",
    "homeGallery": true
  },
  "Pleteno srce za fotografije": {
    "sourceUrl": "https://makerworld.com/en/models/2280729-knitted-heart-photo-stand#profileId-2487075",
    "originalDesign": "Knitted Heart photo stand",
    "designer": "OrangeSs",
    "license": "https://creativecommons.org/publicdomain/zero/1.0/",
    "material": "PLA",
    "imageKind": "ai-edited-photo",
    "homeOrder": 107,
    "homeSize": "small",
    "homeGallery": true
  },
  "Cvijet za fotografije": {
    "sourceUrl": "https://makerworld.com/en/models/1383207-flower-photo-stand#profileId-1432051",
    "originalDesign": "Flower Photo Stand",
    "designer": "DL 3D LAB",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "ai-edited-photo",
    "homeOrder": 108,
    "homeSize": "small",
    "homeGallery": true
  },
  "Mašna za fotografije": {
    "sourceUrl": "https://makerworld.com/en/models/1660833-bow-ribbon-photo-and-notes-stand#profileId-1756912",
    "originalDesign": "Bow Ribbon Photo and Notes Stand",
    "designer": "Bluverie Studio",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "ai-edited-photo",
    "homeOrder": 109,
    "homeSize": "small",
    "homeGallery": true
  },
  "Mini vaza magnet": {
    "sourceUrl": "https://makerworld.com/en/models/2157360-mini-vase-fridge-magnets#profileId-2338737",
    "originalDesign": "Mini Vase Fridge Magnets",
    "designer": "elikoll",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "ai-edited-photo",
    "homeOrder": 110,
    "homeSize": "small",
    "homeGallery": true
  },
  "Makaron kutijica za kabl": {
    "sourceUrl": "https://makerworld.com/en/models/2714953-cute-macaron-cable-winder-box-data-cable-storage#profileId-3579516",
    "originalDesign": "可爱马卡龙卷线盒 数据线收纳",
    "designer": "Ming",
    "license": "MakerWorld Exclusive (lično)",
    "material": "PLA / PETG (osovina)",
    "imageKind": "ai-edited-photo",
    "homeOrder": 111,
    "homeSize": "small",
    "homeGallery": true
  },
  "Cvjetna futrola za balzam": {
    "sourceUrl": "https://makerworld.com/en/models/2706365-little-flower-mother-s-day-lipstick-balm-holder#profileId-2999389",
    "originalDesign": "Porta Batom Balm Florzinhas dia das mães",
    "designer": "Ana Teodoro :p",
    "license": "CC BY-ND",
    "material": "PLA",
    "imageKind": "ai-edited-photo",
    "homeOrder": 112,
    "homeSize": "small",
    "homeGallery": true
  },
  "Baletanke privjesak": {
    "sourceUrl": "https://makerworld.com/en/models/2276288-ballet-shoe-bow-charm-keychain#profileId-2481918",
    "originalDesign": "芭蕾鞋蝴蝶结挂件挂饰钥匙扣",
    "designer": "a cup of tea",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "ai-edited-photo",
    "homeOrder": 113,
    "homeSize": "small",
    "homeGallery": true
  },
  "Cvjetna kutijica za prsten": {
    "sourceUrl": "https://makerworld.com/en/models/2845870-floral-ring-holder-keychain#profileId-3173395",
    "originalDesign": "Floral Ring Holder Keychain",
    "designer": "Homedesign3D",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "ai-edited-photo",
    "homeOrder": 114,
    "homeSize": "small",
    "homeGallery": true
  },
  "Mašna spajalica": {
    "sourceUrl": "https://makerworld.com/en/models/3581786-bow-coffee-cup-paper-clips-cute-planner-clips#profileId-4101345",
    "originalDesign": "Bow & Coffee Cup Paper Clips - Cute Planner Clips",
    "designer": "ftm.design",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "ai-edited-photo",
    "homeOrder": 115,
    "homeSize": "small",
    "homeGallery": true,
    "dimensions": {
      "status": "partial",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "width",
          "millimetres": 29
        },
        {
          "kind": "height",
          "millimetres": 51
        }
      ]
    }
  },
  "Kafa spajalica": {
    "sourceUrl": "https://makerworld.com/en/models/3581786-bow-coffee-cup-paper-clips-cute-planner-clips#profileId-4101380",
    "originalDesign": "Bow & Coffee Cup Paper Clips - Cute Planner Clips",
    "designer": "ftm.design",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "ai-edited-photo",
    "homeOrder": 116,
    "homeSize": "small",
    "homeGallery": true,
    "dimensions": {
      "status": "partial",
      "scalePercent": 100,
      "measurements": [
        {
          "kind": "width",
          "millimetres": 19
        },
        {
          "kind": "height",
          "millimetres": 61
        }
      ]
    }
  }
};
