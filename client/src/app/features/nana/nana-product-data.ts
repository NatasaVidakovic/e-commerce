export interface NanaProductDimensions { status: 'complete' | 'partial'; scalePercent: number; measurements: readonly { kind: string; millimetres: number }[]; noteKey?: string; }

export interface NanaProductData { originalDesign: string; designer: string; license: string; material: string; imageKind: string; homeOrder: number; homeSize: 'large' | 'medium' | 'small'; homeGallery: boolean; dimensions?: NanaProductDimensions; }

export const NANA_PRODUCT_DATA: Readonly<Record<string, NanaProductData>> = {
  "Cumulis lampa": {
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
    "originalDesign": "LED Lamp – Kit 001",
    "designer": "Andy94",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 4,
    "homeSize": "large",
    "homeGallery": true
  },
  "Valovita lampa": {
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
    "originalDesign": "Zephyr Vase",
    "designer": "Clockspring",
    "license": "MyMiniFactory Exclusive – Credit – Noncommercial",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 10,
    "homeSize": "large",
    "homeGallery": true
  },
  "Aurelia vaze": {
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
    "originalDesign": "Modern geometric Succulent plant pot",
    "designer": "SchulteGeileTechnik",
    "license": "CC BY-NC",
    "material": "PETG",
    "imageKind": "edited-photo",
    "homeOrder": 19,
    "homeSize": "large",
    "homeGallery": true
  },
  "Mačka saksija": {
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
    "originalDesign": "Planter",
    "designer": "Karlj00",
    "license": "CC BY-SA (prodaja dozvoljena uz navođenje autora)",
    "material": "PETG",
    "imageKind": "edited-photo",
    "homeOrder": 21,
    "homeSize": "large",
    "homeGallery": true
  },
  "Okrugla posudica": {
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
  "Zidna stanica za reznice": {
    "originalDesign": "Propagation Station The Block",
    "designer": "anielores",
    "license": "Standard Digital File (lično)",
    "material": "PLA",
    "imageKind": "edited-photo",
    "homeOrder": 84,
    "homeSize": "medium",
    "homeGallery": false
  },
  "Postolje za biljke": {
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
