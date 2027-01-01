# Orbital Echo — reference-led Rhino rebuild

## Scope and status

Only `earrings_orbital_echo` was rebuilt. The reference is https://www.instagram.com/reel/DdXl34ws-Gu/?bqrl=ZjZyamFlYWVvZTg0 `ref/f_040.jpg`.
The model is a CAD interpretation, **not a verified replica** of the photo.
Visual matching is not verified and this model is **not released for manufacture**.
Production handoff and acceptance gates: `MANUFACTURING_STATUS.md`.

## Changes toward the reference

- Preliminary separate clasp leaves, bored hinge eyes, axle, ear post and receiver
  replace the former solid oval loops; latch action and motion are not validated.
- Main/secondary network links are reinforced to nominal diameters 0.46/0.40 mm.
- Ruby baskets now include lower galleries and four risers per earring, with
  reinforced 0.50 mm diameter prong stems; actual stone bearings remain unfinished.
- Rose-gold colored, irregular triangular links joining colored stone seats.
- Mirrored eight-ray star accents, cyan/blue/violet stones and small prongs.
- Amber sphere on the left, face-on blue oval planet on the right.
- Wider tilted orbit bands with twin borders and 40 pavé stones per planet;
  violet/ruby on the left and predominantly white/cyan on the right.
- Tangent filigree cells and bead centers on the amber planet; dark teal blue planet.
- 17 mm nominal center spacing to follow the pair spacing in the reference image.
- Ruby-pink faceted ovals with a modeled gallery, prong stems and heads, enclosed by compact jeweled crescent rails.
- Blue pear drops have narrow tips at their upper attachments and rounded lower bodies,
  following the photograph (correcting the previous inverted interpretation).
- Ruby ovals and the blue planet use staggered planar facets, validated as closed solids;
  coplanar table triangles are merged instead of leaving a radial loft pattern.
- Capture viewport is explicitly set to Rendered and object wire density is disabled;
  the previous captures were monochrome because the active viewport retained its prior mode.

Model units are millimeters. Pair center spacing is 17 mm (visual estimate only).
Current dimensions and volume-based weight estimates are in `report.json`.
The weights are alternative material-density estimates, not finished mixed-metal weights;
the per-earring figures are half-pair averages despite the asymmetric design.

## Checked outputs

- `Orbital_Echo_Earrings.3dm` — saved Rhino geometry.
- `cap_front.png`, `cap_front_mk.png`, `cap_dims.png`, `cap_34.png`,
  `cap_side.png`, `cap_back.png`, `cap_detail.png` — seven viewport captures.
- `front_black.png` — front capture placed on black using capture alpha.
- `check_040.png` — reference on the left, current CAD on the right.
- `comp_040.jpg` — labeled 50/50 comparison, not a photoreal composite.
- `composite.json` — measured marker scale, assumed photo scale and placement.
- `artifact_qa.json` — artifact dimensions, timestamps and model SHA-256.
- `report.json` includes a geometry audit and manufacturing release checklist.
- `component_inventory.csv` and `stone_schedule.csv` contain measured CAD object
  inventories; their bounding boxes are not approved stone or seat specifications.

Capture success is checked against file modification time, not mere file existence.
`cap_dims.png` currently shows calibration markers; it is **not a dimensioned technical drawing**.
The comparison places each earring separately to match the photo's pair spacing.
Photo scale is assumed (23 px/mm), not physically measured from the reference.

## Remaining differences and limitations

The reference has denser and finer jewelry details, more complex stone cuts,
different clasp volume, more complete crescent and planet decoration, and more
photorealistic materials. The estimated spacing and scale have not been measured
from a physical sample.
Rhino viewport lighting does not reproduce the reference's studio lighting or gemstone optics.
Residual viewport shading may remain around the capture; no photographic isolation is claimed.
Hidden sides, hinge mechanics, clasp actuation, alloy, stock gauges, stone seat
geometry, minimum ligament, collision clearance, casting tolerances, connectedness,
stone retention, and structural strength have not been validated. A closed Brep
check is not a jewelry manufacturing inspection. Do not manufacture from this file
without a jeweler/CAD specialist checking and revising the technical design.


