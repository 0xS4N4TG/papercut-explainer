# Documentary storyboard schema

Every episode scene must specify id, start frame, duration, visual kind and provenance. Optional fields include media path, title, subtitle, represented date, source credit, camera move and map route.

Example:
    {
      "id": "S03Archive",
      "from": 240,
      "durationInFrames": 150,
      "kind": "archival-image",
      "asset": "assets/archive-001.jpg",
      "title": "Archive item title",
      "provenance": "archival",
      "sourceLabel": "ARCHIVAL MATERIAL",
      "sourceCredit": "Institution / collection / catalogue ID",
      "camera": {"move": "push-in", "intensity": 0.45}
    }

Every asset must have a matching public/asset-manifest.json record with source/provenance/rights information. A map route uses an SVG path in a 1000×562.5 viewBox plus start/end coordinate pairs. The source of map data must be recorded in research notes.